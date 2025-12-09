// API functions for school management

export interface School {
  id: string
  schoolCode: string
  name: string
  type: 'Visually Impaired' | 'Hearing Impaired' | 'Locomotor Disabled' | 'Intellectually Disabled'
  districtId: string
  districtName: string
  address: string
  contactPerson: string
  phone: string
  email: string
  latitude?: number
  longitude?: number
  status: 'active' | 'inactive' | 'maintenance'
  deviceInstalled: boolean
  deviceId?: string
  totalStudents: number
  totalStaff: number
  currentAttendance: number
  lastSync?: string
}

export interface DeviceStatus {
  deviceId: string
  schoolId: string
  status: 'online' | 'offline' | 'maintenance'
  lastHeartbeat?: string
  firmwareVersion: string
  batteryLevel: number
  storageUsed: number
  networkType: '4G' | '5G' | 'WiFi'
  location?: {
    lat: number
    lng: number
  }
}

export interface District {
  id: string
  name: string
  code: string
  totalSchools: number
  onlineSchools: number
  offlineSchools: number
  totalStudents: number
  averageAttendance: number
}

// Mock API functions
export async function getAllSchools(): Promise<School[]> {
  await new Promise(resolve => setTimeout(resolve, 600))
  
  return [
    {
      id: '1',
      schoolCode: 'MH-MU-001',
      name: 'Maharashtra School for the Blind',
      type: 'Visually Impaired',
      districtId: '1',
      districtName: 'Mumbai Suburban',
      address: 'Dadar, Mumbai',
      contactPerson: 'Principal Sharma',
      phone: '9876543210',
      email: 'blind.school@gov.in',
      latitude: 19.0176,
      longitude: 72.8562,
      status: 'active',
      deviceInstalled: true,
      deviceId: 'DEV-MU-001',
      totalStudents: 145,
      totalStaff: 12,
      currentAttendance: 92.4,
      lastSync: '2 minutes ago'
    },
    {
      id: '2',
      schoolCode: 'MH-PU-045',
      name: 'Pune Deaf & Dumb School',
      type: 'Hearing Impaired',
      districtId: '2',
      districtName: 'Pune',
      address: 'Shivajinagar, Pune',
      contactPerson: 'Principal Patil',
      phone: '9876543211',
      email: 'deaf.pune@gov.in',
      latitude: 18.5204,
      longitude: 73.8567,
      status: 'active',
      deviceInstalled: true,
      deviceId: 'DEV-PU-045',
      totalStudents: 89,
      totalStaff: 8,
      currentAttendance: 0,
      lastSync: '15 minutes ago'
    }
    // Add more mock schools
  ]
}

export async function getSchoolById(id: string): Promise<School | null> {
  const schools = await getAllSchools()
  return schools.find(school => school.id === id) || null
}

export async function getDeviceStatus(): Promise<DeviceStatus[]> {
  await new Promise(resolve => setTimeout(resolve, 400))
  
  return [
    {
      deviceId: 'DEV-MU-001',
      schoolId: '1',
      status: 'online',
      lastHeartbeat: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      firmwareVersion: '2.1.0',
      batteryLevel: 87,
      storageUsed: 45,
      networkType: '4G',
      location: { lat: 19.0176, lng: 72.8562 }
    },
    {
      deviceId: 'DEV-PU-045',
      schoolId: '2',
      status: 'offline',
      lastHeartbeat: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      firmwareVersion: '2.1.0',
      batteryLevel: 23,
      storageUsed: 67,
      networkType: '4G',
      location: { lat: 18.5204, lng: 73.8567 }
    }
  ]
}

export async function getDistricts(): Promise<District[]> {
  await new Promise(resolve => setTimeout(resolve, 300))
  
  return [
    {
      id: '1',
      name: 'Mumbai Suburban',
      code: 'MU',
      totalSchools: 26,
      onlineSchools: 26,
      offlineSchools: 0,
      totalStudents: 3007,
      averageAttendance: 92.1
    },
    {
      id: '2',
      name: 'Pune',
      code: 'PU',
      totalSchools: 65,
      onlineSchools: 64,
      offlineSchools: 1,
      totalStudents: 3404,
      averageAttendance: 88.7
    }
    // Add more districts
  ]
}

export async function updateSchool(id: string, data: Partial<School>): Promise<School> {
  await new Promise(resolve => setTimeout(resolve, 500))
  
  const school = await getSchoolById(id)
  if (!school) {
    throw new Error('School not found')
  }
  
  return { ...school, ...data }
}

export async function restartDevice(deviceId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 2000))
  console.log(`Device ${deviceId} restart initiated`)
}

export async function updateDeviceFirmware(deviceId: string): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 5000))
  console.log(`Firmware update initiated for device ${deviceId}`)
}
