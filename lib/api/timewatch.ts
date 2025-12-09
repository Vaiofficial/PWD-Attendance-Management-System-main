// TimeWatch API Integration Service
// Handles fetching punch data from TimeWatch devices and syncing to Directus

import { directusGet } from '@/lib/directus/client'
import { personMapper } from '@/lib/person-mapper'

export interface TimeWatchPunchData {
  UserID: string
  PunchTime: string
  InsertedOn: string
  DeviceID: string
  DeviceName: string
  InOutMode: string // '0' = IN, '1' = OUT
  VerifyMode: string // 'Face', 'Fingerprint', etc.
  Latitude: string
  Longitude: string
}

export interface TimeWatchApiResponse {
  success: boolean
  data?: TimeWatchPunchData[]
  message?: string
  error?: string
}

export interface CheckinCheckoutLog {
  id?: string
  log_id?: string
  device_userid: string
  created_at: string
  capture_method: 'face' | 'fingerprint' | 'card' | 'manual'
  latitude?: number | null
  longitude?: number | null
  log_type: 0 | 1 // 0 = IN, 1 = OUT
  is_valid: boolean
  school_id?: number | null
  person_id?: number | null
  person_type?: 0 | 1 | null // 0 = student, 1 = staff
  device_id?: string | number | null
  raw_data?: any
}

export interface DeviceUserMapping {
  device_userid: string
  person_id?: number | null
  person_type?: 0 | 1 | null
  school_id?: number | null
}

export interface AttendanceRecord {
  attendance_id?: number
  person_id: number
  person_type: 'student' | 'staff'
  total_hours?: number | null
  is_special_case: boolean
  special_case_id?: number | null
  created_at: string
  updated_at?: string | null
  attendance_date: string
  check_in?: string | null
  check_out?: string | null
  school_id?: number | null
  attendance_status?: string | null
}

export class TimeWatchService {
  private baseUrl: string
  private apiKey: string
  private directusUrl: string

  constructor() {
    this.baseUrl = process.env.TIMEWATCH_API_URL || 'http://161.97.101.130:7882/TimeWatchAPI'
    this.apiKey = process.env.TIMEWATCH_API_KEY || 'T!meW@tch#123@'
    this.directusUrl = process.env.DIRECTUS_URL || 'http://161.97.101.130:8055'
  }

  /**
   * Get Directus authentication headers using dynamic service authentication
   */
  private async getDirectusAuthHeaders(): Promise<HeadersInit> {
    // Priority 1: Try user session token from cookies
    try {
      const { cookies } = await import('next/headers')
      const store = await cookies()
      const cookieToken = store.get('directus_token')?.value
      if (cookieToken) {
        return { Authorization: `Bearer ${cookieToken}` }
      }
    } catch (error) {
      // Cookies not available, continue to service auth
    }

    // Priority 2: Use service account authentication (dynamic, auto-refreshing)
    try {
      const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
      return await getServiceAuthHeader()
    } catch (error) {
      console.warn('⚠️ Service authentication failed, falling back to empty headers:', error)
      // Return empty headers - will fail gracefully if auth is required
      return {}
    }
  }

