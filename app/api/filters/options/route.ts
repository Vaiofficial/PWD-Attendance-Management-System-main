import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Fetching all filter options from Directus...')
    
    // Fetch all filter options in parallel with error handling per request
    let districtsResponse: { data: any[] }
    let schoolTypesResponse: { data: any[] }
    let schoolCategoriesResponse: { data: any[] }
    
    try {
      districtsResponse = await directusGet<{ data: any[] }>('/items/Districts?fields=district_id,district_name,division,state,is_active&filter[is_active][_eq]=true')
    } catch (districtError) {
      console.warn('⚠️ Error fetching districts with district_id, trying alternative fields:', districtError)
      try {
        districtsResponse = await directusGet<{ data: any[] }>('/items/Districts?fields=*,is_active&filter[is_active][_eq]=true')
      } catch (fallbackError) {
        console.error('❌ Failed to fetch districts, will use fallback data')
        districtsResponse = { data: [] }
      }
    }
    
    try {
      schoolTypesResponse = await directusGet<{ data: any[] }>('/items/School_Types?fields=id,name')
    } catch (schoolTypeError) {
      console.warn('⚠️ Error fetching school types, will use fallback data:', schoolTypeError)
      schoolTypesResponse = { data: [] }
    }
    
    try {
      schoolCategoriesResponse = await directusGet<{ data: any[] }>('/items/school_categories?fields=id,broad_category,category_code')
    } catch (categoryError) {
      console.warn('⚠️ Error fetching school categories, will use fallback data:', categoryError)
      schoolCategoriesResponse = { data: [] }
    }
    
    const districts = districtsResponse.data || []
    const schoolTypes = schoolTypesResponse.data || []
    const schoolCategories = schoolCategoriesResponse.data || []
    
    console.log('🔍 Fetched filter options:', {
      districts: districts.length,
      schoolTypes: schoolTypes.length,
      schoolCategories: schoolCategories.length
    })
    
    // Transform data for frontend
    const filterOptions = {
      districts: districts.map(district => ({
        id: district.district_id || district.id, // Handle both field names
        name: district.district_name,
        division: district.division,
        state: district.state,
        isActive: district.is_active
      })),
      schoolTypes: schoolTypes.map(type => ({
        id: type.id,
        name: type.name
      })),
      schoolCategories: schoolCategories.map(category => ({
        id: category.id,
        name: category.broad_category,
        code: category.category_code
      }))
    }
    
    return NextResponse.json({
      success: true,
      data: filterOptions,
      counts: {
        districts: filterOptions.districts.length,
        schoolTypes: filterOptions.schoolTypes.length,
        schoolCategories: filterOptions.schoolCategories.length
      }
    })
    
  } catch (error) {
    console.error('❌ Error fetching filter options:', error)
    
    // Fallback data
    const fallbackOptions = {
      districts: [
        { id: 1, name: 'Thane', division: 'Konkan', state: 'Maharashtra', isActive: true },
        { id: 2, name: 'Mumbai Suburban', division: 'Konkan', state: 'Maharashtra', isActive: true },
        { id: 3, name: 'Pune', division: 'Western', state: 'Maharashtra', isActive: true },
        { id: 4, name: 'Jalgaon', division: 'Northern', state: 'Maharashtra', isActive: true },
        { id: 5, name: 'Ahilyanagar', division: 'Central', state: 'Maharashtra', isActive: true },
        { id: 6, name: 'Solapur', division: 'Central', state: 'Maharashtra', isActive: true },
        { id: 7, name: 'Nashik', division: 'Northern', state: 'Maharashtra', isActive: true },
        { id: 8, name: 'Nagpur', division: 'Vidarbha', state: 'Maharashtra', isActive: true },
        { id: 9, name: 'Kolhapur', division: 'Southern', state: 'Maharashtra', isActive: true },
        { id: 10, name: 'Chhatrapati Sambhajinagar', division: 'Marathwada', state: 'Maharashtra', isActive: true }
      ],
      schoolTypes: [
        { id: 2, name: 'Blind' },
        { id: 3, name: 'Locomotary Disabled' },
        { id: 4, name: 'Mentally Impaired' },
        { id: 5, name: 'Aided Blind' },
        { id: 6, name: 'Hearing Impaired' },
        { id: 7, name: 'Aided Locomotary' },
        { id: 8, name: 'Aided Intellectual' }
      ],
      schoolCategories: [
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
    }
    
    return NextResponse.json({
      success: true,
      data: fallbackOptions,
      counts: {
        districts: fallbackOptions.districts.length,
        schoolTypes: fallbackOptions.schoolTypes.length,
        schoolCategories: fallbackOptions.schoolCategories.length
      },
      fallback: true
    })
  }
}
