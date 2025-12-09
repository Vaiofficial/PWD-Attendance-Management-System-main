import { useState, useEffect, useCallback } from 'react'

export interface School {
  id: number
  school_id: number
  name: string
  school_name: string
  code: string
  school_code: string | null
  district: string
  district_id: number
  address: string
  principal: string
  principal_name: string
  principal_id: number | null
  phone: string
  school_contact_number: string
  principal_contact_number: string
  email: string
  school_email: string
  students: number
  capacity: number | null
  staff: number
  status: string
  lastSync: string
  deviceStatus: string
  attendanceRate: number
  establishment_year: number
  taluka: string
  pincode: number
  latitude: string
  longitude: string
  board_affiliation: number
  village_city: number
  school_type: number | null
  created_at: string
  devices: any[]
}

interface SchoolsResponse {
  success: boolean
  data: School[]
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

interface UseSchoolsOptions {
  search?: string
  limit?: number
  offset?: number
}

export function useSchools(options: UseSchoolsOptions = {}) {
  const [schools, setSchools] = useState<School[]>([])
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

  const fetchSchools = useCallback(async (searchOptions: UseSchoolsOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      
      const url = `/api/schools${params.toString() ? `?${params.toString()}` : ''}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: SchoolsResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch schools')
      }

      if (data.success) {
        setSchools(data.data)
        setMeta(data.meta)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch schools')
      }
    } catch (err) {
      console.error('Error fetching schools:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch schools')
      setSchools([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchSchools = useCallback((search: string) => {
    fetchSchools({ limit: 50, search })
  }, [fetchSchools])

  const loadMore = useCallback(async () => {
    if (!meta.hasMore || loading) return
    
    const newOffset = meta.offset + meta.limit
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('limit', '50')
      params.append('offset', newOffset.toString())
      
      const url = `/api/schools?${params.toString()}`
      const response = await fetch(url)
      const data: SchoolsResponse = await response.json()

      if (data.success) {
        setSchools(prev => [...prev, ...data.data]) // Append new schools
        setMeta(data.meta)
      }
    } catch (err) {
      console.error('Error loading more schools:', err)
    } finally {
      setLoading(false)
    }
  }, [meta.hasMore, meta.offset, meta.limit, loading])

  const refresh = useCallback(() => {
    fetchSchools({ limit: 50 })
  }, [fetchSchools])

  useEffect(() => {
    fetchSchools({ limit: 50 })
  }, [fetchSchools]) // Only depend on fetchSchools

  return {
    schools,
    loading,
    error,
    meta,
    searchSchools,
    loadMore,
    refresh,
    hasMore: meta.hasMore
  }
}
