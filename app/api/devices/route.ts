import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

// Use the specific backend endpoint for devices
const DEVICES_API_URL = `${process.env.DIRECTUS_URL || 'http://161.97.101.130:8055'}/items/Devices`

export async function POST(req: Request) {
  const directusUrl = process.env.DIRECTUS_URL || 'http://161.97.101.130:8055'
  
  // Get authentication token the same way as GET request
  const { cookies } = await import('next/headers')
  const store = await cookies()
  const directusToken = process.env.DIRECTUS_STATIC_TOKEN || store.get('directus_token')?.value
  
  // console.log('Directus URL:', directusUrl)
  // console.log('Has token:', !!directusToken)

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const payload = (body as any)?.payload ?? body
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return NextResponse.json({ error: 'Payload must be a JSON object' }, { status: 400 })
  }

  try {
    // Use the same headers as GET request
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    }
    
    // Add authorization header if token is available
    if (directusToken) {
      headers['Authorization'] = `Bearer ${directusToken}`
    }

    const res = await fetch(`${directusUrl}/items/Devices`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    })

    const text = await res.text()
    console.log('Directus response status:', res.status)
    console.log('Directus response headers:', Object.fromEntries(res.headers.entries()))
    console.log('Directus response text (first 200 chars):', text.substring(0, 200))
    
    // Check if response is HTML (error page)
    if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
      return NextResponse.json({ 
        error: 'Directus returned HTML instead of JSON', 
        details: 'This usually means authentication failed or the endpoint is not accessible',
        status: res.status,
        suggestion: 'Check if DIRECTUS_STATIC_TOKEN is set and has proper permissions'
      }, { status: 401 })
    }
    
    let data: any = null
    try {
      data = text ? JSON.parse(text) : null
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return NextResponse.json({ 
        error: 'Invalid response from Directus', 
        details: 'Response was not valid JSON',
        responseText: text.substring(0, 500),
        status: res.status
      }, { status: 502 })
    }

    if (!res.ok) {
      return NextResponse.json({ 
        error: 'Directus error', 
        status: res.status, 
        data,
        responseText: text.substring(0, 500)
      }, { status: res.status })
    }
    return NextResponse.json(data ?? { ok: true }, { status: 200 })
  } catch (err: any) {
    console.error('Network error:', err)
    return NextResponse.json({ 
      error: 'Network error contacting Directus', 
      details: String(err?.message ?? err) 
    }, { status: 502 })
  }
}

interface DirectusResponse {
  data: Array<{
    device_id: number
    serial_number: string
    firmware_version: string
    sim_number: string
    data_pack_expiry_date: string
    last_sync_time: string
    last_known_latitude: string
    last_known_longitude: string
    installed_at: string
    status: boolean
    cloud_id: string
    device_name: string
    user: number
    face: number
    direction: string
    is_master: boolean
    save_image: boolean
    last_connected: string
    server_ip: string
    server_port: number
    device_port_no: number
    timezone: string
    device_model: string
    manufacturer: string
    installation_date: string
    installation_location: string
    admin_contact: string
    installation_notes: string
    operating_mode: string
    sync_interval: number
    offline_capacity: number
    backup_frequency: string
    display_language: string
    face_recognition: any
    ip_address: string
    subnet_mask: string
    gateway: string
    primary_dns: string
    secondary_dns: string
    connection_status: string
    network_type: string
    School: {
      school_name: string
      district: {
        district_name: string
      }
    } | number
  }>
  meta?: {
    total_count: number
    filter_count: number
  }
}

// Safe string param (prevents huge/malicious input)
const safeString = (value: string | null, maxLength = 200): string => {
  if (!value) return ''
  const trimmed = value.trim()
  if (trimmed.length > maxLength) return trimmed.slice(0, maxLength)
  return trimmed
}

// Safe positive integer (for pagination)
const safePositiveInt = (value: string | null, fallback: number): number => {
  if (!value) return fallback
  const num = parseInt(value, 10)
  return isNaN(num) || num < 0 ? fallback : num
}

