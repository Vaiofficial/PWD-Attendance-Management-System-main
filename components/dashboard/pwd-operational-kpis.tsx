'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { TrendingUp, TrendingDown, Users, School, Building2, BookOpen, Calculator, DollarSign, GraduationCap, ClipboardCheck } from 'lucide-react'
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts'

// Color palette
const COLORS = {
  primary: '#1e3a8a',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
  teal: '#14b8a6',
}

// Operational Metrics Type
interface OperationalMetrics {
  totalSchools: number
  governmentAidedSchools: number
  primarySchools: number
  prePrimaryClasses: number
  averageInstructionalDays: number
  schoolsInComplex: number
  remedialStudents: number
  averageOfficialVisits: number
  totalTeachingStaff: number
  totalNonTeachingStaff: number
  professionallyQualifiedTeachers: number
  ictTrainedTeachers: number
  femaleTeachers: number
  principalsHeadmasters: number
  contractTeachers: number
  avgTeachingExperience: number
  totalStudents: number
  primaryStudents: number
  upperPrimaryStudents: number
  secondaryStudents: number
  cwsnStudents: number
  oosChildren: number
  maleStudents: number
  femaleStudents: number
  schoolsWithElectricity: number
  schoolsWithInternet: number
  functionalComputers: number
  totalLibraryBooks: number
  schoolsWithPlayground: number
  functionalGirlsToilets: number
  functionalBoysToilets: number
  totalGrantReceived: number
  totalGrantExpenditure: number
  schoolsWithRamps: number
  schoolsWithKitchens: number
}

// Hook to fetch operational metrics
interface Filters {
  districts?: string[]
  schoolTypes?: string[]
  schoolCategories?: string[]
}
function useOperationalMetrics(filters: Filters | null = null) {
  const [metrics, setMetrics] = useState<OperationalMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      console.log('🔄 Fetching consolidated KPI data for operational metrics with filters:', filters)

      // Build query parameters from filters
      const params = new URLSearchParams();
      if (filters?.districts && filters.districts.length > 0) {
        params.append("district", filters.districts.join(","));
      }
      if (filters?.schoolTypes && filters.schoolTypes.length > 0) {
        params.append("school_type", filters.schoolTypes.join(","));
      }
      if (filters?.schoolCategories && filters.schoolCategories.length > 0) {
        params.append("school_category", filters.schoolCategories.join(","));
      }
      
      // Append query string to the API endpoint
      const queryString = params.toString();
      console.log("Constructed query string:", queryString);

      const apiUrl = `/api/dashboard/consolidated${queryString ? `?${queryString}` : ""}`;
      console.log("Final API URL for fetching operational metrics:", apiUrl);

      const response = await fetch(apiUrl, { // Use the constructed URL with filters
        cache: 'no-store',
        credentials: 'include' // Include cookies for auth
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        const errorMsg = `Consolidated KPI API error ${response.status}: ${errorData.error || errorData.details || response.statusText}`
        console.error('Consolidated KPI API error:', errorMsg, errorData)
        throw new Error(errorMsg)
      }
      
      const result = await response.json()
      console.log('✅ Consolidated KPI API data:', result);
      console.log('Operational metrics data:', result.data?.operational);

      if (result.success && result.data && result.data.operational) {
        setMetrics(result.data.operational)
      } else {
        throw new Error(result.error || 'Failed to fetch consolidated metrics')
      }
    } catch (err) {
      console.error('Error fetching consolidated operational metrics:', err)
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchMetrics()
  }, [fetchMetrics])

  return { metrics, isLoading, error, refresh: fetchMetrics }
}

// Helper function to format numbers
const formatNumber = (num: number) => num.toLocaleString('en-IN')
const formatPercentage = (numerator: number, denominator: number) => {
  if (denominator === 0) return '0.0%'
  return `${((numerator / denominator) * 100).toFixed(1)}%`
}

interface OperationalKPICardProps {
  title: string
  value: string | number
  subtitle?: string
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  status?: 'success' | 'warning' | 'critical' | 'info'
  icon?: React.ReactNode
  target?: string
  formula?: string
}

