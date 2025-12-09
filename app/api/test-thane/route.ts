import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🧪 Testing Thane district specifically...')
    
    // First, let's see what districts we have
    const allDistricts = await directusGet('items/Districts?limit=10&fields=district_id,district_name')
    console.log('📊 All districts:', allDistricts.data)
    
    // Find Thane district
    const thaneDistrict = allDistricts.data?.find((d: any) => 
      d.district_name?.toLowerCase().includes('thane')
    )
    
    if (!thaneDistrict) {
      return NextResponse.json({
        success: false,
        message: 'Thane district not found',
        availableDistricts: allDistricts.data?.map((d: any) => d.district_name)
      })
    }
    
    console.log('🏛️ Found Thane district:', thaneDistrict)
    
    // Test schools for Thane
    let schoolsCount = 0
    try {
      const schoolsByDistrictId = await directusGet(`items/Schools?filter[district_id][_eq]=${thaneDistrict.district_id}&meta=*`)
      schoolsCount = schoolsByDistrictId.meta?.total_count || 0
      console.log(`🏫 Schools by district_id for Thane: ${schoolsCount}`)
    } catch (error) {
      console.log('❌ Schools by district_id failed:', error)
      
      try {
        const schoolsByDistrict = await directusGet(`items/Schools?filter[district][_eq]=${thaneDistrict.district_id}&meta=*`)
        schoolsCount = schoolsByDistrict.meta?.total_count || 0
        console.log(`🏫 Schools by district field for Thane: ${schoolsCount}`)
      } catch (error2) {
        console.log('❌ Schools by district field also failed:', error2)
      }
    }
    
    // Test students for Thane (through schools)
    let studentsCount = 0
    try {
      // Get schools in Thane
      let schoolsInThane = null
      try {
        schoolsInThane = await directusGet(`items/Schools?fields=school_id&filter[district_id][_eq]=${thaneDistrict.district_id}&limit=1000`)
      } catch (error) {
        schoolsInThane = await directusGet(`items/Schools?fields=school_id&filter[district][_eq]=${thaneDistrict.district_id}&limit=1000`)
      }
      
      if (schoolsInThane.data && schoolsInThane.data.length > 0) {
        const schoolIds = schoolsInThane.data.map((school: any) => school.school_id)
        console.log(`🏫 Schools in Thane:`, schoolIds)
        
        const studentsResponse = await directusGet(`items/Students?filter[schoolname][_in]=${schoolIds.join(',')}&meta=*`)
        studentsCount = studentsResponse.meta?.total_count || 0
        console.log(`👥 Students in Thane: ${studentsCount}`)
      }
    } catch (error) {
      console.log('❌ Students count failed:', error)
    }
    
    // Test devices for Thane (through schools)
    let devicesCount = 0
    try {
      // Get schools in Thane (reuse from above)
      let schoolsInThane = null
      try {
        schoolsInThane = await directusGet(`items/Schools?fields=school_id&filter[district_id][_eq]=${thaneDistrict.district_id}&limit=1000`)
      } catch (error) {
        schoolsInThane = await directusGet(`items/Schools?fields=school_id&filter[district][_eq]=${thaneDistrict.district_id}&limit=1000`)
      }
      
      if (schoolsInThane.data && schoolsInThane.data.length > 0) {
        const schoolIds = schoolsInThane.data.map((school: any) => school.school_id)
        
        const devicesResponse = await directusGet(`items/Devices?filter[School][_in]=${schoolIds.join(',')}&meta=*`)
        devicesCount = devicesResponse.meta?.total_count || 0
        console.log(`📱 Devices in Thane: ${devicesCount}`)
      }
    } catch (error) {
      console.log('❌ Devices count failed:', error)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Thane district test completed - check console logs',
      thane: {
        district_id: thaneDistrict.district_id,
        district_name: thaneDistrict.district_name,
        schools_count: schoolsCount,
        students_count: studentsCount,
        devices_count: devicesCount
      }
    })
    
  } catch (error) {
    console.error('💥 Thane test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Thane test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
