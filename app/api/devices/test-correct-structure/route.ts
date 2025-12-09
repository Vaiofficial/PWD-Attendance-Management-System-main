import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🧪 Testing correct API structure with School.district.district_name...')
    
    // Test the exact API call you provided
    console.log('📱 Testing: items/Devices?fields=device_id,device_name,School.school_name,School.district.district_name')
    
    try {
      const response = await directusGet('items/Devices?fields=device_id,device_name,School.school_name,School.district.district_name&limit=3')
      console.log('✅ API Response:', JSON.stringify(response, null, 2))
      
      if (response.data && response.data.length > 0) {
        response.data.forEach((device: any, index: number) => {
          console.log(`📱 Device ${index + 1}:`, {
            device_id: device.device_id,
            device_name: device.device_name,
            school_name: device.School?.school_name,
            district_name: device.School?.district?.district_name
          })
        })
      }
    } catch (error) {
      console.log('❌ API call failed:', error)
    }
    
    // Test our API endpoint
    console.log('📱 Testing our API endpoint...')
    try {
      const ourApiResponse = await fetch('http://localhost:3000/api/devices/with-school?limit=3')
      const ourApiData = await ourApiResponse.json()
      console.log('✅ Our API Response:', {
        success: ourApiData.success,
        count: ourApiData.data?.length,
        devices: ourApiData.data?.map((device: any) => ({
          device_id: device.device_id,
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
      message: 'Correct structure test completed - check console logs',
      expectedStructure: {
        device_id: "number",
        device_name: "string", 
        School: {
          school_name: "string",
          district: {
            district_name: "string"
          }
        }
      }
    })
    
  } catch (error) {
    console.error('💥 Structure test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Structure test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
