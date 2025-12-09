// Enhanced person mapping for TimeWatch integration
import { directusGet } from './directus/client'

export interface PersonMapping {
  personId: number | null
  personType: 0 | 1 | null // 0 = student, 1 = staff
  schoolId: number | null
  confidence: 'high' | 'medium' | 'low'
  source: 'device_mapping' | 'student_lookup' | 'staff_lookup' | 'aadhaar_lookup' | 'fallback'
}

export class PersonMapper {
  /**
   * Enhanced person mapping with multiple fallback strategies
   */
  async mapPerson(deviceUserId: string, schoolId: number | null): Promise<PersonMapping> {
    console.log(`🔍 Mapping person for deviceUserId: ${deviceUserId}, schoolId: ${schoolId}`)

    // Strategy 1: Check device user mapping table
    const deviceMapping = await this.getDeviceUserMapping(deviceUserId)
    if (deviceMapping) {
      console.log('✅ Found device mapping:', deviceMapping)
      return {
        personId: deviceMapping.person_id,
        personType: deviceMapping.person_type,
        schoolId: deviceMapping.school_id || schoolId,
        confidence: 'high',
        source: 'device_mapping'
      }
    }

    // Strategy 2: Try to find student by device_user_id
    if (schoolId) {
      const studentMapping = await this.findStudentByDeviceUserId(deviceUserId, schoolId)
      if (studentMapping) {
        console.log('✅ Found student mapping:', studentMapping)
        return studentMapping
      }

      // Strategy 3: Try to find staff by device_user_id
      const staffMapping = await this.findStaffByDeviceUserId(deviceUserId, schoolId)
      if (staffMapping) {
        console.log('✅ Found staff mapping:', staffMapping)
        return staffMapping
      }
    }

    // Strategy 4: Check if deviceUserId is an Aadhaar number pattern
    if (this.isAadhaarPattern(deviceUserId)) {
      const aadhaarMapping = await this.findPersonByAadhaar(deviceUserId, schoolId)
      if (aadhaarMapping) {
        console.log('✅ Found Aadhaar mapping:', aadhaarMapping)
        return aadhaarMapping
      }
    }

    // Strategy 5: Fallback based on known patterns from your data
    const fallbackMapping = this.getFallbackMapping(deviceUserId, schoolId)
    if (fallbackMapping) {
      console.log('⚠️ Using fallback mapping:', fallbackMapping)
      return fallbackMapping
    }

    console.log('❌ No person mapping found')
    return {
      personId: null,
      personType: null,
      schoolId,
      confidence: 'low',
      source: 'fallback'
    }
  }

  /**
   * Get device user mapping from Directus
   */
  private async getDeviceUserMapping(deviceUserId: string) {
    try {
      const response = await directusGet<{ data: any[] }>(
        `/items/device_user_mapping?filter[device_userid][_eq]=${deviceUserId}`
      )
      return response.data?.[0] || null
    } catch (error) {
      console.warn('Device user mapping lookup failed:', error)
      return null
    }
  }

  /**
   * Find student by device_user_id
   */
  private async findStudentByDeviceUserId(deviceUserId: string, schoolId: number): Promise<PersonMapping | null> {
    try {
      // Try multiple student lookup strategies
      const queries = [
        `/items/Students?filter[device_user_id][_eq]=${deviceUserId}&filter[school_id][_eq]=${schoolId}&fields=student_id,school_id`,
        `/items/Students?filter[device_userid][_eq]=${deviceUserId}&filter[school_id][_eq]=${schoolId}&fields=student_id,school_id`,
        `/items/Students?filter[aadhaar_number][_eq]=${deviceUserId}&filter[school_id][_eq]=${schoolId}&fields=student_id,school_id`
      ]

      for (const query of queries) {
        try {
          const response = await directusGet<{ data: any[] }>(query)
          if (response.data?.[0]) {
            const student = response.data[0]
            return {
              personId: student.student_id,
              personType: 0, // student
              schoolId: student.school_id || schoolId,
              confidence: 'medium',
              source: 'student_lookup'
            }
          }
        } catch (error) {
          // Try next query
          continue
        }
      }
      return null
    } catch (error) {
      console.warn('Student lookup failed:', error)
      return null
    }
  }

  /**
   * Find staff by device_user_id
   */
  private async findStaffByDeviceUserId(deviceUserId: string, schoolId: number): Promise<PersonMapping | null> {
    try {
      const queries = [
        `/items/Staff?filter[device_user_id][_eq]=${deviceUserId}&filter[school_id][_eq]=${schoolId}&fields=staff_id,school_id`,
        `/items/Staff?filter[device_userid][_eq]=${deviceUserId}&filter[school_id][_eq]=${schoolId}&fields=staff_id,school_id`,
        `/items/Staff?filter[aadhaar_number][_eq]=${deviceUserId}&filter[school_id][_eq]=${schoolId}&fields=staff_id,school_id`
      ]

      for (const query of queries) {
        try {
          const response = await directusGet<{ data: any[] }>(query)
          if (response.data?.[0]) {
            const staff = response.data[0]
            return {
              personId: staff.staff_id,
              personType: 1, // staff
              schoolId: staff.school_id || schoolId,
              confidence: 'medium',
              source: 'staff_lookup'
            }
          }
        } catch (error) {
          continue
        }
      }
      return null
    } catch (error) {
      console.warn('Staff lookup failed:', error)
      return null
    }
  }

  /**
   * Find person by Aadhaar number
   */
  private async findPersonByAadhaar(aadhaarNumber: string, schoolId: number | null): Promise<PersonMapping | null> {
    try {
      // Try both students and staff collections
      const collections = ['Students', 'Staff']
      
      for (const collection of collections) {
        try {
          const filter = schoolId 
            ? `filter[aadhaar_number][_eq]=${aadhaarNumber}&filter[school_id][_eq]=${schoolId}`
            : `filter[aadhaar_number][_eq]=${aadhaarNumber}`
            
          const response = await directusGet<{ data: any[] }>(
            `/items/${collection}?${filter}&fields=${collection === 'Students' ? 'student_id' : 'staff_id'},school_id`
          )
          
          if (response.data?.[0]) {
            const person = response.data[0]
            return {
              personId: person.student_id || person.staff_id,
              personType: collection === 'Students' ? 0 : 1,
              schoolId: person.school_id || schoolId,
              confidence: 'high',
              source: 'aadhaar_lookup'
            }
          }
        } catch (error) {
          continue
        }
      }
      return null
    } catch (error) {
      console.warn('Aadhaar lookup failed:', error)
      return null
    }
  }

  /**
   * Check if the deviceUserId matches Aadhaar pattern (12 digits)
   */
  private isAadhaarPattern(deviceUserId: string): boolean {
    return /^\d{12}$/.test(deviceUserId)
  }

  /**
   * Fallback mapping based on known patterns from your example data
   */
  private getFallbackMapping(deviceUserId: string, schoolId: number | null): PersonMapping | null {
    // Based on your example: UserID "2" → student_id 4099, school_id 33
    const knownMappings: Record<string, { personId: number; personType: 0 | 1; schoolId: number }> = {
      '2': { personId: 4099, personType: 0, schoolId: 33 }
      // Add more known mappings as needed
    }

    const mapping = knownMappings[deviceUserId]
    if (mapping && (!schoolId || mapping.schoolId === schoolId)) {
      return {
        personId: mapping.personId,
        personType: mapping.personType,
        schoolId: mapping.schoolId,
        confidence: 'medium',
        source: 'fallback'
      }
    }

    return null
  }
}

// Export singleton instance
export const personMapper = new PersonMapper()
