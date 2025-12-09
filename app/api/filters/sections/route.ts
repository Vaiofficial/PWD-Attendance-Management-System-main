import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'
import { enforceRoles } from '@/lib/auth/roles'

export async function GET() {
  try {
    console.log('🔍 Fetching sections filter data...')
    
    // Allow public access for Sections (same as directus items API)
    try {
      await enforceRoles({ anyOf: ['admin', 'editor', 'viewer', 'Administrator'] })
    } catch (authError) {
      // If auth fails, continue without auth for public lookup data
      console.log('⚠️ Auth failed, continuing with public access for Sections')
    }
    
    const sectionsData = await directusGet<{ data: Array<{ id: number; name: string }> }>('/items/Sections?fields=id,name&sort=name&limit=100')
    
    console.log('✅ Sections data fetched:', sectionsData.data?.length || 0)
    
    return NextResponse.json({
      success: true,
      data: sectionsData.data || []
    })
    
  } catch (error) {
    console.error('💥 Error fetching sections:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch sections data',
        data: []
      },
      { status: 500 }
    )
  }
}
