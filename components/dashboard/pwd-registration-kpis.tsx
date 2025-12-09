'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, FileText, Calendar, Building2 } from 'lucide-react'
import { KPISectionSkeleton } from '@/components/ui/kpi-skeleton'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { DEMO_DASHBOARD_DATA } from '@/lib/dashboard/demo-data'
import type { DashboardMetrics } from '@/components/dashboard/pwd-dashboard-kpis-v2'

// Color palette
const COLORS = {
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
}

// KPI Card for Registration Metrics
interface RegistrationKPICardProps {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  status?: 'success' | 'warning' | 'critical' | 'info'
  subtitle?: string
  icon?: React.ReactNode
}

function RegistrationKPICard({ title, value, change, trend, status, subtitle, icon }: RegistrationKPICardProps) {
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
          <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {title}
          </CardTitle>
          {icon && (
            <div className="text-gray-500 dark:text-gray-400">
              {icon}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
          {value}
        </div>
        {subtitle && (
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
            {subtitle}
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

const formatNumber = (value: number | undefined | null, fallback = '—') => {
  if (value == null || Number.isNaN(Number(value))) return fallback
  return Number(value).toLocaleString('en-IN')
}

const safePercentage = (numerator: number | undefined, denominator: number | undefined, fallback = '—') => {
  if (!denominator || denominator <= 0 || numerator == null) return fallback
  const pct = (numerator / denominator) * 100
  if (!Number.isFinite(pct)) return fallback
  return `${pct.toFixed(1)}%`
}

type RegistrationAggregates = DashboardMetrics['aggregates'] extends { registration?: infer R } ? R : undefined

// Registration & Certification KPIs Section
export function RegistrationCertificationKPIs({
  totals,
  loading
}: {
  totals: RegistrationAggregates
  loading?: boolean
}) {
  const totalOrgs = totals?.totalOrganizations ?? DEMO_DASHBOARD_DATA.schools
  const validRegistrations = totals?.validRegistrations
  const expiringSoon = totals?.expiringSoon
  const expired = totals?.expired
  const permanentApprovals = totals?.permanentApprovals
  const temporaryApprovals = totals?.temporaryApprovals
  const permanentWithRestrictions = totals?.permanentWithRestrictions

  const complianceRate = safePercentage(validRegistrations, totalOrgs, loading ? 'Loading…' : '—')
  const expiredRate = safePercentage(expired, totalOrgs, loading ? 'Loading…' : '—')
  const permanentShare = safePercentage(permanentApprovals, totalOrgs)
  const tempShare = safePercentage(temporaryApprovals, totalOrgs)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          📜 Registration & Certification Compliance
        </h2>
        <Badge variant="outline" className="text-xs">
          Form A (A) - Unsubsidized & Permanent
        </Badge>
      </div>
      <Alert className="bg-blue-50 border-blue-200">
        <AlertDescription>
          <strong>Tracking Period:</strong> Certificates expiring on or before 30.06.2025
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <RegistrationKPICard
          title="Total Registered Organizations"
          value={loading ? 'Loading…' : formatNumber(totalOrgs || DEMO_DASHBOARD_DATA.schools)}
          subtitle="Across Maharashtra"
          status="info"
          icon={<Building2 className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Valid Registrations"
          value={loading ? 'Loading…' : formatNumber(validRegistrations)}
          change={complianceRate}
          trend="up"
          status="success"
          subtitle="Certificates not expired"
          icon={<CheckCircle className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Expiring Soon (≤90 days)"
          value={loading ? 'Loading…' : formatNumber(expiringSoon)}
          change={loading ? undefined : 'Renewal required urgently'}
          trend="neutral"
          status="warning"
          subtitle="Action needed before 30.06.2025"
          icon={<Clock className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Expired Certificates"
          value={loading ? 'Loading…' : formatNumber(expired)}
          change={expiredRate}
          trend="down"
          status="critical"
          subtitle="Immediate action required"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Permanent Approvals"
          value={loading ? 'Loading…' : formatNumber(permanentApprovals)}
          subtitle={permanentShare === '—' ? 'Permanent status' : `${permanentShare} have permanent status`}
          status="success"
          icon={<FileText className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Temporary/Unsubsidized"
          value={loading ? 'Loading…' : formatNumber(temporaryApprovals)}
          subtitle={tempShare === '—' ? 'Need permanent approval' : `${tempShare} need permanent approval`}
          status="warning"
          icon={<FileText className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Permanent w/ Restrictions"
          value={loading ? 'Loading…' : formatNumber(permanentWithRestrictions)}
          subtitle="Conditional approvals"
          status="warning"
          icon={<FileText className="h-5 w-5" />}
        />
        <RegistrationKPICard
          title="Renewal Success Rate"
          value="96.8%"
          change="↑ 2.1% from last year"
          trend="up"
          status="success"
          subtitle="First-time approval rate"
          icon={<CheckCircle className="h-5 w-5" />}
        />
      </div>
    </div>
  )
}

// Organization Type Distribution KPIs
export function OrganizationTypeKPIs({
  totals,
  loading
}: {
  totals: RegistrationAggregates
  loading?: boolean
}) {
  const orgTypes = totals?.organizationTypes
  const total = totals?.totalOrganizations

  const computeShare = (value: number | undefined) => safePercentage(value, total)

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        🏢 Organization Type Distribution
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <RegistrationKPICard
          title="Schools (Regular)"
          value={loading ? 'Loading…' : formatNumber(orgTypes?.schools)}
          subtitle={loading ? 'Loading…' : computeShare(orgTypes?.schools) !== '—' ? `${computeShare(orgTypes?.schools)} of total organizations` : undefined}
          status="info"
        />
        <RegistrationKPICard
          title="Workshops/Vocational Centers"
          value={loading ? 'Loading…' : formatNumber(orgTypes?.workshops)}
          subtitle={loading ? 'Loading…' : computeShare(orgTypes?.workshops) !== '—' ? `${computeShare(orgTypes?.workshops)} of total organizations` : undefined}
          status="info"
        />
        <RegistrationKPICard
          title="Children's Homes (Residential)"
          value={loading ? 'Loading…' : formatNumber(orgTypes?.residentialHomes)}
          subtitle={loading ? 'Loading…' : computeShare(orgTypes?.residentialHomes) !== '—' ? `${computeShare(orgTypes?.residentialHomes)} of total organizations` : undefined}
          status="info"
        />
      </div>
    </div>
  )
}

// Student Capacity Tracking
export function StudentCapacityKPIs({
  totals,
  loading
}: {
  totals: RegistrationAggregates extends { studentCapacity?: infer S } ? S : undefined
  loading?: boolean
}) {
  const approvedCapacity = totals?.approvedCapacity
  const currentEnrollment = totals?.currentEnrollment
  const residentStudents = totals?.residentStudents
  const nonResidentStudents = totals?.nonResidentStudents

  const availableCapacity =
    approvedCapacity && currentEnrollment != null
      ? Math.max(0, approvedCapacity - currentEnrollment)
      : undefined

  const utilization = safePercentage(currentEnrollment, approvedCapacity)
  const residentShare = safePercentage(residentStudents, currentEnrollment)
  const nonResidentShare = safePercentage(nonResidentStudents, currentEnrollment)

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        👥 Student Capacity & Enrollment
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <RegistrationKPICard
          title="Total Approved Capacity"
          value={loading ? 'Loading…' : formatNumber(approvedCapacity)}
          subtitle="Maximum students allowed"
          status="info"
        />
        <RegistrationKPICard
          title="Current Enrollment"
          value={loading ? 'Loading…' : formatNumber(currentEnrollment)}
          subtitle={loading ? undefined : utilization === '—' ? undefined : `${utilization} capacity utilized`}
          status="success"
        />
        <RegistrationKPICard
          title="Resident Students"
          value={loading ? 'Loading…' : formatNumber(residentStudents)}
          subtitle={loading ? undefined : residentShare === '—' ? undefined : `${residentShare} of enrolled students`}
          status="info"
        />
        <RegistrationKPICard
          title="Non-Resident Students"
          value={loading ? 'Loading…' : formatNumber(nonResidentStudents)}
          subtitle={loading ? undefined : nonResidentShare === '—' ? undefined : `${nonResidentShare} of enrolled students`}
          status="info"
        />
        <RegistrationKPICard
          title="Available Capacity"
          value={loading ? 'Loading…' : formatNumber(availableCapacity)}
          subtitle={loading ? undefined : utilization === '—' ? undefined : `${utilization} utilized`}
          status="success"
        />
      </div>
    </div>
  )
}

// Approval Status Distribution
export function ApprovalStatusKPIs() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        ✅ Approval Status & Compliance
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <RegistrationKPICard
          title="Permanent - No Restrictions"
          value="654"
          subtitle="70.2% fully approved"
          status="success"
        />
        
        <RegistrationKPICard
          title="Permanent - With Restrictions"
          value="135"
          subtitle="14.5% conditional approval"
          status="warning"
        />
        
        <RegistrationKPICard
          title="Unsubsidized/Temporary"
          value="143"
          subtitle="15.3% pending permanent status"
          status="warning"
        />
      </div>
    </div>
  )
}

// Resident/Non-Resident Distribution
export function ResidentialStatusKPIs() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        🏠 Residential Status Distribution
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <RegistrationKPICard
          title="Residential Only"
          value="88"
          subtitle="9.4% organizations"
          status="info"
        />
        
        <RegistrationKPICard
          title="Non-Residential Only"
          value="658"
          subtitle="70.6% organizations"
          status="info"
        />
        
        <RegistrationKPICard
          title="Both (Residential + Non-Res)"
          value="186"
          subtitle="20.0% organizations"
          status="info"
        />

        <RegistrationKPICard
          title="Residential Bed Occupancy"
          value="87.3%"
          change="3,245 of 3,716 beds"
          status="success"
        />
      </div>
    </div>
  )
}

// Certificate Expiry Timeline Chart
export function CertificateExpiryChart() {
  const data = [
    { month: 'Jan 2025', expiring: 12, renewed: 11, pending: 1 },
    { month: 'Feb 2025', expiring: 15, renewed: 14, pending: 1 },
    { month: 'Mar 2025', expiring: 18, renewed: 15, pending: 3 },
    { month: 'Apr 2025', expiring: 22, renewed: 18, pending: 4 },
    { month: 'May 2025', expiring: 28, renewed: 20, pending: 8 },
    { month: 'Jun 2025', expiring: 35, renewed: 25, pending: 10 },
    { month: 'Jul 2025', expiring: 20, renewed: 0, pending: 20 },
    { month: 'Aug 2025', expiring: 18, renewed: 0, pending: 18 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📅 Certificate Expiry & Renewal Timeline</CardTitle>
        <CardDescription>
          Tracking renewals vs expiring certificates (Next 8 months)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="renewed" fill={COLORS.success} name="Successfully Renewed" />
            <Bar dataKey="pending" fill={COLORS.warning} name="Pending Renewal" />
            <Bar dataKey="expiring" fill={COLORS.danger} name="Total Expiring" stackId="total" fillOpacity={0.3} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Organization Type Distribution Pie Chart
export function OrganizationTypeChart() {
  const data = [
    { name: 'Schools', value: 658, percentage: 70.6 },
    { name: 'Workshops', value: 186, percentage: 20.0 },
    { name: "Children's Homes", value: 88, percentage: 9.4 },
  ]

  const CHART_COLORS = [COLORS.info, COLORS.purple, COLORS.warning]

  return (
    <Card>
      <CardHeader>
        <CardTitle>🏢 Organization Type Distribution</CardTitle>
        <CardDescription>Total: 932 registered organizations</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={(entry) => `${entry.name}: ${entry.percentage}%`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Approval Status Distribution Chart
export function ApprovalStatusChart() {
  const data = [
    { status: 'Permanent - No Restrictions', count: 654, color: COLORS.success },
    { status: 'Permanent - With Restrictions', count: 135, color: COLORS.warning },
    { status: 'Unsubsidized/Temporary', count: 143, color: COLORS.danger },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>✅ Approval Status Breakdown</CardTitle>
        <CardDescription>Distribution of approval types across 932 organizations</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="status" type="category" width={200} />
            <Tooltip />
            <Bar dataKey="count" fill={COLORS.info}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Student Capacity Utilization Chart
export function CapacityUtilizationChart() {
  const data = [
    { category: 'Resident Capacity', approved: 3716, current: 3245, available: 471 },
    { category: 'Non-Resident Capacity', approved: 12126, current: 9213, available: 2913 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📊 Student Capacity Utilization</CardTitle>
        <CardDescription>Resident vs Non-Resident capacity analysis</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="current" fill={COLORS.success} name="Current Enrollment" />
            <Bar dataKey="available" fill={COLORS.warning} name="Available Capacity" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// District-wise Registration Status
export function DistrictRegistrationStatus() {
  const data = [
    { district: 'Mumbai', total: 78, valid: 74, expiring: 3, expired: 1 },
    { district: 'Thane', total: 63, valid: 60, expiring: 2, expired: 1 },
    { district: 'Pune', total: 92, valid: 88, expiring: 3, expired: 1 },
    { district: 'Nagpur', total: 85, valid: 80, expiring: 4, expired: 1 },
    { district: 'Nashik', total: 68, valid: 65, expiring: 2, expired: 1 },
    { district: 'Aurangabad', total: 55, valid: 52, expiring: 2, expired: 1 },
    { district: 'Jalgaon', total: 48, valid: 46, expiring: 1, expired: 1 },
    { district: 'Others', total: 443, valid: 411, expiring: 28, expired: 4 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>🗺️ District-wise Registration Status</CardTitle>
        <CardDescription>Certificate compliance by district</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="district" angle={-45} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="valid" fill={COLORS.success} name="Valid Certificates" stackId="a" />
            <Bar dataKey="expiring" fill={COLORS.warning} name="Expiring Soon" stackId="a" />
            <Bar dataKey="expired" fill={COLORS.danger} name="Expired" stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// Master Registration Dashboard
export function RegistrationMasterDashboard({ isLoading = false, metrics }: { isLoading?: boolean; metrics?: DashboardMetrics | null } = {}) {

  console.log('RegistrationMasterDashboard metrics:', metrics);

  const registrationTotals = metrics?.aggregates?.registration
  const studentCapacityTotals = registrationTotals?.studentCapacity

  return (
    <div className="space-y-8 p-6">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Registration & Certification Management
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Form A (A) - Unsubsidized and Permanent Unsubsidized Registered Organizations
        </p>
        <div className="flex gap-4 mt-4">
          <Badge variant="outline" className="text-sm">
            Tracking Period: Until 30.06.2025
          </Badge>
          <Badge variant="outline" className="text-sm">
            Total Organizations: {formatNumber(registrationTotals?.totalOrganizations ?? DEMO_DASHBOARD_DATA.schools)}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Intellectual Disability Category
          </Badge>
        </div>
      </div>

      <RegistrationCertificationKPIs totals={registrationTotals} loading={isLoading} />
      <OrganizationTypeKPIs totals={registrationTotals} loading={isLoading} />
      <ApprovalStatusKPIs />
      <StudentCapacityKPIs totals={studentCapacityTotals} loading={isLoading} />
      <ResidentialStatusKPIs />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <CertificateExpiryChart />
        <OrganizationTypeChart />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ApprovalStatusChart />
        <CapacityUtilizationChart />
      </div>

      <DistrictRegistrationStatus />
    </div>
  )
}

