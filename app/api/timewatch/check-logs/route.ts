import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🔍 Checking recent CheckIn_CheckOut_Log entries...')
    
    const response = await directusGet<{ data: any[] }>('/items/Checkin_CheckOut_Log?limit=5')
    
    console.log('📊 Found records:', response.data?.length || 0)
    if (response.data?.length > 0) {
      console.log('📝 Latest record:', response.data[0])
    }

    return NextResponse.json({
      success: true,
      count: response.data?.length || 0,
      records: response.data || [],
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ Error checking logs:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}