  /**
   * Fetch punch data from TimeWatch API
   */
  async fetchPunchData(params: {
    fromDate: string
    toDate: string
    deviceId?: string
    userId?: string
  }): Promise<TimeWatchApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/GetPunchData`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': this.apiKey,
        },
        body: JSON.stringify({
          FromDate: params.fromDate,
          ToDate: params.toDate,
          DeviceID: params.deviceId || '',
          UserID: params.userId || '',
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      // Handle different response formats
      if (Array.isArray(data)) {
        return { success: true, data }
      } else if (data.data && Array.isArray(data.data)) {
        return { success: true, data: data.data }
      } else if (data.Success === true && Array.isArray(data.Data)) {
        return { success: true, data: data.Data }
      } else {
        return { 
          success: false, 
          error: 'Invalid response format from TimeWatch API',
          message: data.Message || data.message || 'Unknown error'
        }
      }
    } catch (error) {
      console.error('TimeWatch API Error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        message: 'Failed to fetch punch data from TimeWatch'
      }
    }
  }

  /**
   * Get device user ID mapping from Directus
   */
  async getDeviceUserMapping(timewatchUserId: string): Promise<DeviceUserMapping | null> {
    try {
      const authHeaders = await this.getDirectusAuthHeaders()
      const response = await fetch(`${this.directusUrl}/items/device_user_mapping?filter[timewatch_user_id][_eq]=${timewatchUserId}`, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
      })

      if (!response.ok) {
        console.warn(`Failed to fetch device user mapping for ${timewatchUserId}: ${response.status}`)
        return null
      }

      const data = await response.json()
      const mapping = data.data?.[0]
      if (!mapping) return null

      return {
        device_userid: mapping.device_userid || timewatchUserId,
        person_id: mapping.person_id ?? null,
        person_type: mapping.person_type ?? null,
        school_id: mapping.school_id ?? null,
      }
    } catch (error) {
      console.error('Error fetching device user mapping:', error)
      return null
    }
  }

  /**
   * Store punch data in Checkin_CheckOut_Log collection
   */
  async storePunchData(punchData: TimeWatchPunchData[]): Promise<{ success: boolean; count: number; errors: string[] }> {
    const errors: string[] = []
    let successCount = 0

    for (const punch of punchData) {
      try {
        console.log(`🔍 Processing punch for UserID: ${punch.UserID}, DeviceID: ${punch.DeviceID}`)
        
        const deviceDetails = await this.getDeviceDetailsByCloudId(punch.DeviceID)
        console.log('📱 Device details:', deviceDetails)

        let schoolId = deviceDetails?.schoolId ?? null
        let directusDeviceId = deviceDetails?.directusDeviceId ?? null

        // Get device user mapping (optional at this stage)
        const mapping = await this.getDeviceUserMapping(punch.UserID)
        console.log('👤 User mapping:', mapping)

        let personId = mapping?.person_id ?? null
        let personType = mapping?.person_type ?? null
        if (!schoolId && mapping?.school_id) {
          schoolId = mapping.school_id
        }

        // Use enhanced person mapping if we don't have basic mapping
        if (!personId) {
          console.log('🔍 Using enhanced person mapper...')
          const personMapping = await personMapper.mapPerson(punch.UserID, schoolId)
          console.log('👤 Person mapping result:', personMapping)
          
          personId = personMapping.personId
          personType = personMapping.personType
          if (!schoolId && personMapping.schoolId) {
            schoolId = personMapping.schoolId
          }
        }

        // Convert TimeWatch data to Checkin_CheckOut_Log format
        const effectiveUserId = mapping?.device_userid || punch.UserID
        const logEntry: CheckinCheckoutLog = {
          device_userid: effectiveUserId,
          created_at: this.normalizeTimestamp(punch.PunchTime || punch.InsertedOn),
          capture_method: this.mapVerifyMode(punch.VerifyMode),
          latitude: this.parseCoordinate(punch.Latitude),
          longitude: this.parseCoordinate(punch.Longitude),
          log_type: punch.InOutMode === '0' ? 0 : 1, // 0 = IN, 1 = OUT
          is_valid: true,
          device_id: directusDeviceId ?? this.parseDeviceId(punch.DeviceID),
          school_id: schoolId ?? mapping?.school_id ?? null,
          person_id: personId,
          person_type: personType,
          raw_data: punch,
        }

        // Store in Directus
        const authHeaders = await this.getDirectusAuthHeaders()
        const response = await fetch(`${this.directusUrl}/items/Checkin_CheckOut_Log`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
          body: JSON.stringify(logEntry),
        })

        if (response.ok) {
          successCount++
        } else {
          const errorData = await response.json().catch(() => ({}))
          errors.push(`Failed to store punch data for UserID ${punch.UserID}: ${errorData?.message || response.statusText || 'Unknown error'}`)
        }
      } catch (error) {
        errors.push(`Error processing punch data for UserID ${punch.UserID}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return {
      success: errors.length === 0,
      count: successCount,
      errors,
    }
  }

  /**
   * Calculate attendance from punch data
   */
  async calculateAttendance(date: string): Promise<AttendanceRecord[]> {
    try {
      // Get all punch data for the date
      const authHeaders = await this.getDirectusAuthHeaders()
      const response = await fetch(`${this.directusUrl}/items/Checkin_CheckOut_Log?filter[created_at][_gte]=${date}T00:00:00&filter[created_at][_lte]=${date}T23:59:59`, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
      })

      if (!response.ok) {
        if (response.status === 403 || response.status === 404) {
          console.warn('Checkin_CheckOut_Log collection not found or no permission. Returning empty attendance records.')
          return []
        }
        throw new Error(`Failed to fetch punch data: ${response.statusText}`)
      }

      const data = await response.json()
      const punchData: CheckinCheckoutLog[] = data.data || []

      // Group by device_userid
      const groupedData = punchData.reduce((acc, punch) => {
        const userId = String(punch.device_userid)
        if (!acc[userId]) {
          acc[userId] = []
        }
        acc[userId].push(punch)
        return acc
      }, {} as Record<string, CheckinCheckoutLog[]>)

      const attendanceRecords: AttendanceRecord[] = []

      // Process each user's punch data
      for (const [userId, punches] of Object.entries(groupedData)) {
        // Sort by created_at
        punches.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

        // Find first IN and last OUT
        const firstIn = punches.find(p => p.log_type === 0)
        const lastOut = punches.filter(p => p.log_type === 1).pop()

        if (firstIn) {
          const checkIn = firstIn.created_at
          const checkOut = lastOut?.created_at || null

          // Calculate total hours
          let totalHours = null
          if (checkOut) {
            const inTime = new Date(checkIn)
            const outTime = new Date(checkOut)
            totalHours = (outTime.getTime() - inTime.getTime()) / (1000 * 60 * 60) // Convert to hours
          }

          attendanceRecords.push({
            person_id: Number.isFinite(Number(userId)) ? Number(userId) : 0,
            person_type: 'student', // Default to student, can be determined from user data
            total_hours: totalHours,
            is_special_case: false,
            special_case_id: null,
            created_at: new Date().toISOString(),
            updated_at: null,
            attendance_date: date,
            check_in: checkIn,
            check_out: checkOut,
            school_id: null, // Can be determined from user data
            attendance_status: checkOut ? 'present' : 'present_partial',
          })
        }
      }

      return attendanceRecords
    } catch (error) {
      console.error('Error calculating attendance:', error)
      throw error
    }
  }

  /**
   * Store attendance records
   */
  async storeAttendanceRecords(records: AttendanceRecord[]): Promise<{ success: boolean; count: number }> {
    let successCount = 0

    for (const record of records) {
      try {
        const authHeaders = await this.getDirectusAuthHeaders()
        const response = await fetch(`${this.directusUrl}/items/Attendance`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
          body: JSON.stringify(record),
        })

        if (response.ok) {
          successCount++
        }
      } catch (error) {
        console.error('Error storing attendance record:', error)
      }
    }

    return {
      success: successCount === records.length,
      count: successCount,
    }
  }

  /**
   * Sync TimeWatch data to Directus
   */
  async syncData(lastSyncTime?: string): Promise<{ success: boolean; message: string; syncedCount: number }> {
    try {
      const fromDate = lastSyncTime || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // Default to 24 hours ago
      const toDate = new Date().toISOString()
      
      console.log('🔍 Sync date range:', { fromDate, toDate })

      // Fetch punch data
      console.log('📡 Fetching punch data from TimeWatch...')
      const punchResponse = await this.fetchPunchData({
        fromDate,
        toDate,
      })
      
      console.log('📊 Punch response:', { success: punchResponse.success, dataCount: punchResponse.data?.length || 0 })

      if (!punchResponse.success || !punchResponse.data) {
        console.log('❌ No punch data available')
        return {
          success: false,
          message: punchResponse.message || 'Failed to fetch punch data',
          syncedCount: 0,
        }
      }
      
      console.log('💾 Storing punch data in Directus...')
      // Store punch data
      const storeResult = await this.storePunchData(punchResponse.data)
      console.log('📝 Store result:', storeResult)

      // Calculate and store attendance for today
      const today = new Date().toISOString().split('T')[0]
      const attendanceRecords = await this.calculateAttendance(today)
      const attendanceResult = await this.storeAttendanceRecords(attendanceRecords)

      return {
        success: storeResult.success,
        message: `Synced ${storeResult.count} punch records and ${attendanceResult.count} attendance records`,
        syncedCount: storeResult.count,
      }
    } catch (error) {
      console.error('Sync error:', error)
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown sync error',
        syncedCount: 0,
      }
    }
  }

  /**
   * Map TimeWatch verify mode to our format
   */
  private mapVerifyMode(verifyMode: string): 'face' | 'fingerprint' | 'card' | 'manual' {
    const mode = verifyMode.toLowerCase()
    if (mode.includes('face')) return 'face'
    if (mode.includes('finger') || mode.includes('print')) return 'fingerprint'
    if (mode.includes('card')) return 'card'
    return 'manual'
  }

  /**
   * Safely parse latitude/longitude values
   */
  private parseCoordinate(value?: string | number | null): number | null {
    if (value === undefined || value === null) return null
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : null
    }

    const trimmed = value.trim()
    if (!trimmed || trimmed === '0' || trimmed.toLowerCase() === 'null') return null

    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }

  /**
   * Normalize timestamp to ISO string
   */
  private normalizeTimestamp(value?: string | null): string {
    if (!value) {
      return new Date().toISOString()
    }

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
      return new Date().toISOString()
    }

    return date.toISOString()
  }

  /**
   * Normalize device id (string / number)
   */
  private parseDeviceId(value?: string | number | null): string | number | null {
    if (value === undefined || value === null) return null
    if (typeof value === 'number') return value
    const trimmed = value.trim()
    return trimmed.length ? trimmed : null
  }

  private async getDeviceDetailsByCloudId(cloudId: string) {
    try {
      // Try with School relation first (we know this works from earlier tests)
      const response = await directusGet<{ data: Array<{ device_id: number; School?: { school_id?: number } }> }>(
        `/items/Devices?filter[cloud_id][_eq]=${cloudId}&fields=device_id,School.school_id`
      )
      const device = response.data?.[0]
      if (!device) {
        return null
      }

      const directusDeviceId = device.device_id
      const schoolId = typeof device.School === 'object' && device.School?.school_id ? device.School.school_id : null

      return {
        directusDeviceId,
        schoolId,
      }
    } catch (error) {
      console.warn('Failed to get device details for cloud_id:', cloudId, error)
      return null
    }
  }

  private async getPersonByDeviceUserId(opts: { schoolId: number | null; deviceUserId: string }) {
    const filters: Record<string, any> = {}

    if (opts.deviceUserId) {
      filters._or = [
        { device_user_id: { _eq: opts.deviceUserId } },
        { Students: { device_user_id: { _eq: opts.deviceUserId } } },
        { Aadhaar: { _eq: opts.deviceUserId } },
      ]
    }

    if (opts.schoolId) {
      filters.school_id = { _eq: opts.schoolId }
    }

    const response = await directusGet<{ data: Array<{ person_id: number; person_type: number }> }>(
      `/items/Persons?filter=${encodeURIComponent(JSON.stringify(filters))}&fields=person_id,person_type`
    )

    const person = response.data?.[0]

    if (!person) {
      return null
    }

    return {
      personId: person.person_id,
      personType: typeof person.person_type === 'number' ? person.person_type : null,
    }
  }
}

// Export singleton instance
export const timeWatchService = new TimeWatchService()
