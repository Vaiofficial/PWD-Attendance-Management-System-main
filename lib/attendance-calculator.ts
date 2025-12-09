// Enhanced attendance calculation from punch logs
import { directusGet, directusPost } from '@/lib/directus/client'

export interface AttendanceRecord {
  attendance_id?: number
  person_id: number
  person_type: 'student' | 'staff'
  school_id: number
  attendance_date: string
  check_in: string | null
  check_out: string | null
  total_hours: number | null
  attendance_status: 'present' | 'absent' | 'partial' | 'late' | 'early_leave'
  is_special_case: boolean
  special_case_id?: number | null
  created_at: string
  updated_at?: string | null
  notes?: string | null
}

export interface DailyAttendanceSummary {
  date: string
  totalStudents: number
  presentStudents: number
  totalStaff: number
  presentStaff: number
  attendanceRate: number
  lateArrivals: number
  earlyDepartures: number
}

export class AttendanceCalculator {
  /**
   * Calculate attendance records from punch logs for a specific date
   */
  async calculateDailyAttendance(date: string, schoolId?: number): Promise<{
    records: AttendanceRecord[]
    summary: DailyAttendanceSummary
  }> {
    console.log(`📊 Calculating attendance for ${date}${schoolId ? ` at school ${schoolId}` : ''}`)

    // Get all punch logs for the date
    const punchLogs = await this.getPunchLogsForDate(date, schoolId)
    console.log(`📝 Found ${punchLogs.length} punch logs`)

    // Group by person
    const personGroups = this.groupPunchLogsByPerson(punchLogs)
    console.log(`👥 Processing ${Object.keys(personGroups).length} people`)

    // Calculate attendance for each person
    const attendanceRecords: AttendanceRecord[] = []
    
    for (const [personKey, logs] of Object.entries(personGroups)) {
      const record = this.calculatePersonAttendance(logs, date)
      if (record) {
        attendanceRecords.push(record)
      }
    }

    // Calculate summary statistics
    const summary = this.calculateSummary(attendanceRecords, date)

    // Store attendance records in Directus
    await this.storeAttendanceRecords(attendanceRecords)

    return { records: attendanceRecords, summary }
  }

  /**
   * Get punch logs for a specific date
   */
  private async getPunchLogsForDate(date: string, schoolId?: number): Promise<any[]> {
    try {
      // Try different approaches due to permission limitations
      const queries = [
        // Try with created_at filter
        schoolId 
          ? `/items/Checkin_CheckOut_Log?filter[school_id][_eq]=${schoolId}&fields=*`
          : '/items/Checkin_CheckOut_Log?fields=*',
        // Fallback without date filter
        schoolId 
          ? `/items/Checkin_CheckOut_Log?filter[school_id][_eq]=${schoolId}&limit=100`
          : '/items/Checkin_CheckOut_Log?limit=100'
      ]

      for (const query of queries) {
        try {
          console.log(`🔍 Trying query: ${query}`)
          const response = await directusGet<{ data: any[] }>(query)
          
          if (response.data && response.data.length > 0) {
            console.log(`✅ Found ${response.data.length} punch logs`)
            
            // Filter by date if we got data (since we can't filter in query due to permissions)
            const filteredLogs = response.data.filter(log => {
              if (!log.created_at) return false
              const logDate = log.created_at.split('T')[0]
              return logDate === date
            })
            
            console.log(`📅 Filtered to ${filteredLogs.length} logs for date ${date}`)
            return filteredLogs
          }
        } catch (error) {
          console.warn(`Query failed: ${query}`, error)
          continue
        }
      }

      console.log('❌ All queries failed, returning empty array')
      return []
    } catch (error) {
      console.warn('Failed to get punch logs:', error)
      return []
    }
  }

  /**
   * Group punch logs by person
   */
  private groupPunchLogsByPerson(logs: any[]): Record<string, any[]> {
    const groups: Record<string, any[]> = {}

    for (const log of logs) {
      if (!log.person_id || !log.school_id) continue

      const key = `${log.person_id}_${log.person_type}_${log.school_id}`
      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(log)
    }

    return groups
  }

  /**
   * Calculate attendance for a single person
   */
  private calculatePersonAttendance(logs: any[], date: string): AttendanceRecord | null {
    if (logs.length === 0) return null

    const firstLog = logs[0]
    const personId = firstLog.person_id
    const personType = firstLog.person_type === 0 ? 'student' : 'staff'
    const schoolId = firstLog.school_id

    // Sort logs by time
    logs.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

    // Find check-in and check-out
    const checkInLog = logs.find(log => log.log_type === 0) // 0 = IN
    const checkOutLogs = logs.filter(log => log.log_type === 1) // 1 = OUT
    const checkOutLog = checkOutLogs[checkOutLogs.length - 1] // Last OUT

    const checkIn = checkInLog?.created_at || null
    const checkOut = checkOutLog?.created_at || null

    // Calculate total hours
    let totalHours: number | null = null
    if (checkIn && checkOut) {
      const inTime = new Date(checkIn)
      const outTime = new Date(checkOut)
      totalHours = (outTime.getTime() - inTime.getTime()) / (1000 * 60 * 60)
    }

    // Determine attendance status
    const status = this.determineAttendanceStatus(checkIn, checkOut, totalHours, personType)

    return {
      person_id: personId,
      person_type: personType,
      school_id: schoolId,
      attendance_date: date,
      check_in: checkIn,
      check_out: checkOut,
      total_hours: totalHours,
      attendance_status: status,
      is_special_case: false,
      created_at: new Date().toISOString(),
      notes: logs.length > 2 ? `Multiple punches: ${logs.length} total` : null
    }
  }

