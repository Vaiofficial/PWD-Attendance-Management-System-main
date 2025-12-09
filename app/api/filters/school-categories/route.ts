import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET(request: NextRequest) {
  try {
    console.log('📚 Fetching school categories from Directus...')
    
    // Fetch school categories from Directus
    const schoolCategoriesResponse = await directusGet<{ data: any[] }>('/items/school_categories?fields=id,broad_category,category_code')
    const schoolCategories = schoolCategoriesResponse.data || []
    
    console.log('📚 Fetched school categories:', schoolCategories.length)
    
    // Transform data for frontend
    const filterOptions = schoolCategories.map(category => ({
      id: category.id,
      name: category.broad_category,
      code: category.category_code
    }))
    
    return NextResponse.json({
      success: true,
      data: filterOptions,
      count: filterOptions.length
    })
    
  } catch (error) {
    console.error('❌ Error fetching school categories:', error)
    
    // Fallback data based on the screenshot
    const fallbackSchoolCategories = [
      { id: 1, name: 'Primary School', code: 'PRY' },
      { id: 2, name: 'Upper Primary School', code: 'PRY-UPR' },
      { id: 3, name: 'Higher Secondary School', code: 'PRY-UPR-SEC-HSEC' },
      { id: 4, name: 'Upper Primary School', code: 'UPR' },
      { id: 5, name: 'Higher Secondary School', code: 'UPR-SEC-HSEC' },
      { id: 6, name: 'Secondary School', code: 'PRY-UPR-SEC' },
      { id: 7, name: 'Secondary School', code: 'UPR-SEC' },
      { id: 8, name: 'Secondary School', code: 'SEC' },
      { id: 9, name: 'Higher Secondary School', code: 'SEC-HSEC' },
      { id: 10, name: 'Higher Secondary School', code: 'HSEC' },
      { id: 11, name: 'Pre-Primary School', code: 'PRE' }
    ]
    
    return NextResponse.json({
      success: true,
      data: fallbackSchoolCategories,
      count: fallbackSchoolCategories.length,
      fallback: true
    })
  }
}
