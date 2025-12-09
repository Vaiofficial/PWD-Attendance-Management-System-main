import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET() {
  try {
    console.log('🔍 Debugging academic fields...')
    
    // Fetch a few student records to see the actual field structure
    const studentsResponse = await directusGet<{ data: any[] }>('/items/Students?limit=5&fields=*')
    const students = studentsResponse.data || []
    
    console.log('📊 Sample student records:', students.length)
    
    // Log the first record to see all available fields
    if (students.length > 0) {
      const firstRecord = students[0]
      console.log('📋 First student record fields:', Object.keys(firstRecord))
      console.log('📋 First student record values:', firstRecord)
    }
    
    // Check for different possible disability field names
    const possibleDisabilityFields = [
      'any_disabilities',
      'disability_type',
      'disability',
      'special_needs',
      'cwsn',
      'disabilities',
      'special_education_needs'
    ]
    
    const fieldAnalysis = {}
    
    for (const student of students) {
      for (const field of possibleDisabilityFields) {
        if (student[field] !== undefined) {
          if (!fieldAnalysis[field]) {
            fieldAnalysis[field] = new Set()
          }
          fieldAnalysis[field].add(student[field])
        }
      }
    }
    
    // Convert Sets to Arrays for JSON serialization
    const analysisResult = {}
    for (const [field, values] of Object.entries(fieldAnalysis)) {
      analysisResult[field] = Array.from(values)
    }
    
    // Check gender fields
    const genderAnalysis = {}
    for (const student of students) {
      if (student.gender !== undefined) {
        if (!genderAnalysis.gender) {
          genderAnalysis.gender = new Set()
        }
        genderAnalysis.gender.add(student.gender)
      }
    }
    
    const genderResult = {}
    for (const [field, values] of Object.entries(genderAnalysis)) {
      genderResult[field] = Array.from(values)
    }
    
    return NextResponse.json({
      success: true,
      totalRecords: students.length,
      sampleRecord: students[0] || null,
      availableFields: students.length > 0 ? Object.keys(students[0]) : [],
      disabilityFieldAnalysis: analysisResult,
      genderFieldAnalysis: genderResult,
      allRecords: students
    })
    
  } catch (error) {
    console.error('❌ Error debugging academic fields:', error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to debug academic fields',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
