import { useState, useEffect, useCallback } from 'react'

export interface District {
  id: number
  district_id: number
  name: string
  district_name: string
  state: string
  division: string
  headquarters: string | null
  population: number | null
  male_population: number
  female_population: number
  schools_count: number
  students_count: number
  devices_count: number
  disability_coordinator_name: string | null
  disability_coordinator_contact: string | null
  is_active: boolean
  status: string
  created_at: string
  updated_at: string
  lastSync: string
}

interface DistrictsResponse {
  success: boolean
  data: District[]
  meta: {
    total: number
    filtered: number
    count: number
    limit: number
    offset: number
    hasMore: boolean
    totals?: {
      districts: number
      schools: number
      students: number
      devices: number
      activeDistricts: number
    }
  }
  error?: string
  message?: string
}

interface UseDistrictsOptions {
  search?: string
  limit?: number
  offset?: number
  districtId?: number
}

export function useDistricts(options: UseDistrictsOptions = {}) {
  const [districts, setDistricts] = useState<District[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState({
    total: 0,
    filtered: 0,
    count: 0,
    limit: 50,
    offset: 0,
    hasMore: false,
    totals: {
      districts: 0,
      schools: 0,
      students: 0,
      devices: 0,
      activeDistricts: 0,
    }
  })

  const fetchDistricts = useCallback(async (searchOptions: UseDistrictsOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      if (searchOptions.districtId || options.districtId) {
        const id = (searchOptions.districtId ?? options.districtId) as number
        if (id) params.append('district_id', id.toString())
      }
      
      const url = `/api/districts${params.toString() ? `?${params.toString()}` : ''}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: DistrictsResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch districts')
      }

      if (data.success) {
        setDistricts(data.data)
        setMeta(data.meta)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch districts')
      }
    } catch (err) {
      console.error('Error fetching districts:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch districts')
      setDistricts([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchDistricts = useCallback((search: string) => {
    const merged: UseDistrictsOptions = { limit: 50, search }
    if (options.districtId) merged.districtId = options.districtId
    fetchDistricts(merged)
  }, [fetchDistricts, options.districtId])

  const loadMore = useCallback(async () => {
    if (!meta.hasMore || loading) return
    
    const newOffset = meta.offset + meta.limit
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('limit', '50')
      params.append('offset', newOffset.toString())
      
      const url = `/api/districts?${params.toString()}`
      const response = await fetch(url)
      const data: DistrictsResponse = await response.json()

      if (data.success) {
        setDistricts(prev => [...prev, ...data.data]) // Append new districts
        setMeta(data.meta)
      }
    } catch (err) {
      console.error('Error loading more districts:', err)
    } finally {
      setLoading(false)
    }
  }, [meta.hasMore, meta.offset, meta.limit, loading])

  const refresh = useCallback(() => {
    const merged: UseDistrictsOptions = { limit: 50 }
    if (options.districtId) merged.districtId = options.districtId
    fetchDistricts(merged)
  }, [fetchDistricts, options.districtId])

  useEffect(() => {
    const merged: UseDistrictsOptions = { limit: 50 }
    if (options.districtId) merged.districtId = options.districtId
    fetchDistricts(merged)
  }, [fetchDistricts, options.districtId])

  return {
    districts,
    loading,
    error,
    meta,
    searchDistricts,
    loadMore,
    refresh,
    hasMore: meta.hasMore
  }
}
