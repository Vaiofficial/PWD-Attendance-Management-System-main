import { NextRequest, NextResponse } from 'next/server'
import { directusGet, directusPatch } from '@/lib/directus/client'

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

// GET single staff member
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const staffId = params.id
    console.log('Fetching single staff member:', staffId)

    // Fetch single staff member from Directus
    const path = `items/Staff/${staffId}`
    const directusData = await directusGet<{ data: DirectusStaff }>(path)
    
    console.log('Directus single staff response:', directusData)
    console.log('School field from Directus:', {
      school: directusData.data?.school,
      school_type: typeof directusData.data?.school,
      school_id: directusData.data?.school_id
    })

    // Fetch school name separately if we have a school_id
    let schoolName = null
    const schoolId = directusData.data?.school_id || directusData.data?.school
    if (schoolId && typeof schoolId === 'number') {
      try {
        const schoolPath = `items/Schools/${schoolId}?fields=school_name`
        const schoolData = await directusGet<{ data: { school_name: string } }>(schoolPath)
        schoolName = schoolData.data?.school_name || null
        console.log('Fetched school name:', schoolName)
      } catch (schoolError) {
        console.error('Error fetching school name:', schoolError)
      }
    }

    // Transform the data to match our UI interface
    const staff = directusData.data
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
    const schoolIdValue = schoolId || staff.school_id || staff.school || null
    const schoolDisplay = schoolName
      ? `${schoolName}${schoolIdValue ? ` (School ID ${schoolIdValue})` : ''}`
      : (schoolIdValue !== null ? `School ID ${schoolIdValue}` : null)
    const fullAddress = [staff.address, staff.city, staff.pincode]
      .filter((segment) => typeof segment === 'string' && segment.trim().length > 0)
      .join(', ')

    const transformedStaff = {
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
      school_name: schoolName,
      school_display: schoolDisplay,
      facial_data: staff.facial_data,
      // Computed fields for UI
      name: fullName,
      display_name: aadhaarName || fullName,
      name_as_per_aadhaar: aadhaarName || staff.name_as_per_aadhaar,
      status: staff.is_active ? 'Active' : 'Inactive',
      full_address: fullAddress || null,
    }

    return NextResponse.json({
      success: true,
      data: transformedStaff
    })

  } catch (error) {
    console.error('Get staff API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch staff member',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// PATCH (update) staff member
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const staffId = params.id
    const updateData = await request.json()
    
    console.log('Updating staff member:', staffId)
    console.log('Update data received:', updateData)

    // Transform UI data back to Directus format
    const directusUpdateData: Partial<DirectusStaff> = {}
    
    // Map the fields from UI to Directus format
    if (updateData.aadhaar_number !== undefined) directusUpdateData.aadhaar_number = updateData.aadhaar_number
    if (updateData.role !== undefined) directusUpdateData.role = updateData.role
    if (updateData.is_active !== undefined) directusUpdateData.is_active = updateData.is_active
    if (updateData.school_id !== undefined) directusUpdateData.school_id = parseInt(updateData.school_id)
    if (updateData.qualification !== undefined) directusUpdateData.qualification = updateData.qualification
    if (updateData.email !== undefined) directusUpdateData.email = updateData.email
    if (updateData.phone_number !== undefined) directusUpdateData.phone_number = updateData.phone_number
    if (updateData.staff_type !== undefined) directusUpdateData.staff_type = parseInt(updateData.staff_type)
    if (updateData.department !== undefined) directusUpdateData.department = parseInt(updateData.department)
    if (updateData.first_name !== undefined) directusUpdateData.first_name = updateData.first_name
    if (updateData.last_name !== undefined) directusUpdateData.last_name = updateData.last_name
    if (updateData.address !== undefined) directusUpdateData.address = updateData.address
    if (updateData.city !== undefined) directusUpdateData.city = updateData.city
    if (updateData.pincode !== undefined) directusUpdateData.pincode = updateData.pincode
    if (updateData.category !== undefined) directusUpdateData.category = parseInt(updateData.category)
    if (updateData.blood_group !== undefined) directusUpdateData.blood_group = parseInt(updateData.blood_group)
    if (updateData.gender !== undefined) directusUpdateData.gender = parseInt(updateData.gender)
    if (updateData.mother_tongue !== undefined) directusUpdateData.mother_tongue = parseInt(updateData.mother_tongue)
    if (updateData.religion !== undefined) directusUpdateData.religion = parseInt(updateData.religion)
    if (updateData.date_of_birth !== undefined) directusUpdateData.date_of_birth = updateData.date_of_birth
    if (updateData.school !== undefined) directusUpdateData.school = parseInt(updateData.school)
    if (updateData.facial_data !== undefined) directusUpdateData.facial_data = updateData.facial_data
    
    // Handle status conversion
    if (updateData.status !== undefined) {
      directusUpdateData.is_active = updateData.status === 'Active'
    }

    console.log('Directus update data:', directusUpdateData)

    // Update the staff member in Directus
    const path = `items/Staff/${staffId}`
    const response = await directusPatch<{ data: DirectusStaff }>(path, directusUpdateData)
    
    console.log('Directus update response:', response)

    return NextResponse.json({
      success: true,
      message: 'Staff member updated successfully',
      data: response.data
    })

  } catch (error) {
    console.error('Update staff API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update staff member',
        message: error instanceof Error ? error.message : 'Unknown error',
        details: error
      },
      { status: 500 }
    )
  }
}
