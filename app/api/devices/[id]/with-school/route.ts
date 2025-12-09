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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deviceId = params.id
    console.log(`🔍 Fetching device ${deviceId} with school information...`)

    if (!deviceId) {
      return NextResponse.json(
        { error: 'Device ID is required' },
        { status: 400 }
      )
    }

    // Build query string to fetch device with school relationship including district name
    const queryString = '?fields=*,School.school_name,School.district_id,School.district.district_name,School.district_name'
    
    // Fetch device data from Directus with school relationship
    const response = await directusGet(`/items/Devices/${deviceId}${queryString}`)
    
    if (!response.data) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      )
    }

    const device: DeviceWithSchool = response.data
    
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

    // Transform the device data to include school information
    const transformedDevice = {
      id: device.cloud_id,
      device_id: device.device_id,
      name: device.device_name,
      model: device.device_model,
      location: device.installation_location,
      district: device.School?.district?.district_name || device.School?.district_name || 'Unknown',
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
      schoolId: device.School,
      
      // Additional device details
      user: device.user,
      face: device.face,
      direction: device.direction,
      lastConnected: device.last_connected,
      installationLocation: device.installation_location,
      adminContact: device.admin_contact,
      installationNotes: device.installation_notes
    }

    console.log(`✅ Device ${deviceId} fetched with school info:`, {
      device_name: transformedDevice.name,
      school_name: transformedDevice.school.name,
      district: transformedDevice.district
    })

    return NextResponse.json({
      success: true,
      data: transformedDevice
    })
    
  } catch (error) {
    console.error('Error fetching device with school info:', error)
    
    if (error instanceof Error && error.message.includes('404')) {
      return NextResponse.json(
        { error: 'Device not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch device with school information' },
      { status: 500 }
    )
  }
}
