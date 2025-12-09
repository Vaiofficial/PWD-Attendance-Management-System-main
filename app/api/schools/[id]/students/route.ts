import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

// GET students for a specific school
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schoolId = params.id
    console.log('=== FETCHING STUDENTS ===')
    console.log('School ID:', schoolId)
    console.log('Request URL:', request.url)

    // Validate schoolId
    if (!schoolId || isNaN(parseInt(schoolId))) {
      console.error('Invalid school ID:', schoolId)
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid school ID',
          message: 'School ID must be a valid number',
          data: []
        },
        { status: 400 }
      )
    }

    // Fetch students from Directus
    // Using JSON format filter for 'schoolname' field
    const filter = JSON.stringify({
      schoolname: {
        _eq: parseInt(schoolId)
      }
    })
    const path = `items/Students?filter=${encodeURIComponent(filter)}&limit=-1`
    
    // console.log('Request path:', path)
    // console.log('Filter:', filter)
    // console.log('Directus URL:', process.env.DIRECTUS_URL)
    
    const response = await directusGet<{ data: any[] }>(path)
    
    console.log('Response status:', response ? 'Success' : 'Failed')
    console.log('Students fetched:', response.data?.length || 0)
    if (response.data && response.data.length > 0) {
      console.log('First student:', response.data[0])
    }

    return NextResponse.json({
      success: true,
      data: response.data || [],
      count: response.data?.length || 0
    })

  } catch (error) {
    console.error('Get students API error:', error)
    console.error('Error type:', typeof error)
    console.error('Error message:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    
    // Check if it's a Directus connection error
    if (error instanceof Error && error.message.includes('fetch failed')) {
      console.error('Directus connection failed - check DIRECTUS_URL and network connectivity')
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch students',
        message: error instanceof Error ? error.message : 'Unknown error',
        data: []
      },
      { status: 500 }
    )
  }
}

