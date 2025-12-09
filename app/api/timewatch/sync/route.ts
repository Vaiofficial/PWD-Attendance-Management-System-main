import { NextResponse } from 'next/server'
import { timeWatchService } from '@/lib/api/timewatch'

export async function POST(request: Request) {
  try {
    console.log('🔄 TimeWatch sync API called')
    const body = await request.json().catch(() => ({}))
    const { lastSyncTime, forceSync = false } = body
    console.log('📅 Sync params:', { lastSyncTime, forceSync })

    // Perform sync
    console.log('🚀 Calling timeWatchService.syncData...')
    const result = await timeWatchService.syncData(lastSyncTime)
    console.log('✅ Sync result:', result)

    return NextResponse.json({
      success: result.success,
      message: result.message,
      syncedCount: result.syncedCount,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ TimeWatch sync error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown sync error',
        syncedCount: 0,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Get last sync status using dynamic authentication
    const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
    let authHeader: HeadersInit = {}
    
    // Try user session token first
    try {
      const { cookies } = await import('next/headers')
      const store = await cookies()
      const token = store.get('directus_token')?.value
      if (token) {
        authHeader = { Authorization: `Bearer ${token}` }
      } else {
        authHeader = await getServiceAuthHeader()
      }
    } catch {
      authHeader = await getServiceAuthHeader()
    }
    
    const response = await fetch(`${process.env.DIRECTUS_URL}/items/sync_state?filter[key][_eq]=timewatch_last_sync`, {
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
      },
    })

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        message: 'Failed to fetch sync status',
        lastSync: null,
      })
    }

    const data = await response.json()
    const lastSync = data.data?.[0]?.value || null

    return NextResponse.json({
      success: true,
      message: 'Sync status retrieved',
      lastSync,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Error fetching sync status:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        lastSync: null,
      },
      { status: 500 }
    )
  }
}
