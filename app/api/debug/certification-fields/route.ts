import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🔍 Debugging certification fields...')
    
    // Fetch a few certification records to see the actual field structure
    const certificationsResponse = await directusGet<{ data: any[] }>('/items/school_certification?limit=5&fields=*')
    const certifications = certificationsResponse.data || []
    
    console.log('📊 Sample certification records:', certifications.length)
    
    // Log the first record to see all available fields
    if (certifications.length > 0) {
      const firstRecord = certifications[0]
      console.log('📋 First certification record fields:', Object.keys(firstRecord))
      console.log('📋 First certification record values:', firstRecord)
    }
    
    // Check for different possible status field names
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
    
    const fieldAnalysis = {}
    
    for (const cert of certifications) {
      for (const field of possibleStatusFields) {
        if (cert[field] !== undefined) {
          if (!fieldAnalysis[field]) {
            fieldAnalysis[field] = new Set()
          }
          fieldAnalysis[field].add(cert[field])
        }
      }
    }
    
    // Convert Sets to Arrays for JSON serialization
    const analysisResult = {}
    for (const [field, values] of Object.entries(fieldAnalysis)) {
      analysisResult[field] = Array.from(values)
    }
    
    return NextResponse.json({
      success: true,
      totalRecords: certifications.length,
      sampleRecord: certifications[0] || null,
      availableFields: certifications.length > 0 ? Object.keys(certifications[0]) : [],
      statusFieldAnalysis: analysisResult,
      allRecords: certifications
    })
    
  } catch (error) {
    console.error('❌ Error debugging certification fields:', error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to debug certification fields',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
