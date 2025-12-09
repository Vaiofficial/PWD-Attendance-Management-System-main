import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET(request: NextRequest) {
  try {
    console.log('🏫 Fetching school types from Directus...')
    
    // Fetch school types from Directus
    const schoolTypesResponse = await directusGet<{ data: any[] }>('/items/School_Types?fields=id,name')
    const schoolTypes = schoolTypesResponse.data || []
    
    console.log('🏫 Fetched school types:', schoolTypes.length)
    
    // Transform data for frontend
    const filterOptions = schoolTypes.map(type => ({
      id: type.id,
      name: type.name
    }))
    
    return NextResponse.json({
      success: true,
      data: filterOptions,
      count: filterOptions.length
    })
    
  } catch (error) {
    console.error('❌ Error fetching school types:', error)
    
    // Fallback data based on the screenshot
    const fallbackSchoolTypes = [
      { id: 2, name: 'Blind' },
      { id: 3, name: 'Locomotary Disabled' },
      { id: 4, name: 'Mentally Impaired' },
      { id: 5, name: 'Aided Blind' },
      { id: 6, name: 'Hearing Impaired' },
      { id: 7, name: 'Aided Locomotary' },
      { id: 8, name: 'Aided Intellectual' }
    ]
    
    return NextResponse.json({
      success: true,
      data: fallbackSchoolTypes,
      count: fallbackSchoolTypes.length,
      fallback: true
    })
  }
}
