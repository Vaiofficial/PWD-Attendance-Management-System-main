'use client'

import { DashboardStats } from '@/components/dashboard/dashboard-stats'
import { BiometricDeviceManagement } from '@/components/dashboard/attendance-heatmap'
import { SchoolsGrid } from '@/components/dashboard/schools-grid'
import { LiveFeed } from '@/components/dashboard/live-feed'
import { SearchFilter } from '@/components/search/search-filter'
import { useEffect, useState } from 'react'
import { DashboardSkeleton } from '@/components/ui/kpi-skeleton'

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('🔄 Fetching consolidated KPI data...')
        const response = await fetch('/api/dashboard/consolidated')
        const result = await response.json()
        
        if (result.success && result.data) {
          // Transform the consolidated data to match the expected format
          const transformedData = {
            schools: result.data.basic.schools,
            students: result.data.basic.students,
            staff: result.data.basic.staff,
            devices: result.data.basic.devices,
            attendance: result.data.basic.attendance,
            schoolsList: result.data.rawData.schoolsList,
            studentsList: result.data.rawData.studentsList,
            staffList: result.data.rawData.staffList,
            devicesList: result.data.rawData.devicesList,
            deviceStats: result.data.comprehensive.deviceStats,
            aggregates: result.data.aggregates,
            // Include operational and comprehensive data for components that need it
            operational: result.data.operational,
            comprehensive: result.data.comprehensive,
            metadata: result.data.metadata
          }
          setDashboardData(transformedData)
          console.log('✅ Consolidated KPI data loaded successfully')
        } else {
          throw new Error(result.error || 'Failed to fetch data')
        }
      } catch (error) {
        console.error('Error fetching consolidated dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleSearch = (query: string) => {
    console.log('Search query:', query)
    // Implement search functionality
  }

  const handleFilterChange = (filters: any) => {
    console.log('Filters changed:', filters)
    // Update dashboard data based on filters
    setDashboardData(prevData => ({
      ...prevData,
      // Apply filters to the data
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
                PwDs Attendance System
              </h1>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-2">
                Real-time monitoring across {loading ? 'loading...' : (dashboardData?.schools || 928)} schools in Maharashtra
              </p>
            </div>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="mb-6">
          <SearchFilter 
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            placeholder="Search schools, students, or reports..."
            showFilters={true}
          />
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : dashboardData && (
          <>
            {/* Stats Overview */}
            <DashboardStats 
              schools={dashboardData.schools}
              students={dashboardData.students}
              staff={dashboardData.staff}
              devices={dashboardData.devices}
              attendance={dashboardData.attendance}
            />

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 mt-6 sm:mt-8">
              {/* Left Column - Biometric Device Management */}
              <div className="lg:col-span-2">
                <BiometricDeviceManagement devices={dashboardData.devicesList} stats={dashboardData.deviceStats} />
              </div>
              
              {/* Right Column - Live Feed */}
              <div>
                <LiveFeed />
              </div>
            </div>

            {/* Schools Grid */}
            <div className="mt-6 sm:mt-8">
              <SchoolsGrid schools={dashboardData.schoolsList} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
