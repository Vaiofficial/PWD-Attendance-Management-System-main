import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface DirectusDistrict {
  district_id: number
  district_name: string
  state: string
  division: string
  headquarters: string | null
  population: number | null
  male_population: number
  female_population: number
  disability_coordinator_name: string | null
  disability_coordinator_contact: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

interface DirectusResponse {
  data: DirectusDistrict[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const districtIdFilter = searchParams.get('district_id')
    const limit = searchParams.get('limit') || '50'
    const offset = searchParams.get('offset') || '0'

    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit,
      offset,
      'meta': '*', // Request meta information including total count
    })

    // Avoid forcing specific fields to prevent 400s if schema differs

    // Add search filter if provided
    if (search) {
      params.append('filter[district_name][_icontains]', search)
    }
    if (districtIdFilter) {
      params.append('filter[district_id][_eq]', districtIdFilter)
    }

    const queryString = params.toString()
    const path = `items/Districts${queryString ? `?${queryString}` : ''}`
    
    console.log('Fetching districts from Directus:', path)

    // Use the authenticated Directus client
    const directusData: DirectusResponse = await directusGet(path)
    
    console.log('Directus response meta:', directusData.meta)
    
    // Get actual counts for each district (schools, students, devices)
    const baseData = Array.isArray(directusData.data) ? directusData.data : []
    const districtsWithCounts = await Promise.all(
      baseData.map(async (district: any) => {
          console.log(`🔍 Processing district: ${district.district_name} (ID: ${district.district_id})`)
        try {
          // Get schools count for this district - try both district_id and district fields
          let schoolsCount = 0
          // We'll also capture school ids to use for student/device counts
          let schoolIds: number[] = []
          try {
            const aggResp = await directusGet<any>(`items/Schools?aggregate[count]=*&filter[district_id][_eq]=${district.district_id}`)
            const row = aggResp?.data?.[0]
            let aggCount: any = row?.count
            if (aggCount && typeof aggCount === 'object') {
              aggCount = aggCount['*'] ?? aggCount.count
            }
            const parsed = typeof aggCount === 'string' ? parseInt(aggCount, 10) : (typeof aggCount === 'number' ? aggCount : 0)
            schoolsCount = Number.isFinite(parsed) ? parsed : 0
            const idsResp = await directusGet<{ data: Array<{ school_id: number }> }>(`items/Schools?fields=school_id&limit=2000&filter[district_id][_eq]=${district.district_id}`)
            schoolIds = (idsResp.data || []).map(s => s.school_id)
          } catch (error) {
            console.error('Aggregate schools failed, falling back to list + meta', error)
            try {
              const fallback = await directusGet<{ data: Array<{ school_id: number }>, meta: { total_count: number } }>(`items/Schools?fields=school_id&limit=2000&filter[district_id][_eq]=${district.district_id}&meta=*`)
              schoolsCount = fallback.meta?.total_count || (fallback.data?.length || 0)
              schoolIds = (fallback.data || []).map(s => s.school_id)
            } catch (ignored) {}
          }

          // Get students count for this district - students are linked through schools
          let studentsCount = 0
          try {
            const studentsAgg = await directusGet<any>(`items/Students?aggregate[count]=*&filter[schoolname][district_id][_eq]=${district.district_id}`)
            const row = studentsAgg?.data?.[0]
            let sCount: any = row?.count
            if (sCount && typeof sCount === 'object') {
              sCount = sCount['*'] ?? sCount.count
            }
            const parsedS = typeof sCount === 'string' ? parseInt(sCount, 10) : (typeof sCount === 'number' ? sCount : 0)
            studentsCount = Number.isFinite(parsedS) ? parsedS : 0
            if (!studentsCount && schoolIds.length > 0) {
              const studentsResponse = await directusGet<{ meta: { total_count: number } }>(`items/Students?limit=1&filter[schoolname][_in]=${schoolIds.join(',')}&meta=*`)
              studentsCount = studentsResponse.meta?.total_count || 0
            }
          } catch (error) {
            console.error(`Error fetching students for district ${district.district_id}:`, error)
          }

          // Get devices count for this district (devices are linked to schools)
          let devicesCount = 0
          try {
            const devicesAgg = await directusGet<any>(`items/Devices?aggregate[count]=*&filter[School][district_id][_eq]=${district.district_id}`)
            const row = devicesAgg?.data?.[0]
            let dCount: any = row?.count
            if (dCount && typeof dCount === 'object') {
              dCount = dCount['*'] ?? dCount.count
            }
            const parsedD = typeof dCount === 'string' ? parseInt(dCount, 10) : (typeof dCount === 'number' ? dCount : 0)
            devicesCount = Number.isFinite(parsedD) ? parsedD : 0
            if (!devicesCount && schoolIds.length > 0) {
              const devicesResponse = await directusGet<{ meta: { total_count: number } }>(`items/Devices?limit=1&filter[School][_in]=${schoolIds.join(',')}&meta=*`)
              devicesCount = devicesResponse.meta?.total_count || 0
            }
          } catch (deviceError) {
            console.error(`Error fetching devices for district ${district.district_id}:`, deviceError)
          }
          
          const result = {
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
          
          console.log(`📊 Final counts for ${district.district_name}:`, {
            schools: schoolsCount,
            students: studentsCount,
            devices: devicesCount
          })
          
          return result
        } catch (error) {
          console.error(`Error fetching data for district ${district.district_id}:`, error)
          return {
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
            schools_count: 0,
            students_count: 0,
            devices_count: 0,
            disability_coordinator_name: district.disability_coordinator_name,
            disability_coordinator_contact: district.disability_coordinator_contact,
            is_active: district.is_active,
            status: district.is_active ? 'Active' : 'Inactive',
            created_at: district.created_at,
            updated_at: district.updated_at,
            lastSync: new Date(district.updated_at).toLocaleString(),
          }
        }
      })
    )

    // Fetch global totals for accurate KPIs
    const [schoolsTotalRes, studentsTotalRes, devicesTotalRes, activeDistrictsRes] = await Promise.all([
      directusGet<{ meta: { total_count: number } }>('items/Schools?limit=1&meta=*'),
      directusGet<{ meta: { total_count: number } }>('items/Students?limit=1&meta=*'),
      directusGet<{ meta: { total_count: number } }>('items/Devices?limit=1&meta=*'),
      directusGet<{ meta: { filter_count: number } }>('items/Districts?limit=1&filter[is_active][_eq]=true&meta=*')
    ])

    return NextResponse.json({
      success: true,
      data: districtsWithCounts,
      meta: {
        total: directusData.meta?.total_count || districtsWithCounts.length,
        filtered: directusData.meta?.filter_count || districtsWithCounts.length,
        count: districtsWithCounts.length,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + districtsWithCounts.length) < (directusData.meta?.total_count || districtsWithCounts.length),
        totals: {
          districts: directusData.meta?.total_count || districtsWithCounts.length,
          schools: schoolsTotalRes.meta?.total_count || 0,
          students: studentsTotalRes.meta?.total_count || 0,
          devices: devicesTotalRes.meta?.total_count || 0,
          activeDistricts: activeDistrictsRes.meta?.filter_count || 0
        }
      }
    })

  } catch (error) {
    console.error('Error fetching districts:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch districts',
        data: [],
        meta: { total: 0, filtered: 0, count: 0, limit: 50, offset: 0, hasMore: false }
      },
      { status: 500 }
    )
  }
}