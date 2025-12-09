import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🧪 Testing device-wise functionality...')
    
    // Test 1: Get a sample device with school relationship
    console.log('📱 Test 1: Fetching device with school relationship...')
    try {
      const deviceWithSchool = await directusGet('items/Devices?limit=1&fields=*,School.school_name,School.district_id,School.district')
      console.log('✅ Device with school data:', deviceWithSchool.data?.[0])
    } catch (error) {
      console.log('❌ Device with school failed:', error)
    }
    
    // Test 2: Get all devices with school information
    console.log('📱 Test 2: Fetching all devices with school info...')
    try {
      const allDevicesWithSchool = await directusGet('items/Devices?limit=5&fields=*,School.school_name,School.district_id,School.district')
      console.log('✅ All devices with school data:', allDevicesWithSchool.data?.length, 'devices found')
      if (allDevicesWithSchool.data && allDevicesWithSchool.data.length > 0) {
        console.log('📊 Sample device:', {
          device_name: allDevicesWithSchool.data[0].device_name,
          school_name: allDevicesWithSchool.data[0].School?.school_name,
          district: allDevicesWithSchool.data[0].School?.district
        })
      }
    } catch (error) {
      console.log('❌ All devices with school failed:', error)
    }
    
    // Test 3: Get devices filtered by district through school relationship
    console.log('📱 Test 3: Fetching devices by district through school...')
    try {
      const devicesByDistrict = await directusGet('items/Devices?limit=5&fields=*,School.school_name,School.district_id,School.district&filter[School.district_id][_eq]=1')
      console.log('✅ Devices in district 1:', devicesByDistrict.data?.length, 'devices found')
    } catch (error) {
      console.log('❌ Devices by district failed:', error)
    }
    
    // Test 4: Get devices filtered by school
    console.log('📱 Test 4: Fetching devices by school...')
    try {
      const devicesBySchool = await directusGet('items/Devices?limit=5&fields=*,School.school_name,School.district_id,School.district&filter[School][_eq]=1')
      console.log('✅ Devices in school 1:', devicesBySchool.data?.length, 'devices found')
    } catch (error) {
      console.log('❌ Devices by school failed:', error)
    }
    
    // Test 5: Test our API endpoint
    console.log('📱 Test 5: Testing our API endpoint...')
    try {
      const ourApiResponse = await fetch('http://localhost:3000/api/devices/with-school?limit=3')
      const ourApiData = await ourApiResponse.json()
      console.log('✅ Our API response:', {
        success: ourApiData.success,
        count: ourApiData.data?.length,
        sample: ourApiData.data?.[0] ? {
          device_name: ourApiData.data[0].name,
          school_name: ourApiData.data[0].school?.name,
          district: ourApiData.data[0].district
        } : null
      })
    } catch (error) {
      console.log('❌ Our API test failed:', error)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Device-wise functionality test completed - check console logs',
      tests: [
        'Device with school relationship',
        'All devices with school info',
        'Devices by district through school',
        'Devices by school',
        'Our API endpoint test'
      ]
    })
    
  } catch (error) {
    console.error('💥 Device-wise test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Device-wise test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
