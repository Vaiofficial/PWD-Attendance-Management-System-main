import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

// GET students count by gender for a specific school
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schoolId = params.id
    const { searchParams } = new URL(request.url)
    const gender = searchParams.get('gender') || 'Male'
    
    console.log('=== FETCHING STUDENTS COUNT BY GENDER ===')
    console.log('School ID:', schoolId)
    console.log('Gender:', gender)

    // Validate schoolId
    if (!schoolId || isNaN(parseInt(schoolId))) {
      console.error('Invalid school ID:', schoolId)
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid school ID',
          message: 'School ID must be a valid number',
          count: 0
        },
        { status: 400 }
      )
    }

    // Map gender to appropriate names (Male/Female)
    const genderName = gender === 'Female' ? 'Female' : 'Male'

    // Fetch count from Directus with aggregate
    const filter = JSON.stringify({
      _and: [
        {
          schoolname: {
            _eq: parseInt(schoolId)
          }
        },
        {
          gender: {
            name: {
              _eq: genderName
            }
          }
        }
      ]
    })

    const aggregate = JSON.stringify({
      count: "*"
    })

    const path = `items/Students?filter=${encodeURIComponent(filter)}&aggregate=${encodeURIComponent(aggregate)}`
    
    // console.log('Request path:', path)
    // console.log('Filter:', filter)
    // console.log('Directus URL:', process.env.DIRECTUS_URL)
    
    const response = await directusGet<{ data: { count: number }[] }>(path)
    
    console.log('Response:', response)
    const count = response.data?.[0]?.count || 0
    console.log(`${genderName} count:`, count)

    return NextResponse.json({
      success: true,
      count: count,
      gender: genderName
    })

  } catch (error) {
    console.error('Get students count by gender API error:', error)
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
        error: 'Failed to fetch students count',
        message: error instanceof Error ? error.message : 'Unknown error',
        count: 0
      },
      { status: 500 }
    )
  }
}

