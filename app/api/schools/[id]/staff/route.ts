import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

// GET staff for a specific school
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schoolId = params.id
    console.log('=== FETCHING STAFF ===')
    console.log('School ID:', schoolId)

    // Fetch staff from Directus
    // Using JSON format filter for 'school' field
    const filter = JSON.stringify({
      school: {
        _eq: parseInt(schoolId)
      }
    })
    const path = `items/Staff?filter=${encodeURIComponent(filter)}&limit=-1`
    
    console.log('Request path:', path)
    console.log('Filter:', filter)
    
    const response = await directusGet<{ data: any[] }>(path)
    
    console.log('Response status:', response ? 'Success' : 'Failed')
    console.log('Staff fetched:', response.data?.length || 0)
    if (response.data && response.data.length > 0) {
      console.log('First staff member:', response.data[0])
    }

    // Transform staff data to match UI expectations
    const transformedStaff = (response.data || []).map((staff: any) => {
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
      const schoolId = staff.school_id ?? staff.school ?? null
      const fullAddress = [staff.address, staff.city, staff.pincode]
        .filter((segment) => typeof segment === 'string' && segment.trim().length > 0)
        .join(', ')

      return {
        ...staff,
        id: staff.staff_id,
        staff_id: staff.staff_id,
        employee_id: staff.staff_id, // Use staff_id as employee_id
        name: fullName,
        display_name: aadhaarName || fullName,
        name_as_per_aadhaar: aadhaarName || staff.name_as_per_aadhaar,
        first_name: firstName,
        last_name: lastName,
        role: staff.role,
        designation: staff.role, // Use role as designation
        position: staff.role, // Use role as position
        is_active: staff.is_active,
        status: staff.is_active ? 'Active' : 'Inactive',
        school_id: schoolId,
        school: staff.school ?? schoolId,
        email: staff.email,
        staff_email: staff.email,
        contact: staff.mobile_number || staff.phone_number,
        phone: staff.mobile_number || staff.phone_number,
        mobile: staff.mobile_number,
        mobile_number: staff.mobile_number,
        phone_number: staff.phone_number,
        department: staff.department,
        staff_type: staff.staff_type,
        address: staff.address,
        city: staff.city,
        pincode: staff.pincode,
        created_at: staff.created_at,
        updated_at: staff.updated_at,
        aadhaar_number: staff.aadhaar_number,
        date_of_birth: staff.date_of_birth,
        gender: staff.gender,
        blood_group: staff.blood_group,
        religion: staff.religion,
        mother_tongue: staff.mother_tongue,
        social_category: staff.social_category,
        has_disability: staff.has_disability,
        disability_type: staff.disability_type,
        facial_data: staff.facial_data,
        teaching_staff: staff.teaching_staff,
        non_teaching_staff: staff.non_teaching_staff,
        vocational_staff: staff.vocational_staff,
        full_address: fullAddress || null
      }
    })

    return NextResponse.json({
      success: true,
      data: transformedStaff,
      count: transformedStaff.length
    })

  } catch (error) {
    console.error('Get staff API error:', error)
    
    // Check if it's an authentication error
    if (error instanceof Error && error.message.includes('AUTH_EXPIRED')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Authentication expired',
          message: 'Please log in again',
          data: []
        },
        { status: 401 }
      )
    }
    
    // Check environment variables
    const envCheck = {
      DIRECTUS_URL: process.env.DIRECTUS_URL ? 'Set' : 'Missing',
      DIRECTUS_STATIC_TOKEN: process.env.DIRECTUS_STATIC_TOKEN ? 'Set' : 'Missing'
    }
    console.error('Environment check:', envCheck)
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch staff',
        message: error instanceof Error ? error.message : 'Unknown error',
        data: [],
        debug: {
          schoolId,
          envCheck
        }
      },
      { status: 500 }
    )
  }
}

