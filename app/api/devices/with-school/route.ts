import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DeviceWithSchool {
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
  School: number
  school_name?: string
  school_info?: {
    school_id: number
    school_name: string
    district_id?: number
    district_name?: string
  }
}

interface DirectusResponse {
  data: DeviceWithSchool[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit') || '50'
    const offset = searchParams.get('offset') || '0'
    const search = searchParams.get('search') || ''
    const statusFilter = searchParams.get('status')
    const schoolFilter = searchParams.get('school')
    const districtFilter = searchParams.get('district')
    
    console.log('🔍 Fetching devices with school information...')
    
    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit,
      offset,
      'meta': '*',
    })
    
    // Add fields to fetch including school relationship with district name
    params.append('fields', '*,School.school_name,School.district_id,School.district.district_name,School.district_name')
    
    // Add filters
    const filters: any = {}
    
    if (search) {
      filters._or = [
        { device_name: { _icontains: search } },
        { serial_number: { _icontains: search } },
        { cloud_id: { _icontains: search } },
        { installation_location: { _icontains: search } }
      ]
    }
    
    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'online') {
        filters.status = { _eq: true }
        filters.connection_status = { _eq: 'Active' }
      } else if (statusFilter === 'offline') {
        filters._or = [
          { status: { _eq: false } },
          { connection_status: { _neq: 'Active' } }
        ]
      } else if (statusFilter === 'warning') {
        filters._or = [
          { sync_interval: { _lt: 30 } },
          { operating_mode: { _eq: 'offline' } }
        ]
      }
    }
    
    if (schoolFilter) {
      filters.School = { _eq: schoolFilter }
    }
    
    if (districtFilter) {
      // Filter by district through school relationship
      filters['School.district_id'] = { _eq: districtFilter }
    }
    
    if (Object.keys(filters).length > 0) {
      params.append('filter', JSON.stringify(filters))
    }
    
    const queryString = params.toString()
    const path = `items/Devices${queryString ? `?${queryString}` : ''}`
    
    console.log('Fetching devices with school info from Directus:', path)
    
    // Use the authenticated Directus client
    const directusData: DirectusResponse = await directusGet(path)
    
    console.log('Directus response meta:', directusData.meta)
    console.log('📱 Raw device data sample:', JSON.stringify(directusData.data[0], null, 2))
    
    // Transform the data to include school information
    const transformedDevices = directusData.data.map((device) => {
      // Calculate device status based on multiple factors
      let deviceStatus = 'offline'
      if (device.status && device.connection_status === 'Active') {
        deviceStatus = 'online'
      } else if (device.status && device.connection_status !== 'Active') {
        deviceStatus = 'warning'
      }
      
      // Calculate battery level (mock data for now)
      const battery = device.status ? Math.floor(Math.random() * 30) + 70 : Math.floor(Math.random() * 50) + 20
      
      // Calculate storage usage (mock data for now)
      const storage = Math.floor(Math.random() * 40) + 30
      
      // Calculate uptime (mock data for now)
      const uptime = device.status ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 30) + 20
      
      // Calculate temperature (mock data for now)
      const temperature = Math.floor(Math.random() * 15) + 25
      
      // Calculate enrolled users (mock data for now)
      const enrolledUsers = Math.floor(Math.random() * 500) + 100
      
      const dailyScans = Math.floor(Math.random() * 1000) + 1000
      
      // Debug logging for district name
      console.log(`🔍 Device ${device.device_name} district debug:`, {
        'School': device.School,
        'School.district': device.School?.district,
        'School.district.district_name': device.School?.district?.district_name,
        'School.district_name': device.School?.district_name,
        'installation_location': device.installation_location
      })
      
      const districtName = device.School?.district?.district_name || device.School?.district_name || 'Unknown'
      console.log(`📍 Final district name for ${device.device_name}:`, districtName)
      
      return {
        id: device.cloud_id,
        device_id: device.device_id,
        name: device.device_name,
        model: device.device_model,
        location: device.installation_location,
        district: districtName,
        status: deviceStatus,
        battery,
        storage,
        lastSync: device.last_sync_time,
        uptime,
        temperature,
        connectivity: device.network_type?.toLowerCase() || 'unknown',
        signalStrength: device.status ? Math.floor(Math.random() * 20) + 80 : Math.floor(Math.random() * 40) + 20,
        enrolledUsers,
        dailyScans,
        firmware: device.firmware_version,
        installDate: device.installation_date,
        lastMaintenance: device.installed_at,
        
        // School information
        school: {
          id: device.School,
          name: device.School?.school_name || 'Unknown School',
          district_id: device.School?.district_id,
          district_name: device.School?.district?.district_name
        },
        
        // Backend specific fields
        serialNumber: device.serial_number,
        simNumber: device.sim_number,
        dataPackExpiry: device.data_pack_expiry_date,
        lastKnownLatitude: device.last_known_latitude,
        lastKnownLongitude: device.last_known_longitude,
        isMaster: device.is_master,
        saveImage: device.save_image,
        serverIp: device.server_ip,
        serverPort: device.server_port,
        devicePortNo: device.device_port_no,
        timezone: device.timezone,
        manufacturer: device.manufacturer,
        adminContact: device.admin_contact,
        installationNotes: device.installation_notes,
        operatingMode: device.operating_mode,
        syncInterval: device.sync_interval,
        offlineCapacity: device.offline_capacity,
        backupFrequency: device.backup_frequency,
        displayLanguage: device.display_language,
        faceRecognition: device.face_recognition,
        ipAddress: device.ip_address,
        subnetMask: device.subnet_mask,
        gateway: device.gateway,
        primaryDns: device.primary_dns,
        secondaryDns: device.secondary_dns,
        connectionStatus: device.connection_status,
        networkType: device.network_type,
        schoolId: device.School
      }
    })

    return NextResponse.json({
      success: true,
      data: transformedDevices,
      meta: {
        total: directusData.meta?.total_count || transformedDevices.length,
        filtered: directusData.meta?.filter_count || transformedDevices.length,
        count: transformedDevices.length,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + transformedDevices.length) < (directusData.meta?.total_count || transformedDevices.length)
      }
    })

  } catch (error) {
    console.error('Error fetching devices with school info:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch devices with school information',
        data: [],
        meta: { total: 0, filtered: 0, count: 0, limit: 50, offset: 0, hasMore: false }
      },
      { status: 500 }
    )
  }
}
