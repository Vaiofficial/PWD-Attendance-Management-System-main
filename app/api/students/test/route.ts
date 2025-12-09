import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('Testing basic Directus connection...')
    
    // Test with the exact API format provided by user
    const response = await directusGet('items/Students?limit=5&offset=0&meta=*&fields=*,religion.name,caste.name,category.name,mother_tongue.name,blood_group.name,gender.name,class.name,section.name,schoolname.school_name,any_disabilities&sort=first_name,last_name')
    
    console.log('Basic test response:', response)
    
    return NextResponse.json({
      success: true,
      message: 'Basic connection working',
      data: response.data || [],
      count: (response.data || []).length
    })
    
  } catch (error) {
    console.error('Test API error:', error)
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
