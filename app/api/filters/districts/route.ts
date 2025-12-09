import { NextRequest, NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

export async function GET(request: NextRequest) {
  try {
    console.log('🌍 Fetching districts from Directus...')
    
    // Fetch districts from Directus
    const districtsResponse = await directusGet<{ data: any[] }>('/items/Districts?fields=id,district_name,division,state,is_active&filter[is_active][_eq]=true')
    const districts = districtsResponse.data || []
    
    console.log('🌍 Fetched districts:', districts.length)
    
    // Transform data for frontend
    const filterOptions = districts.map(district => ({
      id: district.id,
      name: district.district_name,
      division: district.division,
      state: district.state,
      isActive: district.is_active
    }))
    
    return NextResponse.json({
      success: true,
      data: filterOptions,
      count: filterOptions.length
    })
    
  } catch (error) {
    console.error('❌ Error fetching districts:', error)
    
    // Fallback data
    const fallbackDistricts = [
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
    ]
    
    return NextResponse.json({
      success: true,
      data: fallbackDistricts,
      count: fallbackDistricts.length,
      fallback: true
    })
  }
}
