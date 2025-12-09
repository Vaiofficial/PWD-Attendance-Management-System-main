import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🔍 Debug: Checking data structure...')
    
    // Get a sample district
    const districtsResponse = await directusGet('items/Districts?limit=1')
    console.log('📊 Sample district:', districtsResponse.data?.[0])
    
    if (districtsResponse.data && districtsResponse.data.length > 0) {
      const district = districtsResponse.data[0]
      const districtId = district.district_id
      
      // Check schools with district_id
      try {
        const schoolsByDistrictId = await directusGet(`items/Schools?filter[district_id][_eq]=${districtId}&limit=5`)
        console.log('🏫 Schools by district_id:', schoolsByDistrictId.data?.length, schoolsByDistrictId.data)
      } catch (error) {
        console.log('❌ Schools by district_id failed:', error)
      }
      
      // Check schools with district field
      try {
        const schoolsByDistrict = await directusGet(`items/Schools?filter[district][_eq]=${districtId}&limit=5`)
        console.log('🏫 Schools by district:', schoolsByDistrict.data?.length, schoolsByDistrict.data)
      } catch (error) {
        console.log('❌ Schools by district failed:', error)
      }
      
      // Check all schools to see the structure
      try {
        const allSchools = await directusGet('items/Schools?limit=5&fields=district_id,district,school_id,school_name')
        console.log('🏫 All schools sample:', allSchools.data)
      } catch (error) {
        console.log('❌ All schools failed:', error)
      }
      
      // Check students structure
      try {
        const allStudents = await directusGet('items/Students?limit=5&fields=schoolname,first_name,last_name')
        console.log('👥 All students sample:', allStudents.data)
      } catch (error) {
        console.log('❌ All students failed:', error)
      }
      
      // Check devices structure
      try {
        const allDevices = await directusGet('items/Devices?limit=5&fields=School,device_name,serial_number')
        console.log('📱 All devices sample:', allDevices.data)
      } catch (error) {
        console.log('❌ All devices failed:', error)
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Debug data logged to console'
    })
    
  } catch (error) {
    console.error('💥 Debug error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Debug failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
