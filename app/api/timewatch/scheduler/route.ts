import { NextResponse } from 'next/server'
import { syncScheduler } from '@/lib/scheduler'

export async function GET() {
  try {
    const status = syncScheduler.getStatus()
    
    return NextResponse.json({
      success: true,
      status,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('❌ Error getting scheduler status:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { action, intervalMinutes } = body

    console.log('🎛️ Scheduler control:', { action, intervalMinutes })

    switch (action) {
      case 'start':
        syncScheduler.start(intervalMinutes || 15)
        return NextResponse.json({
          success: true,
          message: `Scheduler started with ${intervalMinutes || 15} minute interval`,
          status: syncScheduler.getStatus()
        })

      case 'stop':
        syncScheduler.stop()
        return NextResponse.json({
          success: true,
          message: 'Scheduler stopped',
          status: syncScheduler.getStatus()
        })

      case 'status':
        return NextResponse.json({
          success: true,
          status: syncScheduler.getStatus()
        })

      default:
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid action. Use "start", "stop", or "status"'
          },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('❌ Scheduler control error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}