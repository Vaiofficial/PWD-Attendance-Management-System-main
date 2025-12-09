import { useState, useEffect, useCallback } from 'react'

export interface Student {
  student_id: number
  first_name: string
  last_name: string
  aadhaar_number: string
  date_of_birth: string
  is_active: boolean
  created_at: string
  religion?: { name: string }
  address: string
  city: string
  pincode: string
  class?: { name: string }
  section?: { name: string }
  caste?: { name: string }
  mother_tongue?: { name: string }
  category?: { name: string }
  blood_group?: { name: string }
  gender?: { name: string }
  father_name: string
  father_occupation: string
  father_contact: string
  father_aadhar_number: string
  mother_name: string
  mother_occupation: string
  mother_contact: string
  mother_aadhar_number: string
  admission_number: string
  roll_number: string
  admission_date: string
  medical_conditions: string
  allergies: string
  current_medications: string
  emergency_contact: string
  schoolname?: { school_name: string }
  any_disabilities?: any[]
  disability_type?: string
  facial_data?: string
  udid_code?: string
  udid_card?: string | null
}

interface StudentsResponse {
  success: boolean
  data: Student[]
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

interface UseStudentsOptions {
  search?: string
  class?: string
  section?: string
  status?: string
  disability?: string
  school?: string
  limit?: number
  offset?: number
}

export function useStudents(options: UseStudentsOptions = {}) {
  const [students, setStudents] = useState<Student[]>([])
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

  const fetchStudents = useCallback(async (searchOptions: UseStudentsOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.class) params.append('class', searchOptions.class)
      if (searchOptions.section) params.append('section', searchOptions.section)
      if (searchOptions.status) params.append('status', searchOptions.status)
      if (searchOptions.disability) params.append('disability', searchOptions.disability)
      if (searchOptions.school) params.append('school', searchOptions.school)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      
      const url = `/api/students${params.toString() ? `?${params.toString()}` : ''}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: StudentsResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch students')
      }

      if (data.success) {
        setStudents(Array.isArray(data.data) ? data.data : [])
        setMeta(data.meta)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch students')
      }
    } catch (err) {
      console.error('Error fetching students:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch students')
      setStudents([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchStudents = useCallback((search: string) => {
    fetchStudents({ limit: 15, search, offset: 0 })
  }, [fetchStudents])

  const filterStudents = useCallback((filters: Omit<UseStudentsOptions, 'search' | 'limit' | 'offset'>) => {
    fetchStudents({ limit: 15, ...filters, offset: 0 })
  }, [fetchStudents])

  const loadMore = useCallback(async () => {
    if (!meta.hasMore || loading) return
    
    const newOffset = meta.offset + meta.limit
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('limit', '15')
      params.append('offset', newOffset.toString())
      
      const url = `/api/students?${params.toString()}`
      const response = await fetch(url)
      const data: StudentsResponse = await response.json()

      if (data.success) {
        const newStudents = Array.isArray(data.data) ? data.data : []
        setStudents(prev => [...prev, ...newStudents]) // Append new students
        setMeta(data.meta)
      }
    } catch (err) {
      console.error('Error loading more students:', err)
    } finally {
      setLoading(false)
    }
  }, [meta.hasMore, meta.offset, meta.limit, loading])

  const refresh = useCallback(() => {
    fetchStudents({ limit: 15, offset: 0 })
  }, [fetchStudents])

  useEffect(() => {
    fetchStudents({ limit: 15, offset: 0 })
  }, [fetchStudents]) // Only depend on fetchStudents

  return {
    students,
    loading,
    error,
    meta,
    searchStudents,
    filterStudents,
    loadMore,
    refresh,
    hasMore: meta.hasMore
  }
}
