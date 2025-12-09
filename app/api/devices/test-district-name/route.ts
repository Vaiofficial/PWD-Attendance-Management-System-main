import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🧪 Testing district name functionality...')
    
    // Test 1: Get devices with school relationship and district name
    console.log('📱 Test 1: Fetching devices with school and district info...')
    try {
      const devicesWithDistrict = await directusGet('items/Devices?limit=5&fields=*,School.school_name,School.district_id,School.district.district_name')
      console.log('✅ Devices with district data:', devicesWithDistrict.data?.length, 'devices found')
      
      if (devicesWithDistrict.data && devicesWithDistrict.data.length > 0) {
        devicesWithDistrict.data.forEach((device: any, index: number) => {
          console.log(`📱 Device ${index + 1}:`, {
            device_name: device.device_name,
            school_name: device.School?.school_name,
            district_id: device.School?.district_id,
            district_name: device.School?.district?.district_name
          })
        })
      }
    } catch (error) {
      console.log('❌ Devices with district failed:', error)
    }
    
    // Test 2: Get schools in Pune (district ID 3) to verify the relationship
    console.log('🏫 Test 2: Fetching schools in Pune (district ID 3)...')
    try {
      const schoolsInPune = await directusGet('items/Schools?filter[district_id][_eq]=3&fields=school_id,school_name,district_id,district_name')
      console.log('✅ Schools in Pune:', schoolsInPune.data?.length, 'schools found')
      
      if (schoolsInPune.data && schoolsInPune.data.length > 0) {
        schoolsInPune.data.forEach((school: any, index: number) => {
          console.log(`🏫 School ${index + 1}:`, {
            school_id: school.school_id,
            school_name: school.school_name,
            district_id: school.district_id,
            district_name: school.district_name
          })
        })
      }
    } catch (error) {
      console.log('❌ Schools in Pune failed:', error)
    }
    
    // Test 3: Get devices in schools from Pune district
    console.log('📱 Test 3: Fetching devices in Pune schools...')
    try {
      // First get schools in Pune
      const schoolsInPune = await directusGet('items/Schools?filter[district_id][_eq]=3&fields=school_id&limit=10')
      
      if (schoolsInPune.data && schoolsInPune.data.length > 0) {
        const schoolIds = schoolsInPune.data.map((school: any) => school.school_id)
        console.log('🏫 School IDs in Pune:', schoolIds)
        
        // Get devices in these schools
        const devicesInPuneSchools = await directusGet(`items/Devices?filter[School][_in]=${schoolIds.join(',')}&fields=*,School.school_name,School.district_id,School.district.district_name&limit=5`)
        console.log('✅ Devices in Pune schools:', devicesInPuneSchools.data?.length, 'devices found')
        
        if (devicesInPuneSchools.data && devicesInPuneSchools.data.length > 0) {
          devicesInPuneSchools.data.forEach((device: any, index: number) => {
            console.log(`📱 Device ${index + 1} in Pune:`, {
              device_name: device.device_name,
              school_name: device.School?.school_name,
              district_id: device.School?.district_id,
              district_name: device.School?.district?.district_name
            })
          })
        }
      }
    } catch (error) {
      console.log('❌ Devices in Pune schools failed:', error)
    }
    
    // Test 4: Test our API endpoint with district filtering
    console.log('📱 Test 4: Testing our API endpoint with district filter...')
    try {
      const ourApiResponse = await fetch('http://localhost:3000/api/devices/with-school?district=3&limit=3')
      const ourApiData = await ourApiResponse.json()
      console.log('✅ Our API with district filter:', {
        success: ourApiData.success,
        count: ourApiData.data?.length,
        devices: ourApiData.data?.map((device: any) => ({
          device_name: device.name,
          school_name: device.school?.name,
          district: device.district
        }))
      })
    } catch (error) {
      console.log('❌ Our API test failed:', error)
    }
    
    return NextResponse.json({
      success: true,
      message: 'District name functionality test completed - check console logs',
      tests: [
        'Devices with school and district info',
        'Schools in Pune (district ID 3)',
        'Devices in Pune schools',
        'Our API endpoint with district filter'
      ]
    })
    
  } catch (error) {
    console.error('💥 District name test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'District name test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
