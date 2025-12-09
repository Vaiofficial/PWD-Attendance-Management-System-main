import { useState, useCallback, useEffect } from 'react'
import { Device, DevicesResponse, DeviceStats, UseDevicesOptions } from '@/types/device'

export function useDevices(options: UseDevicesOptions = {}) {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<DeviceStats>({
    total: 0,
    online: 0,
    warning: 0,
    offline: 0,
    avgUptime: 0,
    avgBattery: 0,
    avgStorage: 0,
    avgTemperature: 0,
    totalEnrolledUsers: 0,
    totalDailyScans: 0
  })
  const [meta, setMeta] = useState({
    total: 0,
    filtered: 0,
    count: 0,
    limit: 50,
    offset: 0,
    hasMore: false
  })

  const fetchDevices = useCallback(async (searchOptions: UseDevicesOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.status) params.append('status', searchOptions.status)
      if (searchOptions.school) params.append('school', searchOptions.school)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      
      const url = `/api/devices${params.toString() ? `?${params.toString()}` : ''}`
      
      console.log('🔍 useDevices - API URL:', url)
      console.log('🔍 useDevices - Search options:', searchOptions)
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: DevicesResponse = await response.json()
      
      console.log('📊 useDevices - API Response:', data)
      console.log('📊 useDevices - Response status:', response.status)

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch devices')
      }

      if (data.success) {
        setDevices(data.data)
        setMeta(data.meta)
        
        // Only calculate stats if this is not a search/filter request (to keep KPIs stable)
        const isSearchOrFilter = searchOptions.search || searchOptions.status || searchOptions.school
        
        if (!isSearchOrFilter) {
          // Calculate stats from all devices (only when not searching/filtering)
          const deviceStats: DeviceStats = {
            total: data.meta?.total || data.data.length,
            online: data.data.filter(d => d.status === 'online').length,
            warning: data.data.filter(d => d.status === 'warning').length,
            offline: data.data.filter(d => d.status === 'offline').length,
            avgUptime: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.uptime, 0) / data.data.length : 0,
            avgBattery: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.battery, 0) / data.data.length : 0,
            avgStorage: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.storage, 0) / data.data.length : 0,
            avgTemperature: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.temperature, 0) / data.data.length : 0,
            totalEnrolledUsers: data.data.reduce((sum, d) => sum + d.enrolledUsers, 0),
            totalDailyScans: data.data.reduce((sum, d) => sum + d.dailyScans, 0)
          }
          setStats(deviceStats)
        }
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch devices')
      }
    } catch (err) {
      console.error('Error fetching devices:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch devices')
      setDevices([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchDevices = useCallback((search: string) => {
    fetchDevices({ limit: 50, search })
  }, [fetchDevices])

  const filterDevices = useCallback((status: string) => {
    fetchDevices({ limit: 50, status })
  }, [fetchDevices])

  const refreshDevices = useCallback(() => {
    fetchDevices(options)
  }, [fetchDevices, options.search, options.status, options.school, options.limit, options.offset])

  const loadMoreDevices = useCallback(() => {
    if (meta.hasMore && !loading) {
      fetchDevices({
        ...options,
        offset: meta.offset + meta.limit
      })
    }
  }, [fetchDevices, meta.hasMore, meta.offset, meta.limit, loading, options.search, options.status, options.school, options.limit, options.offset])

  // Initial fetch
  useEffect(() => {
    fetchDevices(options)
  }, [fetchDevices, options.search, options.status, options.school, options.limit, options.offset])

  return {
    devices,
    loading,
    error,
    stats,
    meta,
    fetchDevices,
    searchDevices,
    filterDevices,
    refreshDevices,
    loadMoreDevices
  }
}

// Hook for device statistics
export function useDeviceStats() {
  const [stats, setStats] = useState<DeviceStats>({
    total: 0,
    online: 0,
    warning: 0,
    offline: 0,
    avgUptime: 0,
    avgBattery: 0,
    avgStorage: 0,
    avgTemperature: 0,
    totalEnrolledUsers: 0,
    totalDailyScans: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/devices?limit=1000', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: DevicesResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch device stats')
      }

      if (data.success) {
        const deviceStats: DeviceStats = {
          total: data.data.length,
          online: data.data.filter(d => d.status === 'online').length,
          warning: data.data.filter(d => d.status === 'warning').length,
          offline: data.data.filter(d => d.status === 'offline').length,
          avgUptime: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.uptime, 0) / data.data.length : 0,
          avgBattery: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.battery, 0) / data.data.length : 0,
          avgStorage: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.storage, 0) / data.data.length : 0,
          avgTemperature: data.data.length > 0 ? data.data.reduce((sum, d) => sum + d.temperature, 0) / data.data.length : 0,
          totalEnrolledUsers: data.data.reduce((sum, d) => sum + d.enrolledUsers, 0),
          totalDailyScans: data.data.reduce((sum, d) => sum + d.dailyScans, 0)
        }
        setStats(deviceStats)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch device stats')
      }
    } catch (err) {
      console.error('Error fetching device stats:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch device stats')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return {
    stats,
    loading,
    error,
    refresh: fetchStats
  }
}
