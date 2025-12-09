import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'
import { enforceRoles } from '@/lib/auth/roles'

export async function GET() {
  try {
    console.log('🔍 Fetching schools filter data...')
    
    // Allow public access for Schools (same as directus items API)
    try {
      await enforceRoles({ anyOf: ['admin', 'editor', 'viewer', 'Administrator'] })
      console.log('✅ Auth successful for Schools')
    } catch (authError) {
      // If auth fails, continue without auth for public lookup data
      console.log('⚠️ Auth failed for Schools:', authError)
      console.log('⚠️ Continuing with public access for Schools')
    }
    
    console.log('🔄 Calling directusGet for Schools...')
    const schoolsData = await directusGet<{ data: Array<{ id: number; school_name: string }> }>('/items/Schools?fields=id,school_name&sort=school_name&limit=2000')
    
    console.log('📊 Raw schools response:', schoolsData)
    console.log('✅ Schools data fetched:', schoolsData.data?.length || 0)
    
    if (schoolsData.data && schoolsData.data.length > 0) {
      console.log('📋 Sample schools:', schoolsData.data.slice(0, 3))
    }
    
    return NextResponse.json({
      success: true,
      data: schoolsData.data || []
    })
    
  } catch (error) {
    console.error('💥 Error fetching schools:', error)
    console.error('💥 Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    })
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch schools data',
        data: []
      },
      { status: 500 }
    )
  }
}
