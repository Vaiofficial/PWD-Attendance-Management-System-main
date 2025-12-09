import { NextResponse } from 'next/server'
import { bulkSyncService } from '@/lib/api/bulk-sync'
import { timeWatchService } from '@/lib/api/timewatch'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { 
      fromDate, 
      toDate, 
      deviceId, 
      userId, 
      batchSize = 1000,
      maxConcurrentBatches = 5,
      retryAttempts = 3
    } = body

    // Validate required parameters
    if (!fromDate || !toDate) {
      return NextResponse.json(
        {
          success: false,
          message: 'fromDate and toDate are required',
        },
        { status: 400 }
      )
    }

    console.log(`Starting bulk sync from ${fromDate} to ${toDate}`)

    // Fetch punch data from TimeWatch
    const punchResponse = await timeWatchService.fetchPunchData({
      fromDate,
      toDate,
      deviceId,
      userId,
    })

    if (!punchResponse.success || !punchResponse.data) {
      return NextResponse.json(
        {
          success: false,
          message: punchResponse.message || 'Failed to fetch punch data',
          error: 'TimeWatch API error',
        },
        { status: 500 }
      )
    }

    console.log(`Fetched ${punchResponse.data.length} punch records from TimeWatch`)

    // Process bulk data
    const result = await bulkSyncService.processBulkPunchData(punchResponse.data, {
      batchSize,
      maxConcurrentBatches,
      retryAttempts,
    })

    return NextResponse.json({
      success: result.success,
      message: `Bulk sync completed: ${result.totalProcessed} processed, ${result.totalErrors} errors`,
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Bulk sync error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        error: 'Bulk sync failed',
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Get performance metrics
    const metrics = await bulkSyncService.getPerformanceMetrics()

    return NextResponse.json({
      success: true,
      message: 'Performance metrics retrieved',
      metrics,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Error fetching performance metrics:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
