import { NextResponse } from 'next/server'
import { attendanceCalculator } from '@/lib/attendance-calculator'

export async function POST(request: Request) {
  try {
    console.log('📊 Daily attendance calculation API called')
    const body = await request.json().catch(() => ({}))
    const { date, schoolId } = body

    // Validate required parameters
    if (!date) {
      return NextResponse.json(
        {
          success: false,
          message: 'date is required (YYYY-MM-DD format)',
        },
        { status: 400 }
      )
    }

    console.log('📅 Calculating attendance for:', { date, schoolId })

    // Calculate attendance
    const result = await attendanceCalculator.calculateDailyAttendance(date, schoolId)

    console.log('✅ Attendance calculation completed:', {
      recordCount: result.records.length,
      attendanceRate: result.summary.attendanceRate
    })

    return NextResponse.json({
      success: true,
      date,
      schoolId: schoolId || null,
      recordCount: result.records.length,
      summary: result.summary,
      records: result.records,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ Attendance calculation error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        error: 'Failed to calculate attendance',
      },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const schoolId = searchParams.get('schoolId')

    if (!startDate || !endDate) {
      return NextResponse.json(
        {
          success: false,
          message: 'startDate and endDate are required',
        },
        { status: 400 }
      )
    }

    console.log('📈 Getting attendance summary for:', { startDate, endDate, schoolId })

    const summary = await attendanceCalculator.getAttendanceSummary(
      startDate, 
      endDate, 
      schoolId ? parseInt(schoolId) : undefined
    )

    return NextResponse.json({
      success: true,
      startDate,
      endDate,
      schoolId: schoolId || null,
      summary,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ Attendance summary error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        error: 'Failed to get attendance summary',
      },
      { status: 500 }
    )
  }
}
