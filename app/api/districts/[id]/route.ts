import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    if (Number.isNaN(id)) {
      return NextResponse.json({ success: false, error: 'Invalid district id' }, { status: 400 })
    }

    // Fetch the district record
    const districtResp = await directusGet<{ data: any[]; meta?: any }>(`items/Districts?limit=1&filter[district_id][_eq]=${id}&meta=*`)
    const district = Array.isArray(districtResp.data) && districtResp.data.length > 0 ? districtResp.data[0] : null
    if (!district) {
      return NextResponse.json({ success: false, error: 'District not found' }, { status: 404 })
    }

    // Fetch schools for this district; collect school_ids
    let schoolsCount = 0
    let schoolIds: number[] = []
    try {
      const schoolsResponse = await directusGet<{ data: Array<{ school_id: number }>; meta: { total_count: number } }>(
        `items/Schools?fields=school_id&limit=2000&filter[district_id][_eq]=${id}&meta=*`
      )
      schoolsCount = schoolsResponse.meta?.total_count || (schoolsResponse.data?.length || 0)
      schoolIds = (schoolsResponse.data || []).map(s => s.school_id)
    } catch (e) {
      // fallback to relation field name if needed
      const schoolsResponse = await directusGet<{ data: Array<{ school_id: number }>; meta: { total_count: number } }>(
        `items/Schools?fields=school_id&limit=2000&filter[district][_eq]=${id}&meta=*`
      )
      schoolsCount = schoolsResponse.meta?.total_count || (schoolsResponse.data?.length || 0)
      schoolIds = (schoolsResponse.data || []).map(s => s.school_id)
    }

    // Count students via schoolIds
    let studentsCount = 0
    if (schoolIds.length > 0) {
      const studentsResponse = await directusGet<{ meta: { total_count: number } }>(
        `items/Students?limit=1&filter[schoolname][_in]=${schoolIds.join(',')}&meta=*`
      )
      studentsCount = studentsResponse.meta?.total_count || 0
    }

    // Count devices via schoolIds
    let devicesCount = 0
    if (schoolIds.length > 0) {
      const devicesResponse = await directusGet<{ meta: { total_count: number } }>(
        `items/Devices?limit=1&filter[School][_in]=${schoolIds.join(',')}&meta=*`
      )
      devicesCount = devicesResponse.meta?.total_count || 0
    }

    return NextResponse.json({
      success: true,
      data: {
        id: district.district_id,
        district_id: district.district_id,
        name: district.district_name,
        district_name: district.district_name,
        state: district.state,
        division: district.division,
        headquarters: district.headquarters,
        population: district.population,
        male_population: district.male_population,
        female_population: district.female_population,
        schools_count: schoolsCount,
        students_count: studentsCount,
        devices_count: devicesCount,
        disability_coordinator_name: district.disability_coordinator_name,
        disability_coordinator_contact: district.disability_coordinator_contact,
        is_active: district.is_active,
        status: district.is_active ? 'Active' : 'Inactive',
        created_at: district.created_at,
        updated_at: district.updated_at,
        lastSync: new Date(district.updated_at).toLocaleString(),
      }
    })
  } catch (error) {
    console.error('Error fetching district by id:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch district' },
      { status: 500 }
    )
  }
}
