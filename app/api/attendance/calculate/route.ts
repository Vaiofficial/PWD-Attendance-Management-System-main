import { NextResponse } from 'next/server'
import { timeWatchService } from '@/lib/api/timewatch'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { date } = body

    // Use today's date if not provided
    const targetDate = date || new Date().toISOString().split('T')[0]

    // Calculate attendance
    const attendanceRecords = await timeWatchService.calculateAttendance(targetDate)

    // Store attendance records
    const storeResult = await timeWatchService.storeAttendanceRecords(attendanceRecords)

    return NextResponse.json({
      success: true,
      message: `Calculated attendance for ${targetDate}`,
      attendanceRecords: attendanceRecords.length,
      storedRecords: storeResult.count,
      date: targetDate,
    })
  } catch (error) {
    console.error('Attendance calculation error:', error)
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
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0]

    // Calculate attendance
    const attendanceRecords = await timeWatchService.calculateAttendance(date)

    return NextResponse.json({
      success: true,
      message: `Attendance records for ${date}`,
      attendanceRecords,
      count: attendanceRecords.length,
      date,
    })
  } catch (error) {
    console.error('Attendance fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error',
        error: 'Failed to fetch attendance',
      },
      { status: 500 }
    )
  }
}
