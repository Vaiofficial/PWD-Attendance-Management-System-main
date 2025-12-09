'use client'

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { DashboardSkeleton } from '@/components/ui/kpi-skeleton'
import { TrendingUp, TrendingDown, Users, School, Activity, MapPin, BookOpen, GraduationCap, Shield, Heart } from 'lucide-react'
import { SearchFilter } from '@/components/search/search-filter'

// School Dashboard Components
import {
  PWDMasterDashboard,
  HumanCapitalKPIs,
  SchoolCategoryKPIs,
  InfrastructureKPIs,
  AcademicOutcomesKPIs,
  GovernanceKPIs,
  WelfareProgramsKPIs,
  useDashboardMetrics
} from '@/components/dashboard/pwd-dashboard-kpis-v2'

import {
  PWDChartsCollection,
  AttendanceByDisabilityChart,
  EnrollmentByDisabilityChart,
  CWSNDetailedStatsChart,
  LearningOutcomesRadarChart,
  VocationalOutcomesChart,
  DropoutAnalysisChart,
  MonthlyAttendanceTrendsChart,
  GrantUtilizationChart,
  SocialCategoryDistributionChart
} from '@/components/dashboard/pwd-charts'

import {
  RegistrationMasterDashboard,
  RegistrationCertificationKPIs,
  OrganizationTypeKPIs,
  ApprovalStatusKPIs,
  StudentCapacityKPIs,
  CertificateExpiryChart,
  DistrictRegistrationStatus
} from '@/components/dashboard/pwd-registration-kpis'
import { useRegistrationData } from '@/hooks/use-registration-data'
import { useStudentData } from '@/hooks/use-student-data'
import { useInfrastructureData } from '@/hooks/use-infrastructure-data'
import { useGovernanceData } from '@/hooks/use-governance-data'
import { useFilteredDashboard } from '@/hooks/use-filtered-dashboard'

import {
  OperationalMasterDashboard,
  CalculatedRatioKPIs,
  SchoolManagementKPIs,
  StaffingHRKPIs,
  StudentEnrollmentKPIs,
  InfrastructureFinancialKPIs,
  RatioComparisonChart,
  StaffingDistributionChart,
  InfrastructureGapChart
} from '@/components/dashboard/pwd-operational-kpis'

// School-specific dummy data
const SCHOOL_DEMO_DATA = {
  schools: 1,
  students: 150,
  staff: 12,
  devices: 1,
  attendance: 92.5,
  comprehensive: {
    schoolTypeCounts: {
      total: 1,
      blind: 0,
      hearing: 45,
      orthopedic: 35,
      intellectual: 40,
      multiple: 30
    },
    schoolCategoryCounts: {
      total: 1,
      prePrimary: 0,
      primary: 1,
      upperPrimary: 0,
      secondary: 0,
      higherSecondary: 0
    },
    studentDisabilityBreakdown: [
      { disability: 'Hearing Impaired', count: 45, percentage: 30.0 },
      { disability: 'Orthopedic', count: 35, percentage: 23.3 },
      { disability: 'Intellectual', count: 40, percentage: 26.7 },
      { disability: 'Multiple Disabilities', count: 30, percentage: 20.0 }
    ]
  },
  aggregates: {
    registration: {
      totalOrganizations: 1,
      validRegistrations: 1,
      expiringSoon: 0,
      expiredCertificates: 0,
      permanentApprovals: 1,
      temporaryApprovals: 0,
      studentCapacity: 200,
      withRestrictions: 0
    }
  }
}

// School-specific KPI components
function SchoolSystemIntegrityKPIs({ metrics, isLoading, error }: { metrics?: any; isLoading?: boolean; error?: string | null } = {}) {
  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return (
      <div className="space-y-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading System Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
        </div>
      </div>
    )
  }

  const data = metrics || SCHOOL_DEMO_DATA

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          School System Integrity & Compliance
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Real-time monitoring and compliance metrics for this school
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Attendance Uptake</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.attendance || 92.5}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Target: 95% | Current: {data.attendance || 92.5}%
                </p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Real-time Sync Success</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">100%</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Biometric devices syncing
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Device Status</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.devices || 1}/{data.devices || 1}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Biometric devices active
                </p>
              </div>
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SchoolHumanCapitalKPIs({ metrics, isLoading, error }: { metrics?: any; isLoading?: boolean; error?: string | null } = {}) {
  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return (
      <div className="space-y-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Human Capital Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
        </div>
      </div>
    )
  }

  const data = metrics || SCHOOL_DEMO_DATA

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          School Human Capital: Students & Staff
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Student enrollment and staff composition for this school
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total PwD Students</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.students || 150}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Enrolled in this school
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Staff</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.staff || 12}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Teaching + Non-teaching
                </p>
              </div>
              <GraduationCap className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Student-Teacher Ratio</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {Math.round((data.students || 150) / (data.staff || 12))}:1
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Ideal: 15:1
                </p>
              </div>
              <BookOpen className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Attendance Rate</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.attendance || 92.5}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Monthly average
                </p>
              </div>
              <Activity className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disability Breakdown */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Student Disability Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.comprehensive?.studentDisabilityBreakdown?.map((item: any, index: number) => (
            <Card key={index} className="border-l-4 border-l-indigo-500">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {item.count}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {item.disability}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {item.percentage}% of total
                  </p>
                </div>
              </CardContent>
            </Card>
          )) || []}
        </div>
      </div>
    </div>
  )
}

