import { NextRequest, NextResponse } from "next/server"
import { directusGet } from "@/lib/directus/client"

interface DirectusStatsResponse {
  data: any[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET() {
  try {
    console.log('📊 Staff Stats API called')
    
    // Fetch total staff count
    const totalResponse = await directusGet('items/Staff?meta=total_count&limit=0')
    const totalStaff = totalResponse.meta?.total_count || 0
    
    // Fetch active staff count
    const activeResponse = await directusGet('items/Staff?filter[is_active][_eq]=true&meta=total_count&limit=0')
    const activeStaff = activeResponse.meta?.total_count || 0
    
    // Fetch inactive staff count
    const inactiveResponse = await directusGet('items/Staff?filter[is_active][_eq]=false&meta=total_count&limit=0')
    const inactiveStaff = inactiveResponse.meta?.total_count || 0
    
    // Fetch unique departments count
    const departmentsResponse = await directusGet('items/Staff?fields=department&limit=1000')
    const uniqueDepartments = new Set(departmentsResponse.data?.map((staff: any) => staff.department) || []).size
    
    const stats = {
      total: totalStaff,
      active: activeStaff,
      inactive: inactiveStaff,
      departments: uniqueDepartments
    }
    
    console.log('📊 Staff stats calculated:', stats)
    
    return NextResponse.json({
      success: true,
      stats
    })
    
  } catch (error) {
    console.error('💥 Staff Stats API error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch staff stats',
      stats: {
        total: 0,
        active: 0,
        inactive: 0,
        departments: 0
      }
    }, { status: 500 })
  }
}
