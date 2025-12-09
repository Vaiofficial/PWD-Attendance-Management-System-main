import { NextResponse } from 'next/server'
import { timeWatchService } from '@/lib/api/timewatch'

export async function POST(request: Request) {
  try {
    console.log('🔍 TimeWatch punch-data API called')
    const body = await request.json().catch(() => ({}))
    const { fromDate, toDate, deviceId, userId } = body
    console.log('📅 Request params:', { fromDate, toDate, deviceId, userId })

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

    console.log('🚀 Calling timeWatchService.fetchPunchData...')
    // Fetch punch data
    const result = await timeWatchService.fetchPunchData({
      fromDate,
      toDate,
      deviceId,
      userId,
    })
    console.log('✅ TimeWatch service result:', JSON.stringify(result, null, 2))

    return NextResponse.json(result)
  } catch (error) {
    console.error('❌ TimeWatch punch data error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        error: 'Failed to fetch punch data',
      },
      { status: 500 }
    )
  }
}