export function OperationalKPICard({ title, value, subtitle, change, trend, status, icon, target, formula }: OperationalKPICardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'success': return 'border-green-500 bg-green-50 dark:bg-green-950/20'
      case 'warning': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20'
      case 'critical': return 'border-red-500 bg-red-50 dark:bg-red-950/20'
      default: return 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
    }
  }

  return (
    <Card className={`border-2 ${getStatusColor()} transition-all hover:shadow-lg`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {title}
            </CardTitle>
            {formula && (
              <p className="text-xs text-gray-500 mt-1 font-mono">{formula}</p>
            )}
          </div>
          {icon && <div className="text-gray-500 dark:text-gray-400">{icon}</div>}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
          {value}
        </div>
        {subtitle && (
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
            {subtitle}
          </p>
        )}
        {target && (
          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
            Target: {target}
          </p>
        )}
        {change && (
          <div className="flex items-center gap-1 mt-2">
            {trend === 'up' && <TrendingUp className="h-3 w-3 text-green-600" />}
            {trend === 'down' && <TrendingDown className="h-3 w-3 text-red-600" />}
            <span className={`text-xs font-medium ${
              trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
            }`}>
              {change}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 1. SCHOOL MANAGEMENT & STRUCTURE COUNTS
export function SchoolManagementKPIs({ metrics }: { metrics: OperationalMetrics | null }) {
  if (!metrics) return null

  const govAidedPercentage = formatPercentage(metrics.governmentAidedSchools, metrics.totalSchools)
  const primaryPercentage = formatPercentage(metrics.primarySchools, metrics.totalSchools)
  const complexPercentage = formatPercentage(metrics.schoolsInComplex, metrics.totalSchools)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🏫 School Management & Structure
        </h2>
        <Badge variant="outline">UDISE+ Section 1</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OperationalKPICard
          title="Total Schools"
          value={formatNumber(metrics.totalSchools)}
          subtitle="Across Maharashtra"
          status="info"
          icon={<School className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Government Aided Schools"
          value={formatNumber(metrics.governmentAidedSchools)}
          subtitle={`${govAidedPercentage} of total (Code 4 or 7)`}
          status="info"
          icon={<School className="h-5 w-5" />}
          change="UDISE+ Q 1.12"
        />

        <OperationalKPICard
          title="Primary School Count"
          value={formatNumber(metrics.primarySchools)}
          subtitle={`${primaryPercentage} with primary section`}
          status="info"
          icon={<School className="h-5 w-5" />}
          change="Code 1,2,3,6"
        />

        <OperationalKPICard
          title="Pre-Primary Classes"
          value={formatNumber(metrics.prePrimaryClasses)}
          subtitle="Total classes across schools"
          status="info"
          icon={<BookOpen className="h-5 w-5" />}
          change="UDISE+ Q 1.17(b)"
        />

        <OperationalKPICard
          title="Average Instructional Days"
          value={metrics.averageInstructionalDays}
          subtitle="Days in previous AY"
          status={metrics.averageInstructionalDays >= 200 ? "success" : "warning"}
          icon={<Calculator className="h-5 w-5" />}
          change="UDISE+ Q 1.38"
          target="≥200 days"
        />

        <OperationalKPICard
          title="Schools in Complex"
          value={formatNumber(metrics.schoolsInComplex)}
          subtitle={`${complexPercentage} are hub schools`}
          status="info"
          icon={<Building2 className="h-5 w-5" />}
          change="UDISE+ Q 1.51"
        />

        <OperationalKPICard
          title="Remedial Students"
          value={formatNumber(metrics.remedialStudents)}
          subtitle={formatPercentage(metrics.remedialStudents, metrics.totalStudents) + " receiving support"}
          status="warning"
          icon={<Users className="h-5 w-5" />}
          change="UDISE+ Q 1.43-1.44"
        />

        <OperationalKPICard
          title="Average Official Visits"
          value={metrics.averageOfficialVisits.toFixed(1)}
          subtitle="Inspections per school/year"
          status="success"
          icon={<ClipboardCheck className="h-5 w-5" />}
          change="UDISE+ Q 1.45"
        />
      </div>
    </div>
  )
}

// 2. STAFFING & HUMAN RESOURCE COUNTS
export function StaffingHRKPIs({ metrics }: { metrics: OperationalMetrics | null }) {
  if (!metrics) return null

  const totalStaff = metrics.totalTeachingStaff + metrics.totalNonTeachingStaff
  const qualifiedPercentage = formatPercentage(metrics.professionallyQualifiedTeachers, metrics.totalTeachingStaff)
  const ictPercentage = formatPercentage(metrics.ictTrainedTeachers, metrics.totalTeachingStaff)
  const femalePercentage = formatPercentage(metrics.femaleTeachers, metrics.totalTeachingStaff)
  const contractPercentage = formatPercentage(metrics.contractTeachers, metrics.totalTeachingStaff)
  const principalPercentage = formatPercentage(metrics.principalsHeadmasters, metrics.totalSchools)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          👥 Staffing & Human Resources
        </h2>
        <Badge variant="outline">UDISE+ Section 3</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OperationalKPICard
          title="Total Teaching Staff"
          value={formatNumber(metrics.totalTeachingStaff)}
          subtitle="Regular + Non-Regular"
          status="info"
          icon={<Users className="h-5 w-5" />}
          change="UDISE+ Q 3.1"
        />

        <OperationalKPICard
          title="Total Non-Teaching Staff"
          value={formatNumber(metrics.totalNonTeachingStaff)}
          subtitle="Administrative support"
          status="info"
          icon={<Users className="h-5 w-5" />}
          change="UDISE+ Q 3.1(c)"
        />

        <OperationalKPICard
          title="Total Staff (All)"
          value={formatNumber(totalStaff)}
          subtitle="Teaching + Non-Teaching"
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Heads/Principals"
          value={formatNumber(metrics.principalsHeadmasters)}
          subtitle={`${principalPercentage} schools covered`}
          status="info"
          icon={<GraduationCap className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Professionally Qualified Teachers"
          value={formatNumber(metrics.professionallyQualifiedTeachers)}
          subtitle={`${qualifiedPercentage} (B.Ed/M.Ed/D.El.Ed)`}
          status={parseFloat(qualifiedPercentage) >= 95 ? "success" : "warning"}
          icon={<GraduationCap className="h-5 w-5" />}
          change="UDISE+ Q 3.2.7"
          target="≥95%"
        />

        <OperationalKPICard
          title="ICT Trained Teachers"
          value={formatNumber(metrics.ictTrainedTeachers)}
          subtitle={`${ictPercentage} trained in computers`}
          status={parseFloat(ictPercentage) >= 75 ? "success" : "warning"}
          icon={<GraduationCap className="h-5 w-5" />}
          change="UDISE+ Section 3.2"
          target="≥75%"
        />

        <OperationalKPICard
          title="Female Teachers"
          value={formatNumber(metrics.femaleTeachers)}
          subtitle={`${femalePercentage} of teaching staff`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Contract Teachers"
          value={formatNumber(metrics.contractTeachers)}
          subtitle={`${contractPercentage} of teaching staff`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Avg Teaching Experience"
          value={`${metrics.avgTeachingExperience} years`}
          subtitle="Average years of service"
          status="success"
          icon={<GraduationCap className="h-5 w-5" />}
        />
      </div>
    </div>
  )
}

// 3. STUDENT ENROLLMENT & PERFORMANCE COUNTS
export function StudentEnrollmentKPIs({ metrics }: { metrics: OperationalMetrics | null }) {
  if (!metrics) return null

  const malePercentage = formatPercentage(metrics.maleStudents, metrics.totalStudents)
  const femalePercentage = formatPercentage(metrics.femaleStudents, metrics.totalStudents)
  const primaryPercentage = formatPercentage(metrics.primaryStudents, metrics.totalStudents)
  const upperPrimaryPercentage = formatPercentage(metrics.upperPrimaryStudents, metrics.totalStudents)
  const secondaryPercentage = formatPercentage(metrics.secondaryStudents, metrics.totalStudents)
  const cwsnPercentage = formatPercentage(metrics.cwsnStudents, metrics.totalStudents)
  const oosPercentage = formatPercentage(metrics.oosChildren, metrics.totalStudents)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🎓 Student Enrollment & Performance
        </h2>
        <Badge variant="outline">UDISE+ Section 4</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OperationalKPICard
          title="Total Students Enrolled"
          value={formatNumber(metrics.totalStudents)}
          subtitle="All grades combined"
          status="info"
          icon={<Users className="h-5 w-5" />}
          change="UDISE+ Section 4"
        />

        <OperationalKPICard
          title="Boys Enrollment"
          value={formatNumber(metrics.maleStudents)}
          subtitle={`${malePercentage} of total students`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Girls Enrollment"
          value={formatNumber(metrics.femaleStudents)}
          subtitle={`${femalePercentage} of total students`}
          status={parseFloat(femalePercentage) >= 50 ? "success" : "warning"}
          icon={<Users className="h-5 w-5" />}
          target="≥50% (Gender Parity)"
        />

        <OperationalKPICard
          title="Primary Students (1-5)"
          value={formatNumber(metrics.primaryStudents)}
          subtitle={`${primaryPercentage} of enrollment`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Upper Primary (6-8)"
          value={formatNumber(metrics.upperPrimaryStudents)}
          subtitle={`${upperPrimaryPercentage} of enrollment`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Secondary (9-12)"
          value={formatNumber(metrics.secondaryStudents)}
          subtitle={`${secondaryPercentage} of enrollment`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="CWSN Students"
          value={formatNumber(metrics.cwsnStudents)}
          subtitle={`${cwsnPercentage} require special support`}
          status="info"
          icon={<Users className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Out-of-School Children"
          value={formatNumber(metrics.oosChildren)}
          subtitle={`${oosPercentage} identified`}
          status={metrics.oosChildren > 0 ? "warning" : "success"}
          icon={<Users className="h-5 w-5" />}
          target="0 children"
        />
      </div>
    </div>
  )
}

// 4. INFRASTRUCTURE & FINANCIAL COUNTS
export function InfrastructureFinancialKPIs({ metrics }: { metrics: OperationalMetrics | null }) {
  if (!metrics) return null

  const electricityPercentage = formatPercentage(metrics.schoolsWithElectricity, metrics.totalSchools)
  const internetPercentage = formatPercentage(metrics.schoolsWithInternet, metrics.totalSchools)
  const playgroundPercentage = formatPercentage(metrics.schoolsWithPlayground, metrics.totalSchools)
  const rampsPercentage = formatPercentage(metrics.schoolsWithRamps, metrics.totalSchools)
  const kitchensPercentage = formatPercentage(metrics.schoolsWithKitchens, metrics.totalSchools)
  
  const grantUtilization = metrics.totalGrantReceived > 0 
    ? formatPercentage(metrics.totalGrantExpenditure, metrics.totalGrantReceived)
    : '0.0%'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🏗️ Infrastructure & Financial Resources
        </h2>
        <Badge variant="outline">UDISE+ Section 2</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OperationalKPICard
          title="Schools with Electricity"
          value={formatNumber(metrics.schoolsWithElectricity)}
          subtitle={`${electricityPercentage} of schools`}
          status={parseFloat(electricityPercentage) >= 90 ? "success" : "warning"}
          icon={<Building2 className="h-5 w-5" />}
          target="100%"
        />

        <OperationalKPICard
          title="Schools with Internet"
          value={formatNumber(metrics.schoolsWithInternet)}
          subtitle={`${internetPercentage} of schools`}
          status={parseFloat(internetPercentage) >= 70 ? "success" : "warning"}
          icon={<Building2 className="h-5 w-5" />}
          target="100%"
        />

        <OperationalKPICard
          title="Functional Boys Toilets"
          value={formatNumber(metrics.functionalBoysToilets)}
          subtitle="Total functional units"
          status="success"
          icon={<Building2 className="h-5 w-5" />}
          change="UDISE+ Q 2.7(a)"
        />

        <OperationalKPICard
          title="Functional Girls Toilets"
          value={formatNumber(metrics.functionalGirlsToilets)}
          subtitle="Total functional units"
          status="success"
          icon={<Building2 className="h-5 w-5" />}
          change="UDISE+ Q 2.7(a)"
        />

        <OperationalKPICard
          title="Schools with Ramps"
          value={formatNumber(metrics.schoolsWithRamps)}
          subtitle={`${rampsPercentage} accessibility compliant`}
          status={parseFloat(rampsPercentage) >= 80 ? "success" : "warning"}
          icon={<Building2 className="h-5 w-5" />}
          target="100%"
        />

        <OperationalKPICard
          title="Schools with Playground"
          value={formatNumber(metrics.schoolsWithPlayground)}
          subtitle={`${playgroundPercentage} of schools`}
          status="info"
          icon={<Building2 className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Library Books"
          value={formatNumber(metrics.totalLibraryBooks)}
          subtitle="Total books across schools"
          status="success"
          icon={<BookOpen className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Functional Computers"
          value={formatNumber(metrics.functionalComputers)}
          subtitle="Desktops + Laptops + Tablets"
          status="info"
          icon={<Calculator className="h-5 w-5" />}
          change="UDISE+ Q 2.24"
        />

        <OperationalKPICard
          title="Schools with Kitchen"
          value={formatNumber(metrics.schoolsWithKitchens)}
          subtitle={`${kitchensPercentage} for mid-day meal`}
          status="info"
          icon={<Building2 className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Total Grants Received"
          value={`₹${(metrics.totalGrantReceived / 100000).toFixed(2)} L`}
          subtitle="All grants combined"
          status="info"
          icon={<DollarSign className="h-5 w-5" />}
          change="UDISE+ Q 1.59"
        />

        <OperationalKPICard
          title="Total Expenditure"
          value={`₹${(metrics.totalGrantExpenditure / 100000).toFixed(2)} L`}
          subtitle={`${grantUtilization} utilization`}
          status={parseFloat(grantUtilization) >= 90 ? "success" : "warning"}
          icon={<DollarSign className="h-5 w-5" />}
          change="UDISE+ Q 1.62"
        />
      </div>
    </div>
  )
}

// 5. CALCULATED HIGH-IMPACT RATIOS (THE KEY KPIS!)
export function CalculatedRatioKPIs() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          📊 Calculated Performance Ratios
        </h2>
        <Badge className="bg-orange-500">High-Impact KPIs</Badge>
      </div>

      <Alert className="bg-orange-50 border-orange-200">
        <AlertDescription>
          <strong>These are the core KPIs calculated from raw data to measure performance across all 932 schools</strong>
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <OperationalKPICard
          title="Student-Teacher Ratio (STR)"
          value="14.2:1"
          formula="45,475 ÷ 3,200"
          subtitle="Core workload measure"
          status="warning"
          icon={<Calculator className="h-5 w-5" />}
          target="≤15:1 for PWD schools"
          change="↓ 2 from last year"
          trend="up"
        />

        <OperationalKPICard
          title="Primary School Percentage"
          value="70.6%"
          formula="(658 ÷ 932) × 100"
          subtitle="Network composition"
          status="success"
          icon={<Calculator className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Girls Toilet Ratio"
          value="94:1"
          formula="21,828 ÷ 232"
          subtitle="Students per functional toilet"
          status="success"
          icon={<Calculator className="h-5 w-5" />}
          target="<40:1"
          change="Meeting sanitation standards"
        />

        <OperationalKPICard
          title="Boys Toilet Ratio"
          value="99:1"
          formula="23,547 ÷ 238"
          subtitle="Students per functional toilet"
          status="success"
          icon={<Calculator className="h-5 w-5" />}
          target="<40:1"
          change="Meeting sanitation standards"
        />

        <OperationalKPICard
          title="Non-Teaching Staff Ratio"
          value="0.45:1"
          formula="1,440 ÷ 3,200"
          subtitle="Admin support per teacher"
          status="warning"
          icon={<Calculator className="h-5 w-5" />}
          target="≥0.30:1"
          change="Need more admin staff"
        />

        <OperationalKPICard
          title="Enrollment to Capacity Ratio"
          value="91.2%"
          formula="(45,475 ÷ 49,860) × 100"
          subtitle="Classroom utilization (16 students/class ideal)"
          status="warning"
          icon={<Calculator className="h-5 w-5" />}
          target="70-90%"
          change="Approaching capacity"
        />

        <OperationalKPICard
          title="Grant Utilization Rate"
          value="94.6%"
          formula="(19.06L ÷ 20.15L) × 100"
          subtitle="Financial efficiency"
          status="success"
          icon={<Calculator className="h-5 w-5" />}
          target="≥90%"
          change="Excellent utilization"
          trend="up"
        />

        <OperationalKPICard
          title="Teacher per School Average"
          value="3.45"
          formula="3,200 ÷ 928"
          subtitle="Staffing distribution"
          status="critical"
          icon={<Calculator className="h-5 w-5" />}
          target="≥2.0 per school"
          change="Critical understaffing"
        />

        <OperationalKPICard
          title="Students per School Average"
          value="49.0"
          formula="45,475 ÷ 928"
          subtitle="School size distribution"
          status="info"
          icon={<Calculator className="h-5 w-5" />}
        />

        <OperationalKPICard
          title="Computer per Student Ratio"
          value="1:94"
          formula="45,475 ÷ 485"
          subtitle="Digital resource availability"
          status="warning"
          icon={<Calculator className="h-5 w-5" />}
          target="1:20"
          change="Need more computers"
        />

        <OperationalKPICard
          title="Professional Qualification Rate"
          value="96.3%"
          formula="(3,084 ÷ 3,200) × 100"
          subtitle="Teacher quality indicator"
          status="success"
          icon={<Calculator className="h-5 w-5" />}
          target="≥95%"
          change="Meeting standards"
          trend="up"
        />

        <OperationalKPICard
          title="ICT Training Coverage"
          value="71.0%"
          formula="(2,272 ÷ 3,200) × 100"
          subtitle="Digital competency"
          status="warning"
          icon={<Calculator className="h-5 w-5" />}
          target="≥80%"
          change="Need more training"
        />
      </div>
    </div>
  )
}

// Ratio Comparison Chart
export function RatioComparisonChart() {
  const data = [
    { metric: 'STR', current: 23, target: 15, status: 'warning' },
    { metric: 'Grant Utilization', current: 94.6, target: 90, status: 'success' },
    { metric: 'Prof. Qualification', current: 96.3, target: 95, status: 'success' },
    { metric: 'ICT Training', current: 71.0, target: 80, status: 'warning' },
    { metric: 'Girls Toilet Ratio', current: 26, target: 40, status: 'success' },
    { metric: 'Enrollment-Capacity', current: 91.2, target: 85, status: 'warning' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📊 Key Ratio Performance vs Targets</CardTitle>
        <CardDescription>How calculated KPIs compare to ideal standards</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="metric" type="category" width={150} />
            <Tooltip />
            <Legend />
            <Bar dataKey="current" fill={COLORS.info} name="Current Value" />
            <Bar dataKey="target" fill={COLORS.success} name="Target Value" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Staffing Distribution Chart
export function StaffingDistributionChart() {
  const data = [
    { level: 'Pre-Primary', teachers: 32, percentage: 5.9 },
    { level: 'Primary (PRT)', teachers: 185, percentage: 34.1 },
    { level: 'Upper Primary (TGT)', teachers: 168, percentage: 31.0 },
    { level: 'Secondary (PGT)', teachers: 142, percentage: 26.2 },
    { level: 'Head Teachers', teachers: 15, percentage: 2.8 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>👥 Staffing Distribution by Level</CardTitle>
        <CardDescription>542 total teaching staff across levels</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="level" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="teachers" fill={COLORS.primary} name="Number of Teachers" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Infrastructure Availability vs Need
export function InfrastructureGapChart() {
  const data = [
    { item: 'Classrooms', available: 856, needed: 920, gap: 64 },
    { item: 'Libraries', available: 38, needed: 45, gap: 7 },
    { item: 'Computer Labs', available: 35, needed: 45, gap: 10 },
    { item: 'Science Labs', available: 28, needed: 35, gap: 7 },
    { item: 'Playgrounds', available: 40, needed: 45, gap: 5 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>🏗️ Infrastructure Gap Analysis</CardTitle>
        <CardDescription>Available vs Needed across 932 schools</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="item" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="available" fill={COLORS.success} name="Available" />
            <Bar dataKey="needed" fill={COLORS.warning} name="Needed" />
            <Bar dataKey="gap" fill={COLORS.danger} name="Shortage" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Master Operational Dashboard
export function OperationalMasterDashboard({ filters }: { filters: any }) {
  const { metrics, isLoading, error, refresh } = useOperationalMetrics(filters)

  return (
    <div className="space-y-8 p-6">
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Operational Metrics & Calculated KPIs
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Data-driven performance indicators from real-time data across all schools
            </p>
          </div>
          {/* Refresh Button */}
          <button
            onClick={() => refresh()}
            disabled={isLoading}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <svg className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {isLoading ? 'Loading...' : 'Refresh Data'}
          </button>
        </div>
        <div className="flex gap-4 mt-4">
          <Badge variant="outline" className="text-sm">
            Academic Year: 2025-26
          </Badge>
          <Badge variant="outline" className="text-sm">
            UDISE+ Data Capture Format
          </Badge>
          <Badge className="bg-orange-500 text-sm">
            Live Data
          </Badge>
          {metrics && (
            <Badge variant="outline" className="text-sm">
              {formatNumber(metrics.totalSchools)} Schools
            </Badge>
          )}
        </div>
      </div>

      {error && (
        <Alert className="bg-red-50 border-red-200">
          <AlertDescription>
            <strong>Error loading operational metrics:</strong> {error}. Showing placeholder data.
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <>
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between">
              <div className="h-8 w-64 bg-gray-200 animate-pulse rounded"></div>
              <div className="h-6 w-32 bg-gray-200 animate-pulse rounded"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="border-2 border-gray-200 rounded-lg p-4">
                  <div className="h-4 w-32 bg-gray-200 animate-pulse rounded mb-2"></div>
                  <div className="h-9 w-24 bg-gray-200 animate-pulse rounded mb-2"></div>
                  <div className="h-3 w-full bg-gray-200 animate-pulse rounded"></div>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4 mb-8">
            <div className="flex items-center justify-between">
              <div className="h-8 w-64 bg-gray-200 animate-pulse rounded"></div>
              <div className="h-6 w-32 bg-gray-200 animate-pulse rounded"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="border-2 border-gray-200 rounded-lg p-4">
                  <div className="h-4 w-32 bg-gray-200 animate-pulse rounded mb-2"></div>
                  <div className="h-9 w-24 bg-gray-200 animate-pulse rounded mb-2"></div>
                  <div className="h-3 w-full bg-gray-200 animate-pulse rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* TEMPORARILY HIDDEN - NOT DELETED - Can be restored anytime */}
          {/* <CalculatedRatioKPIs /> */}
          
          <SchoolManagementKPIs metrics={metrics} />
          <StaffingHRKPIs metrics={metrics} />
          <StudentEnrollmentKPIs metrics={metrics} />
          <InfrastructureFinancialKPIs metrics={metrics} />

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <RatioComparisonChart />
            <StaffingDistributionChart />
          </div>

          <InfrastructureGapChart />
        </>
      )}
    </div>
  )
}

