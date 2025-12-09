import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // This is a simple test to check what data structure we're working with
    console.log('🧪 Testing data structure...')
    
    // Test the districts API directly
    const districtsResponse = await fetch('http://localhost:3000/api/districts?limit=2')
    const districtsData = await districtsResponse.json()
    
    console.log('📊 Districts API Response:', {
      success: districtsData.success,
      count: districtsData.data?.length,
      sample: districtsData.data?.[0]
    })
    
    return NextResponse.json({
      success: true,
      message: 'Test completed - check console logs',
      districts: {
        count: districtsData.data?.length,
        sample: districtsData.data?.[0]
      }
    })
    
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
