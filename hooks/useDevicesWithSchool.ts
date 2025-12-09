import { useState, useEffect, useCallback } from 'react'

export interface DeviceWithSchool {
  id: string
  device_id: number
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
  connectivity: string
  signalStrength: number
  enrolledUsers: number
  dailyScans: number
  firmware: string
  installDate: string
  lastMaintenance: string
  school: {
    id: number
    name: string
    district_id?: number
    district_name?: string
  }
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
  user: number
  face: number
  direction: string
  lastConnected: string
  installationLocation: string
}

interface DevicesWithSchoolResponse {
  success: boolean
  data: DeviceWithSchool[]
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

interface UseDevicesWithSchoolOptions {
  search?: string
  limit?: number
  offset?: number
  status?: string
  school?: string
  district?: string
}

export function useDevicesWithSchool(options: UseDevicesWithSchoolOptions = {}) {
  const [devices, setDevices] = useState<DeviceWithSchool[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState({
    total: 0,
    filtered: 0,
    count: 0,
    limit: 50,
    offset: 0,
    hasMore: false
  })

  const fetchDevices = useCallback(async (searchOptions: UseDevicesWithSchoolOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      if (searchOptions.status) params.append('status', searchOptions.status)
      if (searchOptions.school) params.append('school', searchOptions.school)
      if (searchOptions.district) params.append('district', searchOptions.district)
      
      const url = `/api/devices/with-school${params.toString() ? `?${params.toString()}` : ''}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: DevicesWithSchoolResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch devices with school info')
      }

      if (data.success) {
        setDevices(data.data)
        setMeta(data.meta)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch devices with school info')
      }
    } catch (err) {
      console.error('Error fetching devices with school info:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch devices with school info')
      setDevices([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchDevices = useCallback((search: string) => {
    fetchDevices({ limit: 50, search })
  }, [fetchDevices])

  const filterByStatus = useCallback((status: string) => {
    fetchDevices({ limit: 50, status })
  }, [fetchDevices])

  const filterBySchool = useCallback((schoolId: string) => {
    fetchDevices({ limit: 50, school: schoolId })
  }, [fetchDevices])

  const filterByDistrict = useCallback((districtId: string) => {
    fetchDevices({ limit: 50, district: districtId })
  }, [fetchDevices])

  const loadMore = useCallback(async () => {
    if (!meta.hasMore || loading) return
    
    const newOffset = meta.offset + meta.limit
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('limit', '50')
      params.append('offset', newOffset.toString())
      
      const url = `/api/devices/with-school?${params.toString()}`
      const response = await fetch(url)
      const data: DevicesWithSchoolResponse = await response.json()

      if (data.success) {
        setDevices(prev => [...prev, ...data.data]) // Append new devices
        setMeta(data.meta)
      }
    } catch (err) {
      console.error('Error loading more devices:', err)
    } finally {
      setLoading(false)
    }
  }, [meta.hasMore, meta.offset, meta.limit, loading])

  const refresh = useCallback(() => {
    fetchDevices({ limit: 50 })
  }, [fetchDevices])

  useEffect(() => {
    fetchDevices({ limit: 50 })
  }, [fetchDevices])

  return {
    devices,
    loading,
    error,
    meta,
    searchDevices,
    filterByStatus,
    filterBySchool,
    filterByDistrict,
    loadMore,
    refresh,
    hasMore: meta.hasMore
  }
}

// Hook for fetching a single device with school info
export function useDeviceWithSchool(deviceId: string) {
  const [device, setDevice] = useState<DeviceWithSchool | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDevice = useCallback(async (id: string) => {
    if (!id) return
    
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/devices/${id}/with-school`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch device with school info')
      }

      if (data.success) {
        setDevice(data.data)
      } else {
        throw new Error(data.error || 'Failed to fetch device with school info')
      }
    } catch (err) {
      console.error('Error fetching device with school info:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch device with school info')
      setDevice(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDevice(deviceId)
  }, [deviceId, fetchDevice])

  return {
    device,
    loading,
    error,
    refetch: () => fetchDevice(deviceId)
  }
}