// Fetch with auth + clean error handling
async function fetchDevicesFromAPI(url: string) {
  // Priority 1: Try user session token
  let authHeader: HeadersInit = {}
  try {
    const { cookies } = await import('next/headers')
    const store = await cookies()
    const token = store.get('directus_token')?.value
    if (token) {
      authHeader = { Authorization: `Bearer ${token}` }
    } else {
      // Priority 2: Use service authentication (dynamic)
      const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
      authHeader = await getServiceAuthHeader()
    }
  } catch (error) {
    // Fall back to service auth if cookies fail
    try {
      const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
      authHeader = await getServiceAuthHeader()
    } catch (serviceError) {
      console.warn('Failed to get authentication:', serviceError)
    }
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    ...authHeader,
  }

  const res = await fetch(url, { method: 'GET', headers })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Directus error ${res.status}`)
  }
  return res.json()
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // ───── INPUT SANITIZATION & VALIDATION ─────
    const limit = safePositiveInt(searchParams.get('limit'), 50)
    const offset = safePositiveInt(searchParams.get('offset'), 0)
    const search = safeString(searchParams.get('search'), 100)
    const statusFilter = searchParams.get('status')
    const schoolFilter = searchParams.get('school')

    // Block obvious attack patterns early
    if (search && /<script|__proto__|constructor|\bprototype\b/i.test(search)) {
      return NextResponse.json(
        { success: false, error: 'Invalid search term' },
        { status: 400 }
      )
    }

    // ───── BUILD BASE PARAMS ─────
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
      meta: '*',
      fields: '*,School.school_name,School.district.district_name',
    })

    const filters: any = {}

    // ───── SEARCH FILTER (SAFE) ─────
    if (search) {
      const searchFilters: Record<string, any>[]  = [
        { device_name: { _icontains: search } },
        { serial_number: { _icontains: search } },
        { cloud_id: { _icontains: search } },
        { installation_location: { _icontains: search } },
        { device_model: { _icontains: search } },
        { manufacturer: { _icontains: search } },
        { admin_contact: { _icontains: search } },
        { installation_notes: { _icontains: search } },
        { ip_address: { _icontains: search } },
        { server_ip: { _icontains: search } },
      ]

      // Only allow numeric device_id search if it's a safe positive integer
      const numericId = parseInt(search, 10)
      if (!isNaN(numericId) && numericId > 0 && numericId <= 2_147_483_647) {
        searchFilters.push({ device_id: { _eq: numericId } })
      }

      filters._or = searchFilters
    }

    // ───── OTHER FILTERS ─────
    if (statusFilter === 'online') filters.status = { _eq: true }
    else if (statusFilter === 'offline') filters.status = { _eq: false }

    if (schoolFilter && /^\d+$/.test(schoolFilter)) {
      filters.School = { _eq: schoolFilter }
    }

    if (Object.keys(filters).length > 0) {
      params.append('filter', JSON.stringify(filters))
    }

    const fullUrl = `${DEVICES_API_URL}?${params.toString()}`

    // ───── FETCH FROM DIRECTUS ─────
    let directusData: any
    try {
      directusData = await fetchDevicesFromAPI(fullUrl)
    } catch (error) {
      // Graceful fallback if School nested fields are forbidden
      if (error instanceof Error && error.message.includes('403')) {
        const fallbackParams = new URLSearchParams({
          limit: limit.toString(),
          offset: offset.toString(),
          meta: '*',
          fields: '*',
        })
        if (Object.keys(filters).length > 0) {
          fallbackParams.append('filter', JSON.stringify(filters))
        }
        directusData = await fetchDevicesFromAPI(`${DEVICES_API_URL}?${fallbackParams.toString()}`)
      } else {
        throw error
      }
    }

    const items = Array.isArray(directusData.data) ? directusData.data : []

    // ───── TRANSFORM DATA (safe defaults) ─────
    const transformedDevices = items.map((device: any) => {
      const isOnline = !!device.status

      // Mock metrics (no user input used)
      const battery = isOnline ? Math.floor(Math.random() * 40) + 60 : Math.floor(Math.random() * 30) + 10
      const storage = isOnline ? Math.floor(Math.random() * 40) + 30 : Math.floor(Math.random() * 60) + 20
      const uptime = isOnline ? Math.floor(Math.random() * 5) + 95 : Math.floor(Math.random() * 20) + 70
      const temperature = Math.floor(Math.random() * 15) + 25
      const enrolledUsers = Math.floor(Math.random() * 500) + 500
      const dailyScans = Math.floor(Math.random() * 1000) + 1000

      let schoolName = 'Unknown School'
      let districtName = 'Unknown District'
      if (device.School) {
        if (typeof device.School === 'object' && device.School !== null) {
          schoolName = device.School.school_name || schoolName
          districtName = device.School.district?.district_name || districtName
        } else if (typeof device.School === 'number') {
          schoolName = `School ID: ${device.School}`
        }
      }

      return {
        id: device.cloud_id || `dev-${device.device_id || 'unknown'}`,
        name: device.device_name || 'Unnamed Device',
        model: device.device_model || 'Unknown',
        location: device.installation_location || '',
        district: districtName,
        status: isOnline ? 'online' : 'offline',
        battery,
        storage,
        lastSync: device.last_sync_time || null,
        uptime,
        temperature,
        connectivity: (device.network_type || '').toLowerCase(),
        signalStrength: isOnline ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 40) + 20,
        enrolledUsers,
        dailyScans,
        firmware: device.firmware_version || '',
        installDate: device.installation_date || '',
        lastMaintenance: device.installed_at || '',
        // Backend fields (with safe fallbacks)
        deviceId: device.device_id ?? null,
        serialNumber: device.serial_number || '',
        simNumber: device.sim_number || '',
        dataPackExpiry: device.data_pack_expiry_date || '',
        lastKnownLatitude: device.last_known_latitude || '',
        lastKnownLongitude: device.last_known_longitude || '',
        isMaster: !!device.is_master,
        saveImage: !!device.save_image,
        serverIp: device.server_ip || '',
        serverPort: device.server_port ?? 0,
        devicePortNo: device.device_port_no ?? 0,
        timezone: device.timezone || '',
        manufacturer: device.manufacturer || '',
        adminContact: device.admin_contact || '',
        installationNotes: device.installation_notes || '',
        operatingMode: device.operating_mode || '',
        syncInterval: device.sync_interval ?? 0,
        offlineCapacity: device.offline_capacity ?? 0,
        backupFrequency: device.backup_frequency || '',
        displayLanguage: device.display_language || '',
        faceRecognition: device.face_recognition,
        ipAddress: device.ip_address || '',
        subnetMask: device.subnet_mask || '',
        gateway: device.gateway || '',
        primaryDns: device.primary_dns || '',
        secondaryDns: device.secondary_dns || '',
        connectionStatus: device.connection_status || '',
        networkType: device.network_type || '',
        schoolId: typeof device.School === 'object' ? null : device.School ?? null,
        schoolName,
      }
    })

    // ───── SUCCESS RESPONSE ─────
    return NextResponse.json({
      success: true,
      data: transformedDevices,
      meta: {
        total: directusData.meta?.total_count ?? transformedDevices.length,
        filtered: directusData.meta?.filter_count ?? transformedDevices.length,
        count: transformedDevices.length,
        limit,
        offset,
        hasMore: (directusData.meta?.total_count ?? 0) > offset + limit,
      },
    })
  } catch (error) {
    // ───── NEVER LEAK INTERNAL ERRORS ─────
    console.error('Devices API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch devices. Please try again later.',
        data: [],
        meta: { total: 0, filtered: 0, count: 0, limit: 50, offset: 0, hasMore: false },
      },
      { status: 500 }
    )
  }
}