export default function SchoolDashboardPage() {
  const [currentTime, setCurrentTime] = useState<string>('')
  const [isClient, setIsClient] = useState(false)
  const [filters, setFilters] = useState<{
    districts: number[]
    schoolTypes: number[]
    schoolCategories: number[]
  }>({
    districts: [],
    schoolTypes: [],
    schoolCategories: []
  })
  const { metrics, isLoading } = useDashboardMetrics()
  const { data: filteredData, isLoading: isFilteredLoading, error: filteredError } = useFilteredDashboard(filters)

  // Debug logging for filter state
  console.log('🔍 SchoolDashboardPage filter state:', {
    filters,
    hasFilteredData: !!filteredData,
    isFilteredLoading,
    filteredError
  })

  // Memoize the filter change handler to prevent infinite loops
  const handleFiltersChange = useCallback((newFilters: {
    districts: number[]
    schoolTypes: number[]
    schoolCategories: number[]
  }) => {
    console.log('🔍 SchoolDashboardPage handleFiltersChange called:', newFilters)
    console.log('🔍 Filter counts:', {
      districts: newFilters.districts.length,
      schoolTypes: newFilters.schoolTypes.length,
      schoolCategories: newFilters.schoolCategories.length
    })
    console.log('🔍 Setting filters state to:', newFilters)
    setFilters(newFilters)
  }, [])

  const handleSearch = useCallback((query: string) => {
    console.log('🔍 School search query:', query)
  }, [])

  // Use school-specific demo data
  const schoolMetrics = useMemo(() => ({
    ...SCHOOL_DEMO_DATA,
    ...metrics,
    ...filteredData
  }), [metrics, filteredData])

  useEffect(() => {
    setIsClient(true)
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }))
    }
    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  if (!isClient) {
    return <DashboardSkeleton />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                School Dashboard
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Individual School Performance Metrics | Academic Year 2025-26
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Last updated: {currentTime}
              </p>
            </div>
          </div>

          {/* Search and Filter Section */}
          <SearchFilter 
            onSearch={handleSearch}
            onFilterChange={handleFiltersChange}
            placeholder="Search students, staff, or reports..."
            showFilters={true}
          />

        </div>

        {/* Tabbed Interface for Different Views */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
            <TabsTrigger value="academics">Academics</TabsTrigger>
            <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Overview Tab - School KPIs */}
          <TabsContent value="overview" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <div className="space-y-8">
                <SchoolSystemIntegrityKPIs metrics={schoolMetrics} isLoading={isLoading} error={null} />
                <SchoolHumanCapitalKPIs metrics={schoolMetrics} isLoading={isLoading} error={null} />
              </div>
            </Suspense>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <div className="space-y-6">
                <div className="mb-6">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Student Management
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    Student enrollment, attendance, and performance metrics
                  </p>
                </div>
                <SchoolHumanCapitalKPIs metrics={schoolMetrics} isLoading={isLoading} error={null} />
              </div>
            </Suspense>
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <div className="space-y-6">
                <div className="mb-6">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Staff Management
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    Staff composition, qualifications, and performance
                  </p>
                </div>
                <Card>
                  <CardContent className="p-6">
                    <p className="text-center text-gray-500">Staff management features coming soon...</p>
                  </CardContent>
                </Card>
              </div>
            </Suspense>
          </TabsContent>

          {/* Academics Tab */}
          <TabsContent value="academics" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <div className="space-y-6">
                <div className="mb-6">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    Academic Performance
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    Learning outcomes, assessments, and academic progress
                  </p>
                </div>
                <Card>
                  <CardContent className="p-6">
                    <p className="text-center text-gray-500">Academic performance features coming soon...</p>
                  </CardContent>
                </Card>
              </div>
            </Suspense>
          </TabsContent>

          {/* Infrastructure Tab */}
          <TabsContent value="infrastructure" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <div className="space-y-6">
                <div className="mb-6">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    School Infrastructure
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    Facilities, accessibility, and infrastructure compliance
                  </p>
                </div>
                <Card>
                  <CardContent className="p-6">
                    <p className="text-center text-gray-500">Infrastructure features coming soon...</p>
                  </CardContent>
                </Card>
              </div>
            </Suspense>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <div className="space-y-6">
                <div className="mb-6">
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    School Reports
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    Generate and download school-specific reports
                  </p>
                </div>
                <Card>
                  <CardContent className="p-6">
                    <p className="text-center text-gray-500">Reporting features coming soon...</p>
                  </CardContent>
                </Card>
              </div>
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
