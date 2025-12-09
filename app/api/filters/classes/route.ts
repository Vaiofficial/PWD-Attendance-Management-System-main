import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'
import { enforceRoles } from '@/lib/auth/roles'

export async function GET() {
  try {
    console.log('🔍 Fetching classes filter data...')
    
    // Allow public access for Classes (same as directus items API)
    try {
      await enforceRoles({ anyOf: ['admin', 'editor', 'viewer', 'Administrator'] })
    } catch (authError) {
      // If auth fails, continue without auth for public lookup data
      console.log('⚠️ Auth failed, continuing with public access for Classes')
    }
    
    const classesData = await directusGet<{ data: Array<{ id: number; name: string }> }>('/items/Classes?fields=id,name&sort=name&limit=100')
    
    console.log('✅ Classes data fetched:', classesData.data?.length || 0)
    
    return NextResponse.json({
      success: true,
      data: classesData.data || []
    })
    
  } catch (error) {
    console.error('💥 Error fetching classes:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch classes data',
        data: []
      },
      { status: 500 }
    )
  }
}
