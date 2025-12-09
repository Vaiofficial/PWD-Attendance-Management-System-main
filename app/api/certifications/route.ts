import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DirectusResponse {
  data: any[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

// Custom fetch function for certifications API
async function fetchCertificationsFromAPI(url: string): Promise<DirectusResponse> {
  // Get authentication headers similar to Directus client
  const { cookies } = await import('next/headers')
  const store = await cookies()
  const token = process.env.DIRECTUS_STATIC_TOKEN || store.get('directus_token')?.value
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache'
  }
  
  // Add authorization header if token is available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    console.error(`API Error ${response.status}:`, errorText)
    throw new Error(`Failed to fetch certifications: ${response.status} ${response.statusText} - ${errorText}`)
  }

  const result = await response.json()
  
  // Handle different response formats
  if (result.data) {
    return result
  } else if (Array.isArray(result)) {
    return { data: result }
  } else {
    return { data: [result] }
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const limit = searchParams.get('limit') || '50'
    const offset = searchParams.get('offset') || '0'
    const statusFilter = searchParams.get('status') || 'all'
    const approvalFilter = searchParams.get('approval') || 'all'

    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit,
      offset,
      'meta': '*', // Request meta information including total count
      'fields': '*', // Get all fields for certification data
    })

    // Add search filter if provided
    if (search) {
      params.append('filter[name_of_organization][_icontains]', search)
    }

    // Add status filter
    if (statusFilter && statusFilter !== 'all') {
      if (statusFilter === 'valid') {
        params.append('filter[registration_certificate_status][_eq]', 'valid')
      } else if (statusFilter === 'expired') {
        params.append('filter[registration_certificate_status][_eq]', 'expired')
      } else if (statusFilter === 'expiring') {
        // Get certifications expiring in next 90 days
        const today = new Date()
        const futureDate = new Date(today.getTime() + (90 * 24 * 60 * 60 * 1000))
        params.append('filter[last_registration_renewal_until][_lte]', futureDate.toISOString().split('T')[0])
        params.append('filter[last_registration_renewal_until][_gte]', today.toISOString().split('T')[0])
      }
    }

    // Add approval type filter
    if (approvalFilter && approvalFilter !== 'all') {
      params.append('filter[approval_type][_eq]', approvalFilter)
    }

    const queryString = params.toString()
    const CERTIFICATIONS_API_URL = `${process.env.DIRECTUS_URL}/items/school_certification`
    const fullUrl = `${CERTIFICATIONS_API_URL}${queryString ? `?${queryString}` : ''}`
    
    console.log('🔍 Fetching certifications from API:', fullUrl)
    console.log('🔍 Search term:', search)
    console.log('🔍 Status filter:', statusFilter)
    console.log('🔍 Approval filter:', approvalFilter)
    
    const directusData: DirectusResponse = await fetchCertificationsFromAPI(fullUrl)
    
    console.log('📊 Directus response meta:', directusData.meta)
    console.log('📊 Directus data length:', directusData.data?.length || 0)
    
    // Transform Directus data to match our UI interface
    const transformedCertifications = directusData.data.map((certification: any) => ({
      id: certification.id,
      nameOfOrganization: certification.name_of_organization || 'N/A',
      approvalType: certification.approval_type || 'N/A',
      residentStatus: certification.resident_status || 'N/A',
      typeOfFacility: certification.type_of_facility || 'N/A',
      registrationCertificateNumber: certification.registration_certificate_number || 'N/A',
      registrationCertificateDate: certification.registration_certificate_date,
      lastRegistrationRenewalFrom: certification.last_registration_renewal_from,
      lastRegistrationRenewalUntil: certification.last_registration_renewal_until,
      acceptableStudentsResident: certification.acceptable_students_resident || 0,
      acceptableStudentsNonResident: certification.acceptable_students_non_resident || 0,
      acceptableStudentsTotal: certification.acceptable_students_total || 0,
      certificateFile: certification.certificate_file || null,
      schoolId: certification.school_id || null,
      createdAt: certification.date_created,
      updatedAt: certification.date_updated
    }))

    return NextResponse.json({
      success: true,
      data: transformedCertifications,
      meta: directusData.meta,
      totalCount: directusData.meta?.total_count || transformedCertifications.length,
      filterCount: directusData.meta?.filter_count || transformedCertifications.length
    })

  } catch (error) {
    console.error('💥 Error fetching certifications:', error)
    console.error('💥 Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    })
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch certifications data',
        data: [],
        meta: { total_count: 0, filter_count: 0 }
      },
      { status: 500 }
    )
  }
}
