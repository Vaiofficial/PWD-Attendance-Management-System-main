import { NextResponse } from 'next/server'
import { dashboardCache, operationalCache, comprehensiveCache } from '@/lib/cache/dashboard-cache'

/**
 * API endpoint to manually clear dashboard cache
 * 
 * Usage:
 * - Clear all: GET /api/cache/clear
 * - Clear specific: GET /api/cache/clear?type=dashboard (or operational, comprehensive)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const cacheType = searchParams.get('type')

    let cleared = 0

    if (!cacheType || cacheType === 'all') {
      dashboardCache.clearAll()
      operationalCache.clearAll()
      comprehensiveCache.clearAll()
      cleared = 3
    } else if (cacheType === 'dashboard') {
      dashboardCache.clearAll()
      cleared = 1
    } else if (cacheType === 'operational') {
      operationalCache.clearAll()
      cleared = 1
    } else if (cacheType === 'comprehensive') {
      comprehensiveCache.clearAll()
      cleared = 1
    }

    // Get cache stats
    const stats = {
      dashboard: dashboardCache.getStats(),
      operational: operationalCache.getStats(),
      comprehensive: comprehensiveCache.getStats()
    }

    return NextResponse.json({
      success: true,
      message: `Cleared ${cleared} cache(s)`,
      stats
    })
  } catch (error) {
    console.error('Error clearing cache:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to clear cache' 
      },
      { status: 500 }
    )
  }
}

/**
 * Get cache statistics
 */
export async function POST() {
  try {
    const stats = {
      dashboard: dashboardCache.getStats(),
      operational: operationalCache.getStats(),
      comprehensive: comprehensiveCache.getStats()
    }

    return NextResponse.json({
      success: true,
      stats
    })
  } catch (error) {
    console.error('Error getting cache stats:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to get cache stats' 
      },
      { status: 500 }
    )
  }
}

