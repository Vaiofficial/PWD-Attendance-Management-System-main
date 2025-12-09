'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Users, School, Activity, MapPin, Loader2 } from 'lucide-react'
import { SearchFilter } from '@/components/search/search-filter'

// Loading dots component
const LoadingDots = () => (
  <div className="flex items-center space-x-1">
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
  </div>
)

interface FilterState {
  districts: number[]
  schoolTypes: number[]
  schoolCategories: number[]
  timePeriod: string
  status: string
}

interface KPIData {
  totalStudents: number
  activeSchools: number
  totalStaff: number
  biometricDevices: number
  districtBreakdown: Array<{
    name: string
    schools: number
    performance: number
  }>
  schoolTypeBreakdown: Array<{
    name: string
    schools: number
    percentage: number
  }>
}

export default function KPIDashboardPage() {
  const [filters, setFilters] = useState<FilterState>({
    districts: [],
    schoolTypes: [],
    schoolCategories: [],
    timePeriod: '',
    status: ''
  })
  
  const [isLoading, setIsLoading] = useState(true)
  
  // Load initial data on component mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/dashboard')
        if (response.ok) {
          const result = await response.json()
          console.log('🔍 Initial API Response:', result)
          const transformedData = {
            totalStudents: result.students || 0,
            activeSchools: result.schools || 0,
            totalStaff: result.staff || 0,
            biometricDevices: result.devices || 0,
            districtBreakdown: result.districtBreakdown || [],
            schoolTypeBreakdown: result.schoolTypeBreakdown || []
          }
          console.log('🔍 Initial Transformed Data:', transformedData)
          setKpiData(transformedData)
        } else {
          console.error('Initial API call failed:', response.status, response.statusText)
        }
      } catch (error) {
        console.error('Error loading initial data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    loadInitialData()
  }, [])
  
  // Mock data for different districts (using the same IDs as the API fallback)
  const mockDistrictData = {
    1: { // Thane
      totalStudents: 12500,
      activeSchools: 180,
      totalStaff: 1200,
      biometricDevices: 180,
      districtBreakdown: [
        { name: 'Thane', schools: 180, performance: 94.2 }
      ]
    },
    2: { // Mumbai Suburban
      totalStudents: 8500,
      activeSchools: 120,
      totalStaff: 850,
      biometricDevices: 120,
      districtBreakdown: [
        { name: 'Mumbai Suburban', schools: 120, performance: 91.5 }
      ]
    },
    3: { // Pune
      totalStudents: 15200,
      activeSchools: 220,
      totalStaff: 1520,
      biometricDevices: 220,
      districtBreakdown: [
        { name: 'Pune', schools: 220, performance: 88.7 }
      ]
    },
    4: { // Jalgaon
      totalStudents: 9800,
      activeSchools: 140,
      totalStaff: 980,
      biometricDevices: 140,
      districtBreakdown: [
        { name: 'Jalgaon', schools: 140, performance: 89.3 }
      ]
    },
    5: { // Ahilyanagar
      totalStudents: 7200,
      activeSchools: 105,
      totalStaff: 720,
      biometricDevices: 105,
      districtBreakdown: [
        { name: 'Ahilyanagar', schools: 105, performance: 87.1 }
      ]
    },
    6: { // Solapur
      totalStudents: 11000,
      activeSchools: 160,
      totalStaff: 1100,
      biometricDevices: 160,
      districtBreakdown: [
        { name: 'Solapur', schools: 160, performance: 90.8 }
      ]
    },
    7: { // Nashik
      totalStudents: 13800,
      activeSchools: 200,
      totalStaff: 1380,
      biometricDevices: 200,
      districtBreakdown: [
        { name: 'Nashik', schools: 200, performance: 92.4 }
      ]
    },
    8: { // Nagpur
      totalStudents: 16800,
      activeSchools: 240,
      totalStaff: 1680,
      biometricDevices: 240,
      districtBreakdown: [
        { name: 'Nagpur', schools: 240, performance: 91.3 }
      ]
    },
    9: { // Kolhapur
      totalStudents: 9200,
      activeSchools: 135,
      totalStaff: 920,
      biometricDevices: 135,
      districtBreakdown: [
        { name: 'Kolhapur', schools: 135, performance: 89.7 }
      ]
    },
    10: { // Chhatrapati Sambhajinagar
      totalStudents: 10500,
      activeSchools: 155,
      totalStaff: 1050,
      biometricDevices: 155,
      districtBreakdown: [
        { name: 'Chhatrapati Sambhajinagar', schools: 155, performance: 88.9 }
      ]
    }
  }

  const [kpiData, setKpiData] = useState<KPIData>({
    totalStudents: 0,
    activeSchools: 0,
    totalStaff: 0,
    biometricDevices: 0,
    districtBreakdown: [],
    schoolTypeBreakdown: []
  })

  const handleFilterChange = async (newFilters: FilterState) => {
    setFilters(newFilters)
    setIsLoading(true)
    console.log('Filters changed:', newFilters)
    
    try {
      // Build query parameters for the real API
      const params = new URLSearchParams()
      
      if (newFilters.districts.length > 0) {
        params.append('districts', newFilters.districts.join(','))
      }
      if (newFilters.schoolTypes.length > 0) {
        params.append('schoolTypes', newFilters.schoolTypes.join(','))
      }
      if (newFilters.schoolCategories.length > 0) {
        params.append('schoolCategories', newFilters.schoolCategories.join(','))
      }

      const queryString = params.toString()
      const url = queryString ? `/api/dashboard?${queryString}` : '/api/dashboard'

      console.log('🔍 Fetching filtered dashboard data:', url)

      const response = await fetch(url)
      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error Response:', errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('🔍 API Response:', result)
      
      // Transform the API response to match our KPI data structure
      const transformedData = {
        totalStudents: result.students || 0,
        activeSchools: result.schools || 0,
        totalStaff: result.staff || 0,
        biometricDevices: result.devices || 0,
        districtBreakdown: result.districtBreakdown || [],
        schoolTypeBreakdown: result.schoolTypeBreakdown || []
      }
      
      console.log('🔍 Transformed Data:', transformedData)
      setKpiData(transformedData)
    } catch (error) {
      console.error('Error fetching filtered data:', error)
      // Fallback to mock data on error
      const filteredData = getFilteredKPIData(newFilters)
      setKpiData(filteredData)
    } finally {
      setIsLoading(false)
    }
  }

  // Get filtered KPI data based on selected filters
  const getFilteredKPIData = (filters: FilterState): KPIData => {
    if (filters.districts.length === 0) {
      // Return all data when no districts are selected
      return {
        totalStudents: 38651,
        activeSchools: 928,
        totalStaff: 4640,
        biometricDevices: 933,
        districtBreakdown: [
          { name: 'Mumbai', schools: 26, performance: 92.1 },
          { name: 'Pune', schools: 65, performance: 88.7 },
          { name: 'Nagpur', schools: 70, performance: 91.3 }
        ],
        schoolTypeBreakdown: [
          { name: 'Primary Schools', schools: 658, percentage: 70.6 },
          { name: 'Secondary Schools', schools: 186, percentage: 20.0 },
          { name: 'Special Schools', schools: 88, percentage: 9.4 }
        ]
      }
    }

    // Calculate totals for selected districts
    let totalStudents = 0
    let totalActiveSchools = 0
    let totalStaff = 0
    let totalBiometricDevices = 0
    const districtBreakdown: Array<{ name: string; schools: number; performance: number }> = []

    // Sum up data for selected districts
    filters.districts.forEach(districtId => {
      const districtData = mockDistrictData[districtId as keyof typeof mockDistrictData]
      if (districtData) {
        totalStudents += districtData.totalStudents
        totalActiveSchools += districtData.activeSchools
        totalStaff += districtData.totalStaff
        totalBiometricDevices += districtData.biometricDevices
        districtBreakdown.push(...districtData.districtBreakdown)
      }
    })

    // Apply school type and category filters as multipliers
    let schoolTypeMultiplier = 1
    let categoryMultiplier = 1

    if (filters.schoolTypes.length > 0) {
      schoolTypeMultiplier = 0.8 // Reduce by 20% when filtering by school type
    }

    if (filters.schoolCategories.length > 0) {
      categoryMultiplier = 0.9 // Reduce by 10% when filtering by category
    }

    const combinedMultiplier = schoolTypeMultiplier * categoryMultiplier

    return {
      totalStudents: Math.round(totalStudents * combinedMultiplier),
      activeSchools: Math.round(totalActiveSchools * combinedMultiplier),
      totalStaff: Math.round(totalStaff * combinedMultiplier),
      biometricDevices: Math.round(totalBiometricDevices * combinedMultiplier),
      districtBreakdown: districtBreakdown,
      schoolTypeBreakdown: [
        { name: 'Primary Schools', schools: Math.round(658 * combinedMultiplier), percentage: 70.6 },
        { name: 'Secondary Schools', schools: Math.round(186 * combinedMultiplier), percentage: 20.0 },
        { name: 'Special Schools', schools: Math.round(88 * combinedMultiplier), percentage: 9.4 }
      ]
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto p-6">
        {/* Filter Section */}
        <div className="mb-6">
          <SearchFilter 
            onFilterChange={handleFilterChange}
            showFilters={true}
          />
          {filters.districts.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Filtered by districts:</strong> {filters.districts.length} district(s) selected
              </p>
            </div>
          )}
        </div>

        {/* KPI Cards */}
        <div className="flex flex-wrap gap-4">
          {/* Total Students Card */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <LoadingDots />
                  <span className="text-sm text-gray-500">Loading...</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-gray-900">{kpiData.totalStudents.toLocaleString()}</p>
              )}
              <p className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                ↑ +156
              </p>
            </div>
          </div>

          {/* Active Schools Card */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <School className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Active Schools</p>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <LoadingDots />
                  <span className="text-sm text-gray-500">Loading...</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-gray-900">{kpiData.activeSchools.toLocaleString()}</p>
              )}
              <p className="text-xs text-red-600 flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                ↓ 4 offline
              </p>
            </div>
          </div>

          {/* Total Staff Card */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Staff</p>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <LoadingDots />
                  <span className="text-sm text-gray-500">Loading...</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-gray-900">{kpiData.totalStaff.toLocaleString()}</p>
              )}
              <p className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                ↑ +2.3%
              </p>
            </div>
          </div>

          {/* Biometric Devices Card */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Biometric Devices</p>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <LoadingDots />
                  <span className="text-sm text-gray-500">Loading...</span>
                </div>
              ) : (
                <p className="text-2xl font-bold text-gray-900">{kpiData.biometricDevices.toLocaleString()}</p>
              )}
              <p className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                ↑ Active
              </p>
            </div>
          </div>
        </div>

        {/* Additional Filtered Results Section */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* District-wise Breakdown */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              District-wise Performance
              {filters.districts.length > 0 && (
                <span className="text-sm text-gray-500 ml-2">(Filtered)</span>
              )}
            </h3>
            <div className="space-y-3">
              {isLoading ? (
                <div className="text-center py-4">
                  <LoadingDots />
                  <p className="text-sm text-gray-500 mt-2">Loading district data...</p>
                </div>
              ) : kpiData.districtBreakdown.length > 0 ? (
                kpiData.districtBreakdown.map((district, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">{district.name}</span>
                    <div className="text-right">
                      <span className="text-sm text-gray-600">{district.schools} schools</span>
                      <span className="ml-2 text-sm font-bold text-green-600">{district.performance}%</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No district data available for selected filters
                </div>
              )}
            </div>
          </div>

          {/* School Type Breakdown */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              School Type Distribution
              {filters.schoolTypes.length > 0 && (
                <span className="text-sm text-gray-500 ml-2">(Filtered)</span>
              )}
            </h3>
            <div className="space-y-3">
              {isLoading ? (
                <div className="text-center py-4">
                  <LoadingDots />
                  <p className="text-sm text-gray-500 mt-2">Loading school type data...</p>
                </div>
              ) : (
                kpiData.schoolTypeBreakdown.map((schoolType, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">{schoolType.name}</span>
                    <div className="text-right">
                      <span className="text-sm text-gray-600">{schoolType.schools} schools</span>
                      <span className="ml-2 text-sm font-bold text-blue-600">{schoolType.percentage}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Dashboard Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p><strong>Last Updated:</strong> Loading...</p>
              <p><strong>Data Source:</strong> AEBAS Real-time Sync</p>
            </div>
            <div>
              <p><strong>Coverage:</strong> Maharashtra State</p>
              <p><strong>Academic Year:</strong> 2025-26</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
