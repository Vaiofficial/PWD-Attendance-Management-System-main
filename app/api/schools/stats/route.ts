import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DirectusStatsResponse {
  data: Array<{
    status: string
    count: number
  }>
}

export async function GET() {
  try {
    console.log('Fetching schools stats from Directus')

    // Get total count
    const totalResponse = await directusGet<{ data: any[], meta: { total_count: number } }>('items/Schools?limit=1&meta=*')
    const totalSchools = totalResponse.meta?.total_count || 0

    // Get active schools count (status = true means online/active)
    const activeResponse = await directusGet<{ data: any[], meta: { filter_count: number } }>('items/Schools?limit=1&filter[status][_eq]=true&meta=*')
    const activeSchools = activeResponse.meta?.filter_count || 0

    // Get online devices count (assuming online status means device is online)
    const onlineDevices = activeSchools // For now, same as active schools

    // Calculate average attendance (mock for now, as it's not in the real data structure)
    const avgAttendance = 87.3

    return NextResponse.json({
      success: true,
      stats: {
        total: totalSchools,
        active: activeSchools,
        online: onlineDevices,
        attendance: avgAttendance
      }
    })

  } catch (error) {
    console.error('Schools stats API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch schools stats',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
