import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🧪 Testing Staff collection access...')
    
    // Test 1: Check if we can access Directus at all
    console.log('🔍 Test 1: Testing basic Directus connection...')
    
    // Test 2: Try to access Staff collection with minimal query
    console.log('🔍 Test 2: Testing Staff collection access...')
    const testPath = 'items/Staff?limit=1'
    console.log('🔗 Test path:', testPath)
    
    const testData = await directusGet(testPath)
    console.log('✅ Staff collection test successful:', testData)
    
    return NextResponse.json({
      success: true,
      message: 'Staff collection is accessible',
      data: testData,
      environment: {
        DIRECTUS_URL: process.env.DIRECTUS_URL ? 'Set' : 'Missing',
        DIRECTUS_TOKEN: process.env.DIRECTUS_STATIC_TOKEN ? 'Set' : 'Missing',
        NODE_ENV: process.env.NODE_ENV
      }
    })
    
  } catch (error) {
    console.error('💥 Staff collection test failed:', error)
    
    // Try to test Schools collection for comparison
    try {
      console.log('🔍 Testing Schools collection for comparison...')
      const schoolsTest = await directusGet('items/Schools?limit=1')
      console.log('✅ Schools collection works:', schoolsTest)
      
      return NextResponse.json({
        success: false,
        error: 'Staff collection failed but Schools works',
        message: error instanceof Error ? error.message : 'Unknown error',
        schoolsTest: 'Schools collection is accessible',
        environment: {
          DIRECTUS_URL: process.env.DIRECTUS_URL ? 'Set' : 'Missing',
          DIRECTUS_TOKEN: process.env.DIRECTUS_STATIC_TOKEN ? 'Set' : 'Missing',
          NODE_ENV: process.env.NODE_ENV
        }
      }, { status: 500 })
      
    } catch (schoolsError) {
      console.error('💥 Both Staff and Schools failed:', schoolsError)
      
      return NextResponse.json({
        success: false,
        error: 'Both Staff and Schools collections failed',
        staffError: error instanceof Error ? error.message : 'Unknown error',
        schoolsError: schoolsError instanceof Error ? schoolsError.message : 'Unknown error',
        environment: {
          DIRECTUS_URL: process.env.DIRECTUS_URL ? 'Set' : 'Missing',
          DIRECTUS_TOKEN: process.env.DIRECTUS_STATIC_TOKEN ? 'Set' : 'Missing',
          NODE_ENV: process.env.NODE_ENV
        }
      }, { status: 500 })
    }
  }
}
