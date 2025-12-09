import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🔍 Debugging district name issue...')
    
    // Test 1: Get a single device with minimal fields to see the raw structure
    console.log('📱 Test 1: Raw device structure...')
    try {
      const rawDevice = await directusGet('items/Devices?limit=1&fields=device_id,device_name,installation_location,School')
      console.log('Raw device data:', JSON.stringify(rawDevice, null, 2))
    } catch (error) {
      console.log('❌ Raw device failed:', error)
    }
    
    // Test 2: Get device with school relationship
    console.log('📱 Test 2: Device with school...')
    try {
      const deviceWithSchool = await directusGet('items/Devices?limit=1&fields=device_id,device_name,School.school_name,School.district_id')
      console.log('Device with school:', JSON.stringify(deviceWithSchool, null, 2))
    } catch (error) {
      console.log('❌ Device with school failed:', error)
    }
    
    // Test 3: Get device with district relationship
    console.log('📱 Test 3: Device with district...')
    try {
      const deviceWithDistrict = await directusGet('items/Devices?limit=1&fields=device_id,device_name,School.school_name,School.district.district_name')
      console.log('Device with district:', JSON.stringify(deviceWithDistrict, null, 2))
    } catch (error) {
      console.log('❌ Device with district failed:', error)
    }
    
    // Test 4: Check if district field exists directly on device
    console.log('📱 Test 4: Device with direct district field...')
    try {
      const deviceWithDirectDistrict = await directusGet('items/Devices?limit=1&fields=device_id,device_name,district,district_name')
      console.log('Device with direct district:', JSON.stringify(deviceWithDirectDistrict, null, 2))
    } catch (error) {
      console.log('❌ Device with direct district failed:', error)
    }
    
    // Test 5: Check our current API response
    console.log('📱 Test 5: Our current API response...')
    try {
      const ourApiResponse = await directusGet('items/Devices?limit=1&fields=*,School.school_name,School.district_id,School.district.district_name')
      console.log('Our API response:', JSON.stringify(ourApiResponse, null, 2))
      
      if (ourApiResponse.data && ourApiResponse.data.length > 0) {
        const device = ourApiResponse.data[0]
        console.log('Device analysis:')
        console.log('- device_name:', device.device_name)
        console.log('- installation_location:', device.installation_location)
        console.log('- School:', device.School)
        console.log('- School.school_name:', device.School?.school_name)
        console.log('- School.district:', device.School?.district)
        console.log('- School.district.district_name:', device.School?.district?.district_name)
      }
    } catch (error) {
      console.log('❌ Our API test failed:', error)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Debug completed - check console logs for detailed analysis'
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