  /**
   * Determine attendance status based on check-in/out times
   */
  private determineAttendanceStatus(
    checkIn: string | null,
    checkOut: string | null,
    totalHours: number | null,
    personType: 'student' | 'staff'
  ): AttendanceRecord['attendance_status'] {
    if (!checkIn) return 'absent'

    const checkInTime = new Date(checkIn)
    const hour = checkInTime.getHours()
    const minute = checkInTime.getMinutes()

    // Define time thresholds (can be made configurable)
    const lateThreshold = personType === 'student' ? { hour: 8, minute: 30 } : { hour: 9, minute: 0 }
    const minHours = personType === 'student' ? 6 : 8

    // Check if late
    const isLate = hour > lateThreshold.hour || (hour === lateThreshold.hour && minute > lateThreshold.minute)

    // Check if early departure (less than minimum hours)
    const isEarlyLeave = totalHours !== null && totalHours < minHours

    if (!checkOut) {
      return isLate ? 'late' : 'partial'
    }

    if (isLate && isEarlyLeave) {
      return 'partial'
    } else if (isLate) {
      return 'late'
    } else if (isEarlyLeave) {
      return 'early_leave'
    }

    return 'present'
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummary(records: AttendanceRecord[], date: string): DailyAttendanceSummary {
    const students = records.filter(r => r.person_type === 'student')
    const staff = records.filter(r => r.person_type === 'staff')
    
    const presentStudents = students.filter(s => ['present', 'late'].includes(s.attendance_status))
    const presentStaff = staff.filter(s => ['present', 'late'].includes(s.attendance_status))
    
    const lateArrivals = records.filter(r => r.attendance_status === 'late').length
    const earlyDepartures = records.filter(r => r.attendance_status === 'early_leave').length
    
    const totalPresent = presentStudents.length + presentStaff.length
    const totalPeople = students.length + staff.length
    const attendanceRate = totalPeople > 0 ? (totalPresent / totalPeople) * 100 : 0

    return {
      date,
      totalStudents: students.length,
      presentStudents: presentStudents.length,
      totalStaff: staff.length,
      presentStaff: presentStaff.length,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
      lateArrivals,
      earlyDepartures
    }
  }

  /**
   * Store attendance records in Directus
   */
  private async storeAttendanceRecords(records: AttendanceRecord[]): Promise<void> {
    let storedCount = 0
    
    for (const record of records) {
      try {
        // Check if record already exists for this person and date
        const existingResponse = await directusGet<{ data: any[] }>(
          `/items/Attendance?filter[person_id][_eq]=${record.person_id}&filter[attendance_date][_eq]=${record.attendance_date}&filter[person_type][_eq]=${record.person_type}`
        )

        if (existingResponse.data && existingResponse.data.length > 0) {
          console.log(`⚠️ Attendance record already exists for person ${record.person_id} on ${record.attendance_date}`)
          continue
        }

        // Store new record
        await directusPost('/items/Attendance', record)
        storedCount++
      } catch (error) {
        console.warn(`Failed to store attendance record for person ${record.person_id}:`, error)
      }
    }

    console.log(`💾 Stored ${storedCount} attendance records`)
  }

  /**
   * Get attendance summary for a date range
   */
  async getAttendanceSummary(startDate: string, endDate: string, schoolId?: number): Promise<DailyAttendanceSummary[]> {
    try {
      let filter = `filter[attendance_date][_between]=[${startDate},${endDate}]`
      if (schoolId) {
        filter += `&filter[school_id][_eq]=${schoolId}`
      }

      const response = await directusGet<{ data: AttendanceRecord[] }>(
        `/items/Attendance?${filter}&fields=*`
      )

      const records = response.data || []
      
      // Group by date and calculate summaries
      const dateGroups: Record<string, AttendanceRecord[]> = {}
      
      for (const record of records) {
        if (!dateGroups[record.attendance_date]) {
          dateGroups[record.attendance_date] = []
        }
        dateGroups[record.attendance_date].push(record)
      }

      return Object.entries(dateGroups).map(([date, dateRecords]) => 
        this.calculateSummary(dateRecords, date)
      ).sort((a, b) => a.date.localeCompare(b.date))

    } catch (error) {
      console.warn('Failed to get attendance summary:', error)
      return []
    }
  }
}

// Export singleton instance
export const attendanceCalculator = new AttendanceCalculator()
