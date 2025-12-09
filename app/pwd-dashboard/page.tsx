'use client'

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { DashboardSkeleton } from '@/components/ui/kpi-skeleton'
import { TrendingUp, TrendingDown, Users, School, Activity, MapPin } from 'lucide-react'
import { SearchFilter } from '@/components/search/search-filter'

// PWD Dashboard Components (V2 - with accurate data and skeleton loaders)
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
import { fi } from 'date-fns/locale'

// Registration Tab Content Component
function RegistrationTabContent({ filters }: { filters: any }) {

  // console.log('🏷️ RegistrationTabContent called with filters:', filters);

  const { data: registrationData, isLoading, error, refresh } = useRegistrationData(filters)
  
  // Create a mock metrics object with the registration data
  const mockMetrics = registrationData ? {
    aggregates: {
      registration: registrationData
    }
  } : null

  if (error) {
    return (
      <div className="space-y-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Registration Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={refresh}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <RegistrationMasterDashboard 
      metrics={mockMetrics} 
      isLoading={isLoading} 
    />
  )
}

// Students Tab Content Component
function StudentsTabContent({ filters }: { filters: any }) {

  console.log('🏷️ StudentsTabContent page called with filters:', filters);

  const { data: studentData, isLoading, error, refresh } = useStudentData(filters)
  
  if (error) {
    return (
      <div className="space-y-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Student Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={refresh}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Student Management & Analytics
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Comprehensive student data and disability-specific analytics
        </p>
      </div>

      {/* Student KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-3xl font-bold text-gray-900">{studentData?.totalStudents || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Boys</p>
              <p className="text-3xl font-bold text-gray-900">{studentData?.maleStudents || 0}</p>
              <p className="text-sm text-gray-500">
                {studentData?.totalStudents ? Math.round(((studentData.maleStudents / studentData.totalStudents) * 100) * 10) / 10 : 0}% of total
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Girls</p>
              <p className="text-3xl font-bold text-gray-900">{studentData?.femaleStudents || 0}</p>
              <p className="text-sm text-gray-500">
                {studentData?.totalStudents ? Math.round(((studentData.femaleStudents / studentData.totalStudents) * 100) * 10) / 10 : 0}% of total
              </p>
            </div>
            <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnrollmentByDisabilityChart />
        <AttendanceByDisabilityChart />
      </div>

      <CWSNDetailedStatsChart />
    </div>
  )
}

// Infrastructure Tab Content Component
function InfrastructureTabContent({ filters }: { filters: any }) {

  console.log('🏷️ InfrastructureTabContent page called with filters:', filters);

  const { data: infrastructureData, isLoading, error, refresh } = useInfrastructureData(filters)
  
  if (error) {
    return (
      <div className="space-y-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Infrastructure Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={refresh}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Infrastructure & Accessibility
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          School infrastructure compliance and accessibility metrics
        </p>
      </div>

      {/* Infrastructure KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">PWD Infrastructure Compliance</p>
              <p className="text-3xl font-bold text-gray-900">{infrastructureData?.pwdInfrastructureComplianceScore || 0}%</p>
              <p className="text-sm text-gray-500">{infrastructureData?.schoolsNeedUpgrades || 0} schools need upgrades</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Schools with Electricity</p>
              <p className="text-3xl font-bold text-gray-900">{infrastructureData?.schoolsWithElectricity || 0}</p>
              <p className="text-sm text-gray-500">{infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithElectricity / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}% of total</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Schools with Internet</p>
              <p className="text-3xl font-bold text-gray-900">{infrastructureData?.schoolsWithInternet || 0}</p>
              <p className="text-sm text-gray-500">{infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithInternet / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}% of total</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ramps & Accessibility</p>
              <p className="text-3xl font-bold text-gray-900">{infrastructureData?.schoolsWithRamps || 0}</p>
              <p className="text-sm text-gray-500">{infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithRamps / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}% of total</p>
            </div>
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">CWSN-Friendly Toilets</p>
              <p className="text-3xl font-bold text-gray-900">{infrastructureData?.schoolsWithCWSNToilets || 0}</p>
              <p className="text-sm text-gray-500">{infrastructureData?.totalBoysCWSNToilets || 0} boys, {infrastructureData?.totalGirlsCWSNToilets || 0} girls</p>
            </div>
            <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Library Facilities</p>
              <p className="text-3xl font-bold text-gray-900">{infrastructureData?.schoolsWithLibrary || 0}</p>
              <p className="text-sm text-gray-500">{infrastructureData?.totalLibraryBooks || 0} total books</p>
            </div>
            <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Infrastructure Compliance Details */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-xl font-bold mb-4">Infrastructure Compliance Details</h3>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-4 p-3 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg">
            <span className="text-blue-900">Ramps with Handrails</span>
            <span className="text-right font-medium text-blue-900">
              {infrastructureData?.schoolsWithHandrails || 0} / {infrastructureData?.totalSchools || 0} 
              ({infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithHandrails / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}%)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 p-3 bg-gradient-to-r from-green-100 to-green-200 rounded-lg">
            <span className="text-green-900">CWSN-Friendly Toilets</span>
            <span className="text-right font-medium text-green-900">
              {infrastructureData?.schoolsWithCWSNToilets || 0} / {infrastructureData?.totalSchools || 0} 
              ({infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithCWSNToilets / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}%)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 p-3 bg-gradient-to-r from-purple-100 to-purple-200 rounded-lg">
            <span className="text-purple-900">Schools with Electricity</span>
            <span className="text-right font-medium text-purple-900">
              {infrastructureData?.schoolsWithElectricity || 0} / {infrastructureData?.totalSchools || 0} 
              ({infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithElectricity / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}%)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 p-3 bg-gradient-to-r from-orange-100 to-orange-200 rounded-lg">
            <span className="text-orange-900">Schools with Internet</span>
            <span className="text-right font-medium text-orange-900">
              {infrastructureData?.schoolsWithInternet || 0} / {infrastructureData?.totalSchools || 0} 
              ({infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithInternet / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}%)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 p-3 bg-gradient-to-r from-cyan-100 to-cyan-200 rounded-lg">
            <span className="text-cyan-900">Library Facilities</span>
            <span className="text-right font-medium text-cyan-900">
              {infrastructureData?.schoolsWithLibrary || 0} / {infrastructureData?.totalSchools || 0} 
              ({infrastructureData?.totalSchools ? Math.round(((infrastructureData.schoolsWithLibrary / infrastructureData.totalSchools) * 100) * 10) / 10 : 0}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Governance Tab Content Component
function GovernanceTabContent({ filters }: { filters: any }) {

  console.log('🏷️ GovernanceTabContent page called with filters:', filters);

  const { data: governanceData, isLoading, error, refresh } = useGovernanceData(filters)

  console.log('🏷️ GovernanceTabContent governanceData:', governanceData);
  
  if (error) {
    return (
      <div className="space-y-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Governance Data</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={refresh}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Governance & Efficiency
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Financial management, staff efficiency, and system compliance metrics
        </p>
      </div>

      {/* Governance KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Grant Utilization Efficiency</p>
              <p className="text-3xl font-bold text-gray-900">{governanceData?.utilizationPercentage || 0}%</p>
              <p className="text-sm text-gray-500">
                ₹{((governanceData?.totalExpenditure || 0) / 100000).toFixed(1)}L of ₹{((governanceData?.totalGrantsReceived || 0) / 100000).toFixed(1)}L
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Teacher Qualification Rate</p>
              <p className="text-3xl font-bold text-gray-900">{governanceData?.qualificationRate || 0}%</p>
              <p className="text-sm text-gray-500">
                {governanceData?.qualifiedTeachers || 0} of {governanceData?.teachingStaff || 0} teachers
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Device Uptime</p>
              <p className="text-3xl font-bold text-gray-900">{governanceData?.uptimePercentage || 0}%</p>
              <p className="text-sm text-gray-500">
                {governanceData?.offlineDevices || 0} offline devices
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Schools</p>
              <p className="text-3xl font-bold text-gray-900">{governanceData?.activeSchools || 0}</p>
              <p className="text-sm text-gray-500">
                {governanceData?.schoolsWithIssues || 0} with issues
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <School className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">AEBAS Integration</p>
              <p className="text-3xl font-bold text-gray-900">{governanceData?.aebasIntegrationRate || 0}%</p>
              <p className="text-sm text-gray-500">
                {governanceData?.aebasIntegratedSchools || 0} schools integrated
              </p>
            </div>
            <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">System Compliance</p>
              <p className="text-3xl font-bold text-gray-900">{governanceData?.systemComplianceRate || 0}%</p>
              <p className="text-sm text-gray-500">
                {governanceData?.compliantSchools || 0} compliant schools
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Additional Governance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4">Field Operations</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Average Response Time</span>
              <span className="font-medium">{governanceData?.averageResponseTime || 0}h</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">High-Coverage Districts</span>
              <span className="font-medium">{governanceData?.highCoverageDistricts || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Devices</span>
              <span className="font-medium">{governanceData?.totalDevices || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4">SMC Compliance</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Compliance Rate</span>
              <span className="font-medium">{governanceData?.smcComplianceRate || 0}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Compliant Schools</span>
              <span className="font-medium">{governanceData?.smcCompliantSchools || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avg Meetings/Year</span>
              <span className="font-medium">{governanceData?.averageSMCmeetings || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Metadata moved to layout or removed since this is now a client component

// DashboardSkeleton is now imported from kpi-skeleton component

export default function PWDDashboardPage() {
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
  // console.log('🔍 PWDDashboardPage filter state:', {
  //   filters,
  //   hasFilteredData: !!filteredData,
  //   isFilteredLoading,
  //   filteredError
  // })

  // Memoize the filter change handler to prevent infinite loops
  const handleFiltersChange = useCallback((newFilters: {
    districts: number[]
    schoolTypes: number[]
    schoolCategories: number[]
  }) => {
    // console.log('🔍 PWDDashboardPage handleFiltersChange called:', newFilters)
    // console.log('🔍 Filter counts:', {
    //   districts: newFilters.districts.length,
    //   schoolTypes: newFilters.schoolTypes.length,
    //   schoolCategories: newFilters.schoolCategories.length
    // })
    // console.log('🔍 Setting filters state to:', newFilters)
    setFilters(newFilters)
  }, [])

  const studentDisabilityData = useMemo(() => {
    const aggregates = metrics?.aggregates?.studentDisabilities
    if (!aggregates || aggregates.length === 0) {
      return {
        enrollment: [] as Array<{ disability: string; boys: number; girls: number }>,
        attendance: [] as Array<{ disability: string; attendance: number; target?: number }>,
        detailed: [] as Array<{ type: string; boys: number; girls: number; total: number; assistive?: number; attendance?: number }>
      }
    }

    const enrollment = aggregates.map((entry) => ({
      disability: entry.disability || 'Unknown',
      boys: entry.male ?? 0,
      girls: entry.female ?? 0
    }))

    const attendance = aggregates
      .filter((entry) => entry.attendanceRate != null)
      .map((entry) => ({
        disability: entry.disability || 'Unknown',
        attendance: entry.attendanceRate ?? 0,
        target: 90
      }))

    const detailed = aggregates.map((entry) => ({
      type: entry.disability || 'Unknown',
      boys: entry.male ?? 0,
      girls: entry.female ?? 0,
      total: entry.total ?? 0,
      assistive: undefined,
      attendance: entry.attendanceRate ?? undefined
    }))

    return {
      enrollment,
      attendance,
      detailed
    }
  }, [metrics?.aggregates?.studentDisabilities])

  useEffect(() => {
    setIsClient(true)
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleString('en-IN'))
    }
    updateTime()
    const interval = setInterval(updateTime, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  const handleSearch = (query: string) => {
    // console.log('Search query:', query)
    // Implement search functionality
  }

  const handleFilterChange = (filters: any) => {
    // console.log('Filters changed:', filters)
    // Update filters state to trigger filtered data fetch
    setFilters(filters)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-[#fbac1b] to-amber-500 text-black rounded-lg p-6 shadow-lg">
          <h1 className="text-4xl font-bold mb-2">
            PWD School Management System
          </h1>
          <p className="text-lg opacity-90">
            Maharashtra - Aadhaar Enabled Biometric Attendance System (AEBAS)
          </p>
          <p className="text-sm opacity-75 mt-2">
            Academic Year 2025-26 | Real-time Dashboard
          </p>
        </div>

        {/* Search and Filter Section */}
        <SearchFilter 
          onSearch={handleSearch}
          onFilterChange={handleFiltersChange}
          placeholder="Search schools, students, or reports..."
          showFilters={true}
        />


        {/* Tabbed Interface for Different Views */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="operational">Operational</TabsTrigger>
            <TabsTrigger value="registration">Registration</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
            <TabsTrigger value="governance">Governance</TabsTrigger>
            {/* <TabsTrigger value="charts">Charts</TabsTrigger> */}
          </TabsList>

          {/* Overview Tab - All KPIs */}
          <TabsContent value="overview" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <PWDMasterDashboard 
                filteredData={filteredData}
                isFilteredLoading={isFilteredLoading}
                filteredError={filteredError}
                filters={filters}
              />
            </Suspense>
          </TabsContent>

          {/* Operational Metrics Tab - UDISE+ Numerical Data & Calculated Ratios */}
          <TabsContent value="operational" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <OperationalMasterDashboard filters={filters} />
            </Suspense>
          </TabsContent>

          {/* Registration & Certification Tab */}
          <TabsContent value="registration" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
             <RegistrationTabContent filters={filters} />
            </Suspense>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <StudentsTabContent filters={filters} />
            </Suspense>
          </TabsContent>

          {/* Infrastructure Tab */}
          <TabsContent value="infrastructure" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <InfrastructureTabContent filters={filters} />
            </Suspense>
          </TabsContent>


          {/* Governance Tab */}
          <TabsContent value="governance" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <GovernanceTabContent filters={filters} />
            </Suspense>
          </TabsContent>

          {/* Charts Tab - Hidden */}
          {/* <TabsContent value="charts" className="mt-6">
            <Suspense fallback={<DashboardSkeleton />}>
              <PWDChartsCollection />
            </Suspense>
          </TabsContent> */}
        </Tabs>

        {/* Footer */}
        <Card className="bg-gray-100 dark:bg-gray-800">
          <CardContent className="p-4 text-center text-sm text-gray-600 dark:text-gray-400">
            <p className="font-semibold">PWD School Management System - Maharashtra</p>
            <p className="mt-1">
              Integrated with Aadhaar Enabled Biometric Attendance System (AEBAS)
            </p>
            <p className="mt-1">
              {!isClient ? (
                'Loading system statistics...'
              ) : isLoading ? (
                'Fetching live data...'
              ) : (
                <>
                  Total Schools: {(metrics?.schools || 0).toLocaleString('en-IN')} | Total Students: {(metrics?.students || 0).toLocaleString('en-IN')} | Total Staff: {(metrics?.staff || 0).toLocaleString('en-IN')} | Biometric Devices: {(metrics?.deviceStats?.total || 0).toLocaleString('en-IN')}
                </>
              )}
            </p>
            <p className="mt-2 text-xs">
              Last Updated: {isClient ? currentTime : 'Loading...'} | Auto-refresh: Every 5 minutes
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

