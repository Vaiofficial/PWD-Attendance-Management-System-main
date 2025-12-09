import { NextRequest, NextResponse } from 'next/server'
import { directusGet, directusPatch } from '@/lib/directus/client'

interface DirectusSchool {
  school_id: number
  principal_id: number | null
  school_name: string
  latitude: string
  longitude: string
  created_at: string
  updated_at: string
  district_id: number
  capacity: number | null
  principal_name: string
  establishment_year: number
  principal_contact_number: string
  taluka: string
  pincode: string
  school_contact_number: string
  school_email: string
  district: number | null
  board_affiliation: number
  village_city: number
  school_type: any
  address: string | null
  status: boolean
  school_code: string | null
  principal_email: string | null
  school_website: string | null
  Devices: any[]
  
  // Nested relationships
  school_certification: any
  school_category: any
  school_digital_initiative: any
  school_physical_facilities: any
  school_profile: any
  school_receipts_expenditure: any
  school_saftey_parameter: any
  school_vocational_education: any
  school_recognition: any
}

// GET single school with all nested data
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schoolId = params.id
    console.log('Fetching comprehensive school data:', schoolId)

    // Fetch single school with all nested relationships from Directus
    const fields = [
      '*',
      'school_certification.*',
      'school_category.*',
      'school_digital_initiative.*',
      'school_physical_facilities.*',
      'school_profile.*',
      'school_receipts_expenditure.*',
      'school_saftey_parameter.*',
      'school_vocational_education.*',
      'school_type.*',
      'school_recognition.*',
      'Devices.*'
    ].join(',')
    
    const path = `items/Schools/${schoolId}?fields=${fields}`
    const directusData = await directusGet<{ data: DirectusSchool }>(path)
    
    console.log('Directus comprehensive school response:', directusData)

    // Return the full data structure
    const school = directusData.data
    const transformedSchool = {
      // Basic school information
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
      principal_email: school.principal_email,
      phone: school.school_contact_number,
      school_contact_number: school.school_contact_number,
      principal_contact_number: school.principal_contact_number,
      email: school.school_email,
      school_email: school.school_email,
      school_website: school.school_website,
      students: school.capacity || 0,
      capacity: school.capacity,
      staff: 0,
      status: school.status === true ? 'Active' : 'Inactive',
      lastSync: new Date(school.updated_at || school.created_at).toLocaleString(),
      deviceStatus: school.status === true ? 'Online' : 'Offline',
      attendanceRate: Math.floor(Math.random() * 20) + 80,
      establishment_year: school.establishment_year,
      taluka: school.taluka,
      pincode: school.pincode,
      latitude: school.latitude,
      longitude: school.longitude,
      board_affiliation: school.board_affiliation,
      village_city: school.village_city,
      school_type: school.school_type,
      created_at: school.created_at,
      updated_at: school.updated_at,
      devices: school.Devices || [],
      
      // Nested comprehensive data
      school_certification: school.school_certification,
      school_category: school.school_category,
      school_digital_initiative: school.school_digital_initiative,
      school_physical_facilities: school.school_physical_facilities,
      school_profile: school.school_profile,
      school_receipts_expenditure: school.school_receipts_expenditure,
      school_saftey_parameter: school.school_saftey_parameter,
      school_vocational_education: school.school_vocational_education,
      school_recognition: school.school_recognition,
    }

    return NextResponse.json({
      success: true,
      data: transformedSchool
    })

  } catch (error) {
    console.error('Get school API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch school',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// PATCH (update) school
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schoolId = params.id
    const updateData = await request.json()
    
    console.log('=== UPDATE SCHOOL REQUEST ===')
    console.log('School ID:', schoolId)
    console.log('Update data received:', JSON.stringify(updateData, null, 2))
    console.log('Sections to update:', Object.keys(updateData))

    // Transform UI data back to Directus format
    const directusUpdateData: Partial<DirectusSchool> = {}
    
    // Map the fields from UI to Directus format
    if (updateData.school_name !== undefined) directusUpdateData.school_name = updateData.school_name
    if (updateData.school_code !== undefined) directusUpdateData.school_code = updateData.school_code
    if (updateData.establishment_year !== undefined) directusUpdateData.establishment_year = parseInt(updateData.establishment_year)
    if (updateData.capacity !== undefined) directusUpdateData.capacity = updateData.capacity ? parseInt(updateData.capacity) : null
    if (updateData.address !== undefined) directusUpdateData.address = updateData.address
    if (updateData.taluka !== undefined) directusUpdateData.taluka = updateData.taluka
    if (updateData.pincode !== undefined) directusUpdateData.pincode = updateData.pincode
    if (updateData.latitude !== undefined) directusUpdateData.latitude = updateData.latitude
    if (updateData.longitude !== undefined) directusUpdateData.longitude = updateData.longitude
    if (updateData.school_contact_number !== undefined) directusUpdateData.school_contact_number = updateData.school_contact_number
    if (updateData.school_email !== undefined) directusUpdateData.school_email = updateData.school_email
    if (updateData.principal_name !== undefined) directusUpdateData.principal_name = updateData.principal_name
    if (updateData.principal_contact_number !== undefined) directusUpdateData.principal_contact_number = updateData.principal_contact_number
    if (updateData.board_affiliation !== undefined) directusUpdateData.board_affiliation = parseInt(updateData.board_affiliation)
    if (updateData.school_type !== undefined) directusUpdateData.school_type = updateData.school_type ? parseInt(updateData.school_type) : null
    
    // Handle status conversion
    if (updateData.status !== undefined) {
      directusUpdateData.status = updateData.status === 'Active' ? true : false
    }

    console.log('Directus update data:', directusUpdateData)

    // Update the main school record if there are any main school fields
    if (Object.keys(directusUpdateData).length > 0) {
      const path = `items/Schools/${schoolId}`
      await directusPatch<{ data: DirectusSchool }>(path, directusUpdateData)
    }

    // Handle nested collection updates
    const nestedCollections = [
      { key: 'school_profile', collection: 'setup-school-profile' },
      { key: 'school_saftey_parameter', collection: 'setup-school-saftey-parameter' },
      { key: 'school_physical_facilities', collection: 'school_physical_facilities' },
      { key: 'school_digital_initiative', collection: 'school_digital_initiative' },
      { key: 'school_receipts_expenditure', collection: 'school_receipts_expenditure' },
      { key: 'school_vocational_education', collection: 'school_vocational_education' },
      { key: 'school_certification', collection: 'school_certification' },
      { key: 'school_recognition', collection: 'school_recognition' }
    ]

    // First, fetch the current school data to get the IDs of nested records
    // Request all fields from nested collections to avoid permissions issues with 'id' field
    const fields = [
      '*',
      'school_certification.*',
      'school_profile.*',
      'school_digital_initiative.*',
      'school_physical_facilities.*',
      'school_receipts_expenditure.*',
      'school_saftey_parameter.*',
      'school_vocational_education.*',
      'school_recognition.*',
      'Devices.*'
    ].join(',')
    
    const fetchPath = `items/Schools/${schoolId}?fields=${fields}`
    const currentSchoolData = await directusGet<{ data: DirectusSchool }>(fetchPath)
    const currentSchool = currentSchoolData.data
    
    console.log('Current school data fetched:', {
      school_id: currentSchool.school_id,
      nestedCollections: {
        school_profile: currentSchool.school_profile ? { 
          hasId: 'id' in currentSchool.school_profile,
          id: currentSchool.school_profile?.id,
          keys: Object.keys(currentSchool.school_profile).slice(0, 5)
        } : null,
        school_saftey_parameter: currentSchool.school_saftey_parameter ? {
          hasId: 'id' in currentSchool.school_saftey_parameter,
          id: currentSchool.school_saftey_parameter?.id
        } : null,
        school_physical_facilities: currentSchool.school_physical_facilities ? {
          hasId: 'id' in currentSchool.school_physical_facilities,
          id: currentSchool.school_physical_facilities?.id
        } : null
      }
    })

    // Update each nested collection
    const updateResults = []
    for (const { key, collection } of nestedCollections) {
      if (updateData[key]) {
        const nestedData = updateData[key]
        const nestedRelation = (currentSchool as any)[key]
        
        // Handle different relationship types:
        // 1. Nested object with id: { id: 1, field1: 'value', ... }
        // 2. Direct ID reference: 1
        // 3. Object without id (permissions issue)
        let nestedRecordId: number | null = null
        
        if (typeof nestedRelation === 'number') {
          // Direct ID reference
          nestedRecordId = nestedRelation
          console.log(`${key} is a direct ID reference: ${nestedRecordId}`)
        } else if (nestedRelation && typeof nestedRelation === 'object') {
          if ('id' in nestedRelation) {
            // Nested object with id
            nestedRecordId = nestedRelation.id
            console.log(`${key} is a nested object with ID: ${nestedRecordId}`)
          } else {
            // Object without id - try to find it by querying the collection
            console.log(`${key} is an object without ID, attempting to find ID by querying ${collection}`)
            try {
              // Query the collection to find the record linked to this school
              const queryPath = `items/${collection}?filter[school][_eq]=${schoolId}&fields=id&limit=1`
              const queryResult = await directusGet<{ data: any[] }>(queryPath)
              if (queryResult.data && queryResult.data.length > 0) {
                nestedRecordId = queryResult.data[0].id
                console.log(`Found ${key} record ID via query: ${nestedRecordId}`)
              }
            } catch (queryError) {
              console.error(`Failed to query ${collection} for ID:`, queryError)
            }
          }
        }
        
        if (nestedRecordId) {
          try {
            console.log(`Updating ${collection} with ID ${nestedRecordId}`)
            console.log(`Update data for ${key}:`, Object.keys(nestedData))
            const nestedPath = `items/${collection}/${nestedRecordId}`
            const result = await directusPatch(nestedPath, nestedData)
            updateResults.push({ collection, success: true, id: nestedRecordId })
            console.log(`Successfully updated ${collection}`)
          } catch (error) {
            console.error(`❌ Error updating ${collection} (ID: ${nestedRecordId}):`, error)
            
            // Extract detailed error information
            let errorMessage = 'Unknown error'
            let errorDetails = null
            
            if (error instanceof Error) {
              errorMessage = error.message
              errorDetails = {
                name: error.name,
                message: error.message,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
              }
            } else if (typeof error === 'object' && error !== null) {
              errorDetails = error
              errorMessage = JSON.stringify(error)
            }
            
            console.error(`Error details for ${collection}:`, errorDetails)
            
            updateResults.push({ 
              collection, 
              success: false, 
              id: nestedRecordId,
              error: errorMessage,
              errorDetails: errorDetails
            })
          }
        } else {
          console.log(`No existing ${collection} record ID found for school ${schoolId}`)
          updateResults.push({ 
            collection, 
            success: false, 
            reason: 'No record ID found',
            relationshipType: typeof nestedRelation,
            hasRelation: !!nestedRelation
          })
        }
      }
    }
    
    console.log('=== UPDATE SUMMARY ===')
    console.log(`Total updates attempted: ${updateResults.length}`)
    console.log(`Successful: ${updateResults.filter(r => r.success).length}`)
    console.log(`Failed: ${updateResults.filter(r => !r.success && r.error).length}`)
    console.log(`Skipped: ${updateResults.filter(r => !r.success && !r.error).length}`)
    console.log('Detailed results:', updateResults)

    // Fetch the updated school data to return
    const updatedFields = [
      '*',
      'school_certification.*',
      'school_category.*',
      'school_digital_initiative.*',
      'school_physical_facilities.*',
      'school_profile.*',
      'school_receipts_expenditure.*',
      'school_saftey_parameter.*',
      'school_vocational_education.*',
      'school_type.*',
      'school_recognition.*',
      'Devices.*'
    ].join(',')
    
    const updatedPath = `items/Schools/${schoolId}?fields=${updatedFields}`
    const updatedSchoolData = await directusGet<{ data: DirectusSchool }>(updatedPath)

    return NextResponse.json({
      success: true,
      message: 'School updated successfully',
      data: updatedSchoolData.data,
      updateResults: updateResults
    })

  } catch (error) {
    console.error('Update school API error:', error)
    
    // Extract detailed error information
    let errorMessage = 'Failed to update school'
    let statusCode = 500
    
    if (error instanceof Error) {
      errorMessage = error.message
      
      // Check if it's a permissions error
      if (error.message.includes('permission') || error.message.includes('FORBIDDEN')) {
        statusCode = 403
        errorMessage = 'Permission denied. Please check Directus permissions for the collections being updated.'
      }
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update school',
        message: errorMessage,
        details: error instanceof Error ? {
          message: error.message,
          stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        } : error
      },
      { status: statusCode }
    )
  }
}
