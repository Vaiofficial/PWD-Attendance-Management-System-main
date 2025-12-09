import { useState, useCallback, useEffect, useRef } from 'react'

export interface Announcement {
  id: number
  title: string
  content: string
  author: string
  authorEmail: string
  priority: 'low' | 'medium' | 'high'
  status: 'active' | 'expired' | 'draft'
  createdAt: string
  expiresAt: string
  targetAudience: 'all' | 'staff' | 'students' | 'parents'
  readCount: number
  totalRecipients: number
  schoolId?: number
  districtId?: number
}

interface AnnouncementsResponse {
  success: boolean
  data: Announcement[]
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

interface UseAnnouncementsOptions {
  search?: string
  schoolId?: string
  districtId?: string
  dateFrom?: string
  dateTo?: string
  status?: string
  priority?: string
  limit?: number
  offset?: number
}

export function useAnnouncements(options: UseAnnouncementsOptions = {}) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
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
  const hasLoaded = useRef(false)

  const fetchAnnouncements = useCallback(async (searchOptions: UseAnnouncementsOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.schoolId) params.append('school_id', searchOptions.schoolId)
      if (searchOptions.districtId) params.append('district_id', searchOptions.districtId)
      if (searchOptions.dateFrom) params.append('date_from', searchOptions.dateFrom)
      if (searchOptions.dateTo) params.append('date_to', searchOptions.dateTo)
      if (searchOptions.status) params.append('status', searchOptions.status)
      if (searchOptions.priority) params.append('priority', searchOptions.priority)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      
      const url = `/api/announcements${params.toString() ? `?${params.toString()}` : ''}`
      
      // console.log('🔍 useAnnouncements - API URL:', url)
      // console.log('🔍 useAnnouncements - Search options:', searchOptions)
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: AnnouncementsResponse = await response.json()
      
      // console.log('📊 useAnnouncements - API Response:', data)
      // console.log('📊 useAnnouncements - Response status:', response.status)

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch announcements')
      }

      if (data.success) {
        setAnnouncements(data.data)
        setMeta(data.meta)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch announcements')
      }
    } catch (err) {
      console.error('Error fetching announcements:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch announcements')
      setAnnouncements([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchAnnouncements = useCallback((search: string) => {
    fetchAnnouncements({ limit: 20, search })
  }, [fetchAnnouncements])

  const filterByDate = useCallback((dateFrom: string, dateTo: string) => {
    fetchAnnouncements({ 
      limit: 50, 
      dateFrom: dateFrom || undefined, 
      dateTo: dateTo || undefined 
    })
  }, [fetchAnnouncements])

  const filterBySchool = useCallback((schoolId: string) => {
    fetchAnnouncements({ limit: 50, schoolId })
  }, [fetchAnnouncements])

  const filterByDistrict = useCallback((districtId: string) => {
    fetchAnnouncements({ limit: 50, districtId })
  }, [fetchAnnouncements])

  const loadMore = useCallback(() => {
    if (meta.hasMore && !loading) {
      fetchAnnouncements({ 
        ...options, 
        offset: meta.offset + meta.limit 
      })
    }
  }, [meta, loading, options, fetchAnnouncements])

  const refresh = useCallback(() => {
    fetchAnnouncements(options)
  }, [fetchAnnouncements, options])

  const createAnnouncement = useCallback(async (announcementData: {
    title: string
    content: string
    priority: string
    targetAudience: string
    schoolId?: number
    districtId?: number
  }) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          announcement_message: announcementData.content,
          school_id: announcementData.schoolId || 19,
          district_id: announcementData.districtId || 26
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create announcement')
      }

      if (data.success) {
        // Add the new announcement to the beginning of the list
        setAnnouncements(prev => [data.data, ...prev])
        setMeta(prev => ({
          ...prev,
          total: prev.total + 1,
          count: prev.count + 1
        }))
        return { success: true, data: data.data }
      } else {
        throw new Error(data.error || 'Failed to create announcement')
      }
    } catch (err) {
      console.error('Error creating announcement:', err)
      setError(err instanceof Error ? err.message : 'Failed to create announcement')
      return { success: false, error: err instanceof Error ? err.message : 'Failed to create announcement' }
    } finally {
      setLoading(false)
    }
  }, [])

  // Load announcements on mount only once
  useEffect(() => {
    if (!hasLoaded.current) {
      hasLoaded.current = true
      fetchAnnouncements(options)
    }
  }, [fetchAnnouncements, options])

  const updateAnnouncement = useCallback(async (id: number, announcementData: {
    title: string
    content: string
    priority: string
    targetAudience: string
    schoolId?: number
    districtId?: number
  }) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/announcements?id=${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          announcement_message: announcementData.content,
          school_id: announcementData.schoolId || 19,
          district_id: announcementData.districtId || 26
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update announcement')
      }

      if (data.success) {
        // Update the announcement in the list
        setAnnouncements(prev => prev.map(ann => 
          ann.id === id ? data.data : ann
        ))
        return { success: true, data: data.data }
      } else {
        throw new Error(data.error || 'Failed to update announcement')
      }
    } catch (err) {
      console.error('Error updating announcement:', err)
      setError(err instanceof Error ? err.message : 'Failed to update announcement')
      return { success: false, error: err instanceof Error ? err.message : 'Failed to update announcement' }
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteAnnouncement = useCallback(async (id: number) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/announcements?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete announcement')
      }

      if (data.success) {
        // Remove the announcement from the list
        setAnnouncements(prev => prev.filter(ann => ann.id !== id))
        setMeta(prev => ({
          ...prev,
          total: prev.total - 1,
          count: prev.count - 1
        }))
        return { success: true, data: data.data }
      } else {
        throw new Error(data.error || 'Failed to delete announcement')
      }
    } catch (err) {
      console.error('Error deleting announcement:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete announcement')
      return { success: false, error: err instanceof Error ? err.message : 'Failed to delete announcement' }
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    announcements,
    loading,
    error,
    meta,
    fetchAnnouncements,
    searchAnnouncements,
    filterByDate,
    filterBySchool,
    filterByDistrict,
    loadMore,
    refresh,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
  }
}
