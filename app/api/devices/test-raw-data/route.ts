import { NextResponse } from 'next/server'

export async function GET() {
  try {
    console.log('🧪 Testing raw device data without authentication...')
    
    // Test the exact API call you provided
    const testUrl = `${process.env.DIRECTUS_URL || 'http://161.97.101.130:8055'}/items/Devices?fields=device_id,device_name,School.school_name,School.district.district_name&limit=3`
    console.log('📱 Testing URL:', testUrl)
    
    try {
      const response = await fetch(testUrl)
      const data = await response.json()
      
      console.log('✅ Raw API Response:', JSON.stringify(data, null, 2))
      
      if (data.data && data.data.length > 0) {
        data.data.forEach((device: any, index: number) => {
          console.log(`📱 Device ${index + 1} Analysis:`)
          console.log('- device_id:', device.device_id)
          console.log('- device_name:', device.device_name)
          console.log('- School:', device.School)
          console.log('- School.school_name:', device.School?.school_name)
          console.log('- School.district:', device.School?.district)
          console.log('- School.district.district_name:', device.School?.district?.district_name)
          console.log('---')
        })
      }
      
      return NextResponse.json({
        success: true,
        message: 'Raw data test completed - check console logs',
        data: data.data?.slice(0, 2) // Return first 2 devices for inspection
      })
      
    } catch (error) {
      console.log('❌ Direct API call failed:', error)
      return NextResponse.json({
        success: false,
        error: 'Direct API call failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      })
    }
    
  } catch (error) {
    console.error('💥 Test error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Test failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
