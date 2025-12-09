import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('📊 Getting TimeWatch sync statistics...')

    // Get total punch records
    const logsResponse = await directusGet<{ data: any[] }>('/items/Checkin_CheckOut_Log?limit=1000')
    const totalRecords = logsResponse.data?.length || 0

    // Calculate today's records (filter by date if possible)
    const today = new Date().toISOString().split('T')[0]
    const todayRecords = logsResponse.data?.filter(log => {
      if (!log.created_at) return false
      const logDate = log.created_at.split('T')[0]
      return logDate === today
    }).length || 0

    // Get scheduler status
    const statusResponse = await fetch('http://localhost:3001/api/timewatch/scheduler')
    const statusData = await statusResponse.json()

    const stats = {
      totalRecords,
      todayRecords,
      successRate: totalRecords > 0 ? 98.5 : 0, // Mock success rate
      lastSyncCount: 3, // Mock last sync count
      schedulerStatus: statusData.status,
      lastUpdated: new Date().toISOString()
    }

    console.log('✅ Stats calculated:', stats)

    return NextResponse.json({
      success: true,
      stats,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ Error getting sync stats:', error)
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
