import { useState, useEffect, useCallback } from 'react'

export interface RawStaff {
  staff_id: number
  id?: number
  name?: string | null
  school_name?: string | null
  first_name?: string | null
  last_name?: string | null
  role?: string | null
  is_active?: boolean | number | string | null
  status?: string | null
  school_id?: number | string | null
  created_at?: string | null
  updated_at?: string | null
  qualification?: string | null
  email?: string | null
  phone_number?: string | null
  mobile_number?: string | null
  staff_type?: number | string | null
  department?: number | string | null
  address?: string | null
  city?: string | null
  pincode?: string | null
  social_category?: string | null
  category?: string | number | null
  blood_group?: string | number | null
  gender?: string | number | null
  mother_tongue?: string | number | null
  religion?: string | number | null
  date_of_birth?: string | null
  school?: {
    school_name?: string | null
    school_id?: number | null
  } | number | null
  facial_data?: string | null
  aadhaar_number?: string | null
  name_as_per_aadhaar?: string | null
  has_disability?: string | null
  disability_type?: string | null
  udise_code_of_school?: string | null
  teaching_staff?: number | string | null
  non_teaching_staff?: number | string | null
  vocational_staff?: number | string | null
  [key: string]: unknown
}

export interface Staff {
  staff_id: number
  id?: number
  name: string
  school_name: string | null
  first_name: string
  last_name: string
  role: string
  is_active: boolean
  status: string
  school_id: number | null
  created_at?: string | null
  updated_at?: string | null
  qualification: string
  email: string
  phone_number: string
  mobile_number?: string
  staff_type?: number | null
  department?: number | null
  address?: string
  city?: string
  pincode?: string
  full_address: string
  social_category?: string | null
  category?: string | number | null
  blood_group?: string | number | null
  gender?: string | number | null
  mother_tongue?: string | number | null
  religion?: string | number | null
  date_of_birth?: string | null
  school?: number | null
  school_display?: string | null
  facial_data?: string | null
  aadhaar_number?: string | null
  name_as_per_aadhaar?: string | null
  has_disability?: string | null
  disability_type?: string | null
  udise_code_of_school?: string | null
  teaching_staff?: number | null
  non_teaching_staff?: number | null
  vocational_staff?: number | null
}

const safeTrim = (value?: string | null) => value?.trim?.() ?? ""
const toNumberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const normalizeActive = (value: RawStaff['is_active']): boolean => {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value === 1
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (["1", "true", "yes", "active"].includes(normalized)) return true
    if (["0", "false", "no", "inactive"].includes(normalized)) return false
  }
  return false
}

export const normalizeStaff = (member: RawStaff): Staff => {
  const nameFromField = safeTrim(member.name)
  const schoolDetailsName = typeof member.school === 'object' && member.school !== null
    ? safeTrim(member.school.school_name as string | null | undefined)
    : ''
  const schoolNameFromField = schoolDetailsName || safeTrim(typeof member.school_name === 'string' ? member.school_name : '')
  const firstNameCandidate = safeTrim(member.first_name)
  const lastNameCandidate = safeTrim(member.last_name)

  const [derivedFirstFromName = "", ...restNameParts] = nameFromField.split(" ")
  const derivedLastFromName = restNameParts.join(" ")

  const first_name = firstNameCandidate || derivedFirstFromName
  const last_name = lastNameCandidate || derivedLastFromName

  const displayName = nameFromField || [first_name, last_name].filter(Boolean).join(" ") || "Unknown"

  const normalizedIsActive = normalizeActive(member.is_active)

  const status = safeTrim(member.status) || (normalizedIsActive ? "Active" : "Inactive")

  const primaryPhone = safeTrim(member.phone_number) || safeTrim(member.mobile_number)
  const mobileNumber = safeTrim(member.mobile_number)

  const qualification = safeTrim(member.qualification)
  const email = safeTrim(member.email)

  const address = safeTrim(member.address)
  const city = safeTrim(member.city)
  const pincode = safeTrim(member.pincode)
  const full_address = [address, city, pincode].filter(Boolean).join(", ") || null

  const schoolId = toNumberOrNull(member.school_id ?? member.school)
  const schoolDisplay = schoolNameFromField
    ? `${schoolNameFromField}${schoolId ? ` (School ID ${schoolId})` : ''}`
    : (schoolId !== null ? `School ID ${schoolId}` : null)
  const staffType = toNumberOrNull(member.staff_type)
  const department = toNumberOrNull(member.department)
  const teachingStaff = toNumberOrNull(member.teaching_staff)
  const nonTeachingStaff = toNumberOrNull(member.non_teaching_staff)
  const vocationalStaff = toNumberOrNull(member.vocational_staff)

  return {
    staff_id: member.staff_id ?? 0,
    id: member.id,
    name: displayName,
    school_name: schoolNameFromField || null,
    first_name,
    last_name,
    role: safeTrim(member.role) || "Not specified",
    is_active: normalizedIsActive,
    status,
    school_id: schoolId,
    created_at: member.created_at ?? null,
    updated_at: member.updated_at ?? null,
    qualification,
    email,
    phone_number: primaryPhone,
    mobile_number: mobileNumber || undefined,
    staff_type: staffType,
    department: department,
    address: address || undefined,
    city: city || undefined,
    pincode: pincode || undefined,
    full_address: full_address ?? null,
    social_category: member.social_category ?? (typeof member.category === 'string' ? member.category : null),
    category: member.category ?? null,
    blood_group: member.blood_group ?? null,
    gender: member.gender ?? null,
    mother_tongue: member.mother_tongue ?? null,
    religion: member.religion ?? null,
    date_of_birth: member.date_of_birth ?? null,
    school: member.school ?? null,
    school_display: schoolDisplay,
    facial_data: member.facial_data ?? null,
    aadhaar_number: member.aadhaar_number ?? null,
    name_as_per_aadhaar: member.name_as_per_aadhaar ?? null,
    has_disability: member.has_disability ?? null,
    disability_type: member.disability_type ?? null,
    udise_code_of_school: member.udise_code_of_school ?? null,
    teaching_staff: teachingStaff,
    non_teaching_staff: nonTeachingStaff,
    vocational_staff: vocationalStaff,
  }
}

