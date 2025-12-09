import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

interface CertificationAggregates {
  totalOrganizations: number
  validRegistrations: number
  expiringSoon: number
  expired: number
  permanentApprovals: number
  temporaryApprovals: number
  permanentWithRestrictions: number
  organizationTypes: {
    schools: number
    workshops: number
    residentialHomes: number
    other: number
  }
  studentCapacity: {
    approvedCapacity: number
    residentStudents: number
    nonResidentStudents: number
    totalCapacity: number
  }
  approvalTypeBreakdown: {
    [key: string]: number
  }
  facilityTypeBreakdown: {
    [key: string]: number
  }
}

export async function GET() {
  try {
    console.log('🔄 Fetching certification aggregates...')
    const startTime = Date.now()
    
    // Fetch all certification data
    const certificationsResponse = await directusGet<{ data: any[] }>('/items/school_certification?limit=-1&fields=*')
    const certifications = certificationsResponse.data || []
    
    const fetchTime = Date.now() - startTime
    console.log(`📊 Certification data fetched in ${fetchTime}ms:`, {
      totalCertifications: certifications.length
    })

    const today = new Date()
    const aggregates: CertificationAggregates = {
      totalOrganizations: certifications.length,
      validRegistrations: 0,
      expiringSoon: 0,
      expired: 0,
      permanentApprovals: 0,
      temporaryApprovals: 0,
      permanentWithRestrictions: 0,
      organizationTypes: {
        schools: 0,
        workshops: 0,
        residentialHomes: 0,
        other: 0
      },
      studentCapacity: {
        approvedCapacity: 0,
        residentStudents: 0,
        nonResidentStudents: 0,
        totalCapacity: 0
      },
      approvalTypeBreakdown: {},
      facilityTypeBreakdown: {}
    }

    // Process each certification
    for (const cert of certifications) {
      // Check certificate status - try multiple possible field names and values
      const possibleStatusFields = [
        'registration_certificate_status',
        'certificate_status', 
        'status',
        'registration_status',
        'validity_status',
        'certificate_validity',
        'is_valid',
        'active'
      ]
      
      let isValid = false
      
      // Check each possible status field
      for (const field of possibleStatusFields) {
        const value = cert[field]
        if (value !== undefined && value !== null) {
          const stringValue = value.toString().toLowerCase()
          if (stringValue.includes('valid') || 
              stringValue.includes('active') || 
              stringValue === '1' || 
              stringValue === 'true' ||
              stringValue.includes('approved') ||
              stringValue.includes('current')) {
            isValid = true
            break
          }
        }
      }
      
      // If no explicit status field, check if certificate has valid dates
      if (!isValid) {
        const renewalUntil = cert.last_registration_renewal_until
        if (renewalUntil) {
          const expiryDate = new Date(renewalUntil)
          const today = new Date()
          if (expiryDate > today) {
            isValid = true
          }
        }
      }
      
      if (isValid) {
        aggregates.validRegistrations += 1
      } else {
        // If we can't determine validity from status fields, 
        // assume valid if it has an organization name and approval type
        if (cert.name_of_organization && cert.approval_type) {
          aggregates.validRegistrations += 1
          console.log('⚠️ Assuming valid based on organization name and approval type:', {
            organization: cert.name_of_organization,
            approvalType: cert.approval_type
          })
        }
      }

      // Check expiry dates
      const renewalUntil = cert.last_registration_renewal_until
      if (renewalUntil) {
        const expiryDate = new Date(renewalUntil)
        const diffDays = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        
        if (diffDays <= 90 && diffDays >= 0) {
          aggregates.expiringSoon += 1
        } else if (diffDays < 0) {
          aggregates.expired += 1
        }
      }

      // Check approval types
      const approvalType = (cert.approval_type || '').toString().toLowerCase()
      if (approvalType.includes('permanent')) {
        aggregates.permanentApprovals += 1
        if (approvalType.includes('restriction') || approvalType.includes('unsubsidized')) {
          aggregates.permanentWithRestrictions += 1
        }
      } else if (approvalType.includes('temporary') || approvalType.includes('unsubsidized')) {
        aggregates.temporaryApprovals += 1
      }

      // Count by approval type
      const approvalKey = approvalType || 'Unknown'
      aggregates.approvalTypeBreakdown[approvalKey] = (aggregates.approvalTypeBreakdown[approvalKey] || 0) + 1

      // Check organization types
      const facilityType = (cert.type_of_facility || '').toString().toLowerCase()
      if (facilityType.includes('workshop') || facilityType.includes('vocational')) {
        aggregates.organizationTypes.workshops += 1
      } else if (facilityType.includes('home') || facilityType.includes('residential')) {
        aggregates.organizationTypes.residentialHomes += 1
      } else if (facilityType.includes('school')) {
        aggregates.organizationTypes.schools += 1
      } else if (facilityType) {
        aggregates.organizationTypes.other += 1
      }

      // Count by facility type
      const facilityKey = facilityType || 'Unknown'
      aggregates.facilityTypeBreakdown[facilityKey] = (aggregates.facilityTypeBreakdown[facilityKey] || 0) + 1

      // Calculate student capacity
      const residentCapacity = Number(cert.acceptable_students_resident) || 0
      const nonResidentCapacity = Number(cert.acceptable_students_non_resident) || 0
      const totalCapacity = Number(cert.acceptable_students_total) || 0

      aggregates.studentCapacity.approvedCapacity += totalCapacity
      aggregates.studentCapacity.residentStudents += residentCapacity
      aggregates.studentCapacity.nonResidentStudents += nonResidentCapacity
      aggregates.studentCapacity.totalCapacity += totalCapacity
    }

    console.log('✅ Certification aggregates calculated:', {
      totalOrganizations: aggregates.totalOrganizations,
      validRegistrations: aggregates.validRegistrations,
      expiringSoon: aggregates.expiringSoon,
      expired: aggregates.expired,
      permanentApprovals: aggregates.permanentApprovals,
      temporaryApprovals: aggregates.temporaryApprovals,
      totalCapacity: aggregates.studentCapacity.totalCapacity
    })

    return NextResponse.json({
      success: true,
      data: aggregates,
      cached: false,
      timestamp: new Date().toISOString(),
      processingTime: `${Date.now() - startTime}ms`
    })

  } catch (error) {
    console.error('❌ Error calculating certification aggregates:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch certification aggregates',
        details: errorMessage
      },
      { status: 500 }
    )
  }
}
