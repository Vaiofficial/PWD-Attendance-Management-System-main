import { NextRequest, NextResponse } from 'next/server'

// Use the specific backend endpoint for devices
const DEVICES_API_URL = `${process.env.DIRECTUS_URL || 'http://161.97.101.130:8055'}/items/Devices`

interface DirectusDeviceData {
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
}

interface DirectusDeviceResponse {
  data: DirectusDeviceData
}

// Custom fetch function for devices API with dynamic authentication
async function fetchDeviceFromAPI(url: string): Promise<DirectusDeviceResponse> {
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
  } catch {
    // Fall back to service auth
    const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
    authHeader = await getServiceAuthHeader()
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    ...authHeader,
  }

  const response = await fetch(url, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    console.error(`API Error ${response.status}:`, errorText)
    throw new Error(`Failed to fetch device: ${response.status} ${response.statusText} - ${errorText}`)
  }

  const result = await response.json()
  return result
}

// Custom update function for devices API with dynamic authentication
async function updateDeviceInAPI(url: string, data: any): Promise<DirectusDeviceResponse> {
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
  } catch {
    // Fall back to service auth
    const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
    authHeader = await getServiceAuthHeader()
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    ...authHeader,
  }

  const response = await fetch(url, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    console.error(`API Error ${response.status}:`, errorText)
    throw new Error(`Failed to update device: ${response.status} ${response.statusText} - ${errorText}`)
  }

  const result = await response.json()
  return result
}

// GET /api/devices/[id] - Get single device
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const deviceId = params.id
    
    console.log('🔍 Fetching device with ID:', deviceId)
    
    // Build the URL with fields to include School relationship
    const url = `${DEVICES_API_URL}/${deviceId}?fields=*,School.school_name,School.district.district_name`
    
    console.log('📡 API URL:', url)
    
    const deviceResponse: DirectusDeviceResponse = await fetchDeviceFromAPI(url)
    
    console.log('✅ Device response received:', deviceResponse)
    
    // Extract the actual device data from the nested structure
    const deviceData = deviceResponse.data
    
    console.log('📋 Extracted device data:', deviceData)
    
    return NextResponse.json({
      success: true,
      data: deviceData
    })
  } catch (error) {
    console.error('❌ Error fetching device:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch device',
        data: null
      },
      { status: 500 }
    )
  }
}

// PUT /api/devices/[id] - Update single device
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const deviceId = params.id
    const body = await request.json()
    
    // Map form data to Directus fields
    const updateData = {
      device_name: body.device_name,
      device_model: body.device_model,
      manufacturer: body.manufacturer,
      serial_number: body.serial_number,
      firmware_version: body.firmware_version,
      sim_number: body.sim_number,
      installation_location: body.installation_location,
      admin_contact: body.admin_contact,
      installation_notes: body.installation_notes,
      status: body.status,
      is_master: body.is_master,
      save_image: body.save_image,
      operating_mode: body.operating_mode,
      sync_interval: body.sync_interval,
      offline_capacity: body.offline_capacity,
      backup_frequency: body.backup_frequency,
      display_language: body.display_language,
      timezone: body.timezone,
      direction: body.direction,
      server_ip: body.server_ip,
      server_port: body.server_port,
      device_port_no: body.device_port_no,
      ip_address: body.ip_address,
      subnet_mask: body.subnet_mask,
      gateway: body.gateway,
      primary_dns: body.primary_dns,
      secondary_dns: body.secondary_dns,
      network_type: body.network_type,
      data_pack_expiry_date: body.data_pack_expiry_date,
      last_known_latitude: body.last_known_latitude,
      last_known_longitude: body.last_known_longitude,
    }

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key as keyof typeof updateData] === undefined) {
        delete updateData[key as keyof typeof updateData]
      }
    })
    
    const url = `${DEVICES_API_URL}/${deviceId}`
    
    console.log('Updating device via API:', url, updateData)
    
    const updatedDeviceResponse: DirectusDeviceResponse = await updateDeviceInAPI(url, updateData)
    const updatedDevice = updatedDeviceResponse.data
    
    return NextResponse.json({
      success: true,
      data: updatedDevice,
      message: 'Device updated successfully'
    })
  } catch (error) {
    console.error('Error updating device:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update device',
        data: null
      },
      { status: 500 }
    )
  }
}