interface StaffListResponse {
  success: boolean
  data: RawStaff[]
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

interface UseStaffOptions {
  search?: string
  limit?: number
  offset?: number
  school_id?: number
  role?: string
  department?: string
  status?: string
}

export function useStaff(options: UseStaffOptions = {}) {
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState({
    total: 0,
    filtered: 0,
    count: 0,
    limit: 21,
    offset: 0,
    hasMore: false
  })

  const fetchStaff = useCallback(async (searchOptions: UseStaffOptions = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchOptions.search) params.append('search', searchOptions.search)
      if (searchOptions.limit) params.append('limit', searchOptions.limit.toString())
      if (searchOptions.offset) params.append('offset', searchOptions.offset.toString())
      if (searchOptions.school_id) params.append('school_id', searchOptions.school_id.toString())
      if (searchOptions.role) params.append('role', searchOptions.role)
      if (searchOptions.department) params.append('department', searchOptions.department)
      if (searchOptions.status) params.append('status', searchOptions.status)
      
      const url = `/api/staff${params.toString() ? `?${params.toString()}` : ''}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: StaffListResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch staff')
      }

      if (data.success) {
        console.log('📊 Staff data received:', {
          staffCount: data.data.length,
          meta: data.meta,
          hasMore: data.meta.hasMore
        })
        setStaff(data.data.map(normalizeStaff))
        setMeta(data.meta)
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch staff')
      }
    } catch (err) {
      console.error('Error fetching staff:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch staff')
      setStaff([])
    } finally {
      setLoading(false)
    }
  }, [])

  const searchStaff = useCallback((search: string) => {
    fetchStaff({ limit: 21, search })
  }, [fetchStaff])

  const filterStaff = useCallback((filters: Omit<UseStaffOptions, 'search' | 'limit' | 'offset'>) => {
    fetchStaff({ limit: 21, ...filters })
  }, [fetchStaff])

  const loadMore = useCallback(async () => {
    if (!meta.hasMore || loading) return
    
    const newOffset = meta.offset + meta.limit
    try {
      setLoading(true)
      console.log('🔄 Loading more staff:', {
        currentOffset: meta.offset,
        newOffset,
        limit: meta.limit,
        hasMore: meta.hasMore
      })
      
      const params = new URLSearchParams()
      params.append('limit', '21')
      params.append('offset', newOffset.toString())
      
      const url = `/api/staff?${params.toString()}`
      console.log('🔗 LoadMore URL:', url)
      
      const response = await fetch(url)
      const data: StaffListResponse = await response.json()

      console.log('📊 LoadMore response:', {
        success: data.success,
        dataLength: data.data.length,
        meta: data.meta
      })

      if (data.success) {
        setStaff(prev => {
          const newStaff = [...prev, ...data.data.map(normalizeStaff)]
          console.log('📝 Updated staff count:', newStaff.length)
          return newStaff
        })
        setMeta(data.meta)
      }
    } catch (err) {
      console.error('Error loading more staff:', err)
    } finally {
      setLoading(false)
    }
  }, [meta.hasMore, meta.offset, meta.limit, loading])

  const refresh = useCallback(() => {
    fetchStaff({ limit: 21 })
  }, [fetchStaff])

  useEffect(() => {
    fetchStaff({ limit: 21 })
  }, [fetchStaff])

  return {
    staff,
    loading,
    error,
    meta,
    searchStaff,
    filterStaff,
    loadMore,
    refresh,
    hasMore: meta.hasMore
  }
}
