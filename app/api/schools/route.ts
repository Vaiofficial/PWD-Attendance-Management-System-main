import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DirectusSchool {
  school_id: number
  principal_id: number | null
  school_name: string
  latitude: string
  longitude: string
  created_at: string
  district_id: number
  capacity: number | null
  principal_name: string
  establishment_year: number
  principal_contact_number: string
  taluka: string
  pincode: number
  school_contact_number: string
  school_email: string
  district: number | null
  board_affiliation: number
  village_city: number
  school_type: number | null
  address: string | null
  status: string
  school_code: string | null
  Devices: any[]
}

interface DirectusResponse {
  data: DirectusSchool[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const limit = searchParams.get('limit') || '50'
    const offset = searchParams.get('offset') || '0'

    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit,
      offset,
      'meta': '*', // Request meta information including total count
    })

    // Add search filter if provided
    if (search) {
      params.append('filter[school_name][_icontains]', search)
    }

    const queryString = params.toString()
    const path = `items/Schools${queryString ? `?${queryString}` : ''}`
    
    console.log('Fetching schools from Directus:', path)

    // Use the authenticated Directus client
    const directusData: DirectusResponse = await directusGet(path)
    
    console.log('Directus response meta:', directusData.meta)
    
    // Transform Directus data to match our UI interface
    const transformedSchools = directusData.data.map((school) => ({
      id: school.school_id,
      school_id: school.school_id,
      name: school.school_name,
      school_name: school.school_name,
      code: school.school_code || `SCH${school.school_id.toString().padStart(3, '0')}`,
      school_code: school.school_code,
      district: school.district?.toString() || 'N/A',
      district_id: school.district_id,
      address: school.address || `${school.taluka}, ${school.pincode}`,
      principal: school.principal_name,
      principal_name: school.principal_name,
      principal_id: school.principal_id,
      phone: school.school_contact_number,
      school_contact_number: school.school_contact_number,
      principal_contact_number: school.principal_contact_number,
      email: school.school_email,
      school_email: school.school_email,
      students: school.capacity || 0,
      capacity: school.capacity,
      staff: 0, // Not available in the data
      status: school.status === true ? 'Active' : 'Inactive',
      lastSync: new Date(school.created_at).toLocaleString(),
      deviceStatus: school.status === true ? 'Online' : 'Offline',
      attendanceRate: Math.floor(Math.random() * 20) + 80, // Mock data for now
      establishment_year: school.establishment_year,
      taluka: school.taluka,
      pincode: school.pincode,
      latitude: school.latitude,
      longitude: school.longitude,
      board_affiliation: school.board_affiliation,
      village_city: school.village_city,
      school_type: school.school_type,
      created_at: school.created_at,
      devices: school.Devices || [],
    }))

    return NextResponse.json({
      success: true,
      data: transformedSchools,
      meta: {
        total: directusData.meta?.total_count || directusData.meta?.filter_count || transformedSchools.length,
        filtered: directusData.meta?.filter_count || transformedSchools.length,
        count: transformedSchools.length,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + transformedSchools.length) < (directusData.meta?.filter_count || transformedSchools.length),
      }
    })

  } catch (error) {
    console.error('Schools API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch schools data',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
