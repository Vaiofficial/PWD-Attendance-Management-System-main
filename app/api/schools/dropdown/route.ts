import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface School {
  id: number
  school_name: string
  school_code?: string
}

interface DirectusResponse {
  data: School[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const limit = searchParams.get('limit') || '100'

    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit,
      'meta': '*',
    })

    // Add fields to fetch
    params.append('fields', 'id,school_name,school_code')

    // Add search filter if provided
    if (search) {
      params.append('filter[school_name][_icontains]', search)
    }

    // Add sorting by school name
    params.append('sort', 'school_name')

    const queryString = params.toString()
    const path = `items/Schools${queryString ? `?${queryString}` : ''}`
    
    console.log('Fetching schools for dropdown from Directus:', path)

    // Use the authenticated Directus client
    const directusData: DirectusResponse = await directusGet(path)
    
    console.log('Directus response meta:', directusData.meta)
    console.log('Directus data length:', directusData.data?.length || 0)
    
    // Transform Directus data to match dropdown interface
    const transformedSchools = directusData.data.map((school) => ({
      id: school.id,
      name: school.school_name,
      code: school.school_code || `MH-${school.id}`,
      display: `${school.school_name} (${school.school_code || `MH-${school.id}`})`
    }))
    
    return NextResponse.json({
      success: true,
      data: transformedSchools
    })
    
  } catch (error) {
    console.error('Error fetching schools for dropdown:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch schools',
        data: []
      },
      { status: 500 }
    )
  }
}
