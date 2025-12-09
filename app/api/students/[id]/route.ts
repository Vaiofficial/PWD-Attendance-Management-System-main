import { NextRequest, NextResponse } from 'next/server'
import { directusGet, updateItem } from '@/lib/directus/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const studentId = params.id
    
    if (!studentId) {
      return NextResponse.json(
        { error: 'Student ID is required' },
        { status: 400 }
      )
    }

    // Build query string to fetch all related data - using correct field names from Directus
    const queryString = '?fields=*,religion.name,caste.name,category.name,mother_tongue.name,blood_group.name,gender.name,class.name,section.name,schoolname.school_name,any_disabilities'
    
    // Fetch student data from Directus
    const response = await directusGet(`/items/Students/${studentId}${queryString}`)
    
    if (!response.data) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      data: response.data
    })
    
  } catch (error) {
    console.error('Error fetching student:', error)
    
    if (error instanceof Error && error.message.includes('404')) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch student data' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const studentId = params.id
    
    if (!studentId) {
      return NextResponse.json(
        { error: 'Student ID is required' },
        { status: 400 }
      )
    }

    const body = await request.json()
    
    // Validate required fields if needed
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      )
    }

    console.log('Updating student:', studentId)
    console.log('Update data received:', body)

    // Filter out undefined and empty values, and transform data if needed
    const filteredData: any = {}
    
    // Fields to exclude from update (relational fields that shouldn't be updated directly)
    const excludeFields = ['schoolname', 'religion', 'caste', 'category', 'mother_tongue', 'blood_group', 'gender', 'class', 'section', 'any_disabilities']
    
    // Only include fields that have values and are not undefined, and exclude relational fields
    Object.keys(body).forEach(key => {
      if (body[key] !== undefined && body[key] !== null && body[key] !== '' && !excludeFields.includes(key)) {
        filteredData[key] = body[key]
      }
    })
    
    console.log('Filtered update data:', filteredData)

    // Update student data in Directus
    const response = await updateItem('Students', studentId, filteredData)
    
    console.log('Directus update response:', response)
    
    if (!response.data) {
      return NextResponse.json(
        { error: 'Failed to update student' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: response.data,
      message: 'Student updated successfully'
    })
    
  } catch (error) {
    console.error('Error updating student:', error)
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    
    if (error instanceof Error && error.message.includes('404')) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }
    
    if (error instanceof Error && error.message.includes('AUTH_EXPIRED')) {
      return NextResponse.json(
        { error: 'Authentication expired. Please log in again.' },
        { status: 401 }
      )
    }
    
    // Return more specific error message
    const errorMessage = error instanceof Error ? error.message : 'Failed to update student data'
    
    return NextResponse.json(
      { error: `Failed to update student data: ${errorMessage}` },
      { status: 500 }
    )
  }
}
