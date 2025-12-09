import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

// GET students count by gender (for overall dashboard)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gender = searchParams.get('gender') || 'Male'
    const districtsParam = searchParams.get('districts')
    const schoolTypesParam = searchParams.get('schoolTypes')
    const schoolCategoriesParam = searchParams.get('schoolCategories')
    
    console.log('=== FETCHING STUDENTS COUNT BY GENDER ===')
    console.log('Gender:', gender)
    console.log('Filters:', { districts: districtsParam, schoolTypes: schoolTypesParam, schoolCategories: schoolCategoriesParam })

    // Map gender to appropriate names (Male/Female)
    const genderName = gender === 'Female' ? 'Female' : 'Male'

    // Parse filter arrays
    const districts = districtsParam ? districtsParam.split(',').map(Number).filter(Boolean) : []
    const schoolTypes = schoolTypesParam ? schoolTypesParam.split(',').map(Number).filter(Boolean) : []
    const schoolCategories = schoolCategoriesParam ? schoolCategoriesParam.split(',').map(Number).filter(Boolean) : []

    let schoolIds: number[] = []

    // If filters are provided, first get filtered schools
    if (districts.length > 0 || schoolTypes.length > 0 || schoolCategories.length > 0) {
      const buildSchoolFilterQuery = () => {
        const conditions = []
        
        if (districts.length > 0) {
          conditions.push(`district.id.in.${districts.join(',')}`)
        }
        
        if (schoolTypes.length > 0) {
          conditions.push(`school_type.id.in.${schoolTypes.join(',')}`)
        }
        
        if (schoolCategories.length > 0) {
          conditions.push(`school_category.id.in.${schoolCategories.join(',')}`)
        }
        
        return conditions.length > 0 ? `&filter[${conditions.join('][')}]` : ''
      }

      const schoolFilterQuery = buildSchoolFilterQuery()
      const schoolsData = await directusGet<{ data: any[] }>(
        `/items/Schools?limit=-1&fields=school_id${schoolFilterQuery}`
      )
      
      schoolIds = (schoolsData.data || []).map(school => school.school_id).filter(Boolean)
      console.log(`Filtered to ${schoolIds.length} schools based on filters`)
    }

    // Build student filter
    const studentFilterConditions: any[] = [
      {
        gender: {
          name: {
            _eq: genderName
          }
        }
      }
    ]

    // Add school filter if we have filtered school IDs
    if (schoolIds.length > 0) {
      studentFilterConditions.push({
        schoolname: {
          _in: schoolIds
        }
      })
    }

    const filter = JSON.stringify({
      _and: studentFilterConditions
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
    console.log(`${genderName} count (${schoolIds.length > 0 ? 'filtered' : 'all'}):`, count)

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

