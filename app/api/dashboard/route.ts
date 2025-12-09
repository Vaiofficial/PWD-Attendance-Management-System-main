import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'
import { DEMO_DASHBOARD_DATA } from '@/lib/dashboard/demo-data'

type DeviceStatus = 'online' | 'offline' | 'maintenance' | 'warning' | 'unknown'

function normalizeDeviceStatus(device: any): DeviceStatus {
  const connectionStatus = typeof device?.connection_status === 'string'
    ? device.connection_status.toLowerCase()
    : ''
    
  if (['online', 'connected'].includes(connectionStatus)) return 'online'
  if (['offline', 'disconnected'].includes(connectionStatus)) return 'offline'
  if (connectionStatus === 'maintenance') return 'maintenance'
  if (connectionStatus === 'warning') return 'warning'
  
  if (device.status === 'online' || device.status === true) return 'online'
  if (device.status === 'offline' || device.status === false) return 'offline'
  if (device.status === 'maintenance') return 'maintenance'
  if (device.status === 'warning') return 'warning'
  
  if (typeof device?.status === 'boolean') return device.status ? 'online' : 'offline'
  
  return 'unknown'
}

async function getDashboardData(
  districts: number[] = [],
  schoolTypes: number[] = [],
  schoolCategories: number[] = []
) {
  try {
    // === 1. BUILD SCHOOL FILTER ===
    const schoolFilter: any = {}
    if (districts.length > 0) schoolFilter.district = { _in: districts }
    if (schoolTypes.length > 0) schoolFilter.school_type = { id: { _in: schoolTypes } }
    if (schoolCategories.length > 0) schoolFilter.school_category = { id: { _in: schoolCategories } }

    // In getDashboardData()
const filterObj: any = {}
if (districts.length > 0) filterObj.district = { _in: districts }
if (schoolTypes.length > 0) filterObj.school_type = { id: { _in: schoolTypes } }
if (schoolCategories.length > 0) filterObj.school_category = { id: { _in: schoolCategories } }

const filterQuery = Object.keys(filterObj).length
  ? `&filter=${encodeURIComponent(JSON.stringify(filterObj))}`
  : ''

    // === 2. FETCH FILTERED SCHOOLS ===
    const schoolsResponse = await directusGet<{ data: any[] }>(
      `/items/Schools?limit=-1&fields=school_id,school_type.*,school_category.*,district,school_physical_facilities.*,school_receipts_expenditure.*${filterQuery}`
    )
    
    // console.log("school response", schoolsResponse)
    // console.log('Fetched schools:', schoolsResponse.data?.length || 0)

    const schoolsList = schoolsResponse.data || []
    // console.log("schools list", schoolsList)

    const schoolIds = schoolsList.map(s => s.school_id).filter(id => typeof id === 'number' && id > 0)
    // console.log("school ids", schoolIds)

    //number of schools after filtering
    // console.log("Number of schools after filtering:", schoolIds.length);

    // === 3. BUILD RELATED FILTERS ===
    const buildFilter = (field: string, ids: number[]) => 
      ids.length > 0 
        ? `&filter=${encodeURIComponent(JSON.stringify({ [field]: { _in: ids } }))}`
        : ''

    const studentsFilter = buildFilter('schoolname', schoolIds)
    const staffFilter = buildFilter('school_id', schoolIds)
    const devicesFilter = buildFilter('school', schoolIds)

    // console.log("here are the filters 👇")
    // console.log("schools filter", filterQuery)
    // console.log("students filter", studentsFilter)
    // console.log("staff filter", staffFilter)
    // console.log("devices filter", devicesFilter)

    // === 4. FETCH RELATED DATA ===
    const [
      studentsResponse,
      staffResponse,
      devicesResponse,
      attendanceResponse,
      certificationsResponse
    ] = await Promise.all([
      directusGet<{ data: any[] }>(`/items/Students?limit=-1&fields=student_id,gender.*,disability_type,any_disabilities,class.*${studentsFilter}`),
      directusGet<{ data: any[] }>(`/items/Staff?limit=-1&fields=staff_id,gender.*,teaching_staff,non_teaching_staff,role,staff_type${staffFilter}`),
      directusGet<{ data: any[] }>(`/items/Devices?limit=-1&fields=device_id,connection_status,status,school${devicesFilter}`),
      directusGet<{ data: any[] }>(`/items/Attendance?limit=-1&fields=*`),
      directusGet<{ data: any[] }>(`/items/school_certification?limit=-1&fields=*`)
    ])

    const studentsList = studentsResponse.data || []
    const staffList = staffResponse.data || []
    const devicesList = devicesResponse.data || []
    const certificationsList = certificationsResponse.data || []

    // console.log("students list", studentsList);
    // console.log("staff list", staffList);
    // console.log("devices list", devicesList);
    // console.log("certifications list", certificationsList);

    // === 5. AGGREGATE BASIC METRICS ===
    const schools = schoolsList.length
    const students = studentsList.length
    const staff = staffList.length
    const devices = devicesList.length
    const attendance = attendanceResponse.data?.length || 0

    const uniqueDistricts = new Set(
      schoolsList.map((s: any) => s.district).filter(Boolean)
    )

    // === 6. DEVICE STATS ===
    const deviceStatusCounts = devicesList.reduce((acc, d) => {
      const status = normalizeDeviceStatus(d)
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {} as Record<DeviceStatus, number>)

    const deviceStats = {
      total: devices,
      online: deviceStatusCounts.online || 0,
      offline: deviceStatusCounts.offline || 0,
      maintenance: deviceStatusCounts.maintenance || 0,
      warning: deviceStatusCounts.warning || 0,
      unknown: deviceStatusCounts.unknown || 0,
      uptimePercentage: devices > 0 
        ? Math.round(((deviceStatusCounts.online || 0) / devices) * 100)
        : 0
    }

    // === 7. RETURN DATA ===
    return {
      schools,
      students,
      staff,
      devices,
      attendance,
      schoolsList,
      studentsList,
      staffList,
      devicesList,
      certificationsList,
      deviceStats,
      aggregates: {
        totalDistricts: uniqueDistricts.size,
        schoolTypes: {
          blind: schoolsList.filter(s => [2, 5].includes(s.school_type?.id)).length,
          hearing: schoolsList.filter(s => s.school_type?.id === 6).length,
          orthopedic: schoolsList.filter(s => [3, 7].includes(s.school_type?.id)).length,
          intellectual: schoolsList.filter(s => [4, 8].includes(s.school_type?.id)).length,
          others: schoolsList.filter(s => ![2,3,4,5,6,7,8].includes(s.school_type?.id)).length
        },
        schoolCategories: {
          prePrimary: schoolsList.filter(s => s.school_category?.id === 11).length,
          primary: schoolsList.filter(s => s.school_category?.id === 1).length,
          upperPrimary: schoolsList.filter(s => [2, 4].includes(s.school_category?.id)).length,
          secondary: schoolsList.filter(s => [3, 6, 7, 8].includes(s.school_category?.id)).length,
          higherSecondary: schoolsList.filter(s => [5, 9, 10].includes(s.school_category?.id)).length,
          categorized: schoolsList.filter(s => s.school_category?.id != null).length,
          uncategorized: schoolsList.filter(s => s.school_category?.id == null).length
        }
      },
      comprehensive: {
        totalSchools: schools,
        totalStudents: students,
        totalStaff: staff,
        totalDevices: devices,
        totalDistricts: uniqueDistricts.size,
        deviceStats
        // You can add more sections (infrastructure, academic, etc.) similarly
      }
    }
  } catch (error) {
    console.error('Error in getDashboardData:', error)
    return {
      ...DEMO_DASHBOARD_DATA,
      schoolsList: [],
      studentsList: [],
      staffList: [],
      devicesList: []
    }
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const districts = url.searchParams.get('districts')?.split(',').map(Number).filter(n => !isNaN(n)) || []
    const schoolTypes = url.searchParams.get('schoolTypes')?.split(',').map(Number).filter(n => !isNaN(n)) || []
    const schoolCategories = url.searchParams.get('schoolCategories')?.split(',').map(Number).filter(n => !isNaN(n)) || []

    const data = await getDashboardData(districts, schoolTypes, schoolCategories)

    // console.log('Dashboard data fetched successfully');
    // console.log('Schools data are:', data);

    return NextResponse.json({
      ...data,
      cached: false,
      fetchTime: 0
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}