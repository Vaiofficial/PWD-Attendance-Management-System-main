// Device interface for the frontend UI
export interface Device {
  id: string
  name: string
  model: string
  location: string
  district: string
  status: 'online' | 'offline' | 'warning'
  battery: number
  storage: number
  lastSync: string
  uptime: number
  temperature: number
  connectivity: 'wifi' | 'ethernet' | 'cellular'
  signalStrength: number
  enrolledUsers: number
  dailyScans: number
  firmware: string
  installDate: string
  lastMaintenance: string
  
  // Backend specific fields
  deviceId: number
  serialNumber: string
  simNumber: string
  dataPackExpiry: string
  lastKnownLatitude: string
  lastKnownLongitude: string
  isMaster: boolean
  saveImage: boolean
  serverIp: string
  serverPort: number
  devicePortNo: number
  timezone: string
  manufacturer: string
  adminContact: string
  installationNotes: string
  operatingMode: string
  syncInterval: number
  offlineCapacity: number
  backupFrequency: string
  displayLanguage: string
  faceRecognition: any
  ipAddress: string
  subnetMask: string
  gateway: string
  primaryDns: string
  secondaryDns: string
  connectionStatus: string
  networkType: string
  schoolId: number
  schoolName?: string
}

// Raw device data from Directus backend
export interface DirectusDevice {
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

// API response interface
export interface DevicesResponse {
  success: boolean
  data: Device[]
  meta: {
    total: number
    filtered: number
    count: number
    limit: number
    offset: number
    hasMore: boolean
  }
  error?: string
  message?: string
}

// Device stats interface
export interface DeviceStats {
  total: number
  online: number
  warning: number
  offline: number
  avgUptime: number
  avgBattery: number
  avgStorage: number
  avgTemperature: number
  totalEnrolledUsers: number
  totalDailyScans: number
}

// Device filter options
export interface DeviceFilters {
  search?: string
  status?: 'all' | 'online' | 'offline' | 'warning'
  school?: string
  connectivity?: 'wifi' | 'ethernet' | 'cellular'
  manufacturer?: string
}

// Hook options for fetching devices
export interface UseDevicesOptions {
  search?: string
  status?: string
  school?: string
  limit?: number
  offset?: number
}
