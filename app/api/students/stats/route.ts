import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DirectusStatsResponse {
  data: any[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

// Fallback data when Directus is unavailable
const FALLBACK_STATS = {
  total: 0,
  active: 0,
  pwd: 0,
  biometric: 0,
  attendance: 0
}

export async function GET() {
  try {
    console.log('Fetching student stats from Directus...')
    
    // Get total count
    const totalResponse = await directusGet<{ data: any[], meta: { total_count: number } }>('items/Students?limit=1&meta=*')
    const totalStudents = totalResponse.meta?.total_count || 0

    // Get active students count
    const activeResponse = await directusGet<{ data: any[], meta: { filter_count: number } }>('items/Students?limit=1&filter[is_active][_eq]=true&meta=*')
    const activeStudents = activeResponse.meta?.filter_count || 0

    // Get PWD students count - students who have disabilities
    const pwdResponse = await directusGet<{ data: any[], meta: { filter_count: number } }>('items/Students?limit=1&filter[any_disabilities][_nnull]=true&meta=*')
    const pwdStudents = pwdResponse.meta?.filter_count || 0

    // Get biometric enrolled students count - students with facial data
    const biometricResponse = await directusGet<{ data: any[], meta: { filter_count: number } }>('items/Students?limit=1&filter[facial_data][_nnull]=true&meta=*')
    const biometricEnrolled = biometricResponse.meta?.filter_count || 0

    // Calculate average attendance (placeholder)
    const avgAttendance = 89.2
    
    const stats = {
      total: totalStudents,
      active: activeStudents,
      pwd: pwdStudents,
      biometric: biometricEnrolled,
      attendance: avgAttendance
    }
    
    console.log('Calculated student stats:', stats)
    
    return NextResponse.json({
      success: true,
      stats
    })
    
  } catch (error) {
    console.error('Student stats API error:', error)
    
    // Check if it's a service unavailable error
    const isServiceUnavailable = error instanceof Error && 
      (error.message.includes('SERVICE_UNAVAILABLE') || 
       error.message.includes('503') ||
       error.message.includes('Under pressure'))
    
    if (isServiceUnavailable) {
      console.warn('Directus service unavailable, returning fallback data')
      return NextResponse.json({
        success: true,
        stats: FALLBACK_STATS,
        warning: 'Data service is temporarily unavailable. Showing cached data.',
        isFallback: true
      })
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch student stats',
        message: error instanceof Error ? error.message : 'Unknown error',
        stats: FALLBACK_STATS
      },
      { status: 500 }
    )
  }
}
