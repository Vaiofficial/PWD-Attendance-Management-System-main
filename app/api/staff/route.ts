import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DirectusStaff {
  staff_id: number
  aadhaar_number: string
  role: string
  is_active: boolean
  school_id: number
  created_at: string
  qualification: string
  email: string
  phone_number: string
  staff_type: number
  department: number
  first_name: string
  last_name: string
  address: string
  city: string
  pincode: string
  category: number
  blood_group: number
  gender: number
  mother_tongue: number
  religion: number
  date_of_birth: string
  school: number
  facial_data: string
  school?: {
    id?: number
    school_id?: number
    school_name?: string
  } | number | null
}

interface DirectusResponse {
  data: DirectusStaff[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Staff API called with URL:', request.url)
    
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const limit = searchParams.get('limit') || '50'
    const offset = searchParams.get('offset') || '0'
    const school_id = searchParams.get('school_id')
    const role = searchParams.get('role')
    const department = searchParams.get('department')
    const status = searchParams.get('status')

    console.log('📊 Staff API parameters:', { search, limit, offset, school_id, role, department, status })

    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit,
      offset,
      'meta': '*', // Request meta information including total count
    })

    // Build filters object
    const filters: any = {}
    
    if (search) {
      filters._or = [
        { first_name: { _icontains: search } },
        { last_name: { _icontains: search } },
        { role: { _icontains: search } },
        { email: { _icontains: search } }
      ]
    }
    
    if (school_id) {
      filters.school_id = { _eq: parseInt(school_id) }
    }
    
    if (role && role !== 'all') {
      filters.role = { _icontains: role }
    }
    
    if (department && department !== 'all') {
      filters.department = { _eq: parseInt(department) }
    }
    
    if (status && status !== 'all') {
      filters.is_active = { _eq: status === 'active' }
    }
    
    if (Object.keys(filters).length > 0) {
      params.append('filter', JSON.stringify(filters))
    }

    const queryString = params.toString()
    const path = `items/Staff${queryString ? `?${queryString}` : ''}`
    
    console.log('🔗 Fetching staff from Directus:', path)
    console.log('🔑 Environment check:', {
      DIRECTUS_URL: process.env.DIRECTUS_URL ? 'Set' : 'Missing',
      DIRECTUS_TOKEN: process.env.DIRECTUS_STATIC_TOKEN ? 'Set' : 'Missing'
    })

    // Use the authenticated Directus client
    const directusData: DirectusResponse = await directusGet(path)
    
    console.log('Directus response meta:', directusData.meta)
    
    // Get unique school IDs to fetch school names
    const schoolIds = [...new Set(directusData.data.map(staff => staff.school_id || staff.school).filter(Boolean))]
    
    // Fetch school names for all unique school IDs
    const schoolNamesMap = new Map()
    for (const schoolId of schoolIds) {
      try {
        const schoolPath = `items/Schools/${schoolId}?fields=school_name`
        const schoolData = await directusGet<{ data: { school_name: string } }>(schoolPath)
        if (schoolData.data?.school_name) {
          schoolNamesMap.set(schoolId, schoolData.data.school_name)
        }
      } catch (schoolError) {
        console.error(`Error fetching school name for ID ${schoolId}:`, schoolError)
      }
    }

    // Transform Directus data to match our UI interface
    const transformedStaff = directusData.data.map((staff) => {
      const directusName = typeof staff.name === 'string' ? staff.name.trim() : ''
      const aadhaarName = typeof staff.name_as_per_aadhaar === 'string'
        ? staff.name_as_per_aadhaar.trim()
        : ''
      const firstFromRecord = staff.first_name ?? ''
      const lastFromRecord = staff.last_name ?? ''
      const derivedName = `${firstFromRecord} ${lastFromRecord}`.trim()
      const fullName = [directusName, derivedName, aadhaarName].find(
        (value) => typeof value === 'string' && value.length > 0
      ) || ''

      const nameParts = fullName.split(/\s+/).filter(Boolean)
      const firstName = firstFromRecord || nameParts[0] || ''
      const lastName = lastFromRecord || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : '')
      const schoolIdValue = staff.school_id ?? staff.school ?? null
      const schoolName = schoolIdValue ? schoolNamesMap.get(schoolIdValue) : undefined
      const schoolDisplay = schoolName
        ? `${schoolName}${schoolIdValue ? ` (School ID ${schoolIdValue})` : ''}`
        : (schoolIdValue !== null ? `School ID ${schoolIdValue}` : null)
      const fullAddress = [staff.address, staff.city, staff.pincode]
        .filter((segment) => typeof segment === 'string' && segment.trim().length > 0)
        .join(', ')

      return {
        ...staff,
        id: staff.staff_id,
        staff_id: staff.staff_id,
        aadhaar_number: staff.aadhaar_number,
        role: staff.role,
        is_active: staff.is_active,
        school_id: schoolIdValue,
        created_at: staff.created_at,
        qualification: staff.qualification,
        email: staff.email,
        phone_number: staff.phone_number,
        staff_type: staff.staff_type,
        department: staff.department,
        first_name: firstName,
        last_name: lastName,
        address: staff.address,
        city: staff.city,
        pincode: staff.pincode,
        category: staff.category,
        blood_group: staff.blood_group,
        gender: staff.gender,
        mother_tongue: staff.mother_tongue,
        religion: staff.religion,
        date_of_birth: staff.date_of_birth,
        school: staff.school ?? schoolIdValue,
        facial_data: staff.facial_data,
        // Computed fields for UI
        name: fullName,
        display_name: aadhaarName || fullName,
        name_as_per_aadhaar: aadhaarName || staff.name_as_per_aadhaar,
        status: staff.is_active ? 'Active' : 'Inactive',
        full_address: fullAddress || null,
        school_name: schoolName || null,
        school_display: schoolDisplay,
      }
    })

    const metaResponse = {
      total: directusData.meta?.total_count || directusData.meta?.filter_count || transformedStaff.length,
      filtered: directusData.meta?.filter_count || transformedStaff.length,
      count: transformedStaff.length,
      limit: parseInt(limit),
      offset: parseInt(offset),
      hasMore: (parseInt(offset) + transformedStaff.length) < (directusData.meta?.filter_count || transformedStaff.length),
    }
    
    console.log('📊 Staff API meta calculation:', {
      directusMeta: directusData.meta,
      transformedStaffLength: transformedStaff.length,
      limit: parseInt(limit),
      offset: parseInt(offset),
      calculatedHasMore: metaResponse.hasMore,
      calculation: `${parseInt(offset) + transformedStaff.length} < ${directusData.meta?.filter_count || transformedStaff.length}`
    })

    return NextResponse.json({
      success: true,
      data: transformedStaff,
      meta: metaResponse
    })

  } catch (error) {
    console.error('💥 Staff API error:', error)
    console.error('💥 Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace',
      name: error instanceof Error ? error.name : 'Unknown error type'
    })
    
    // Check if it's an auth error
    if (error instanceof Error && error.message.includes('AUTH_EXPIRED')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication expired',
          message: 'Please log in again to access staff data'
        },
        { status: 401 }
      )
    }
    
    // Check if it's an unauthorized error
    if (error instanceof Error && (error.message.includes('401') || error.message.includes('Unauthorized'))) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized access to staff data',
          message: 'You do not have permission to access staff data. Please check your credentials or contact an administrator.'
        },
        { status: 401 }
      )
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch staff data',
        message: error instanceof Error ? error.message : 'Unknown error',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: 500 }
    )
  }
}
