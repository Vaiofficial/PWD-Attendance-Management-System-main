"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { TrendingUp, TrendingDown, Activity, AlertTriangle, CheckCircle, XCircle, Users, School, MapPin } from 'lucide-react'

export interface DashboardMetrics {
  schools: number
  students: number
  staff: number
  devices: number
  attendance: number
  schoolsList?: any[]
  devicesList?: any[]
  deviceStats?: {
    total: number
    online: number
    offline: number
    maintenance: number
    warning: number
    unknown: number
    uptimePercentage: number
  }
}

interface KPISectionProps {
  metrics?: DashboardMetrics | null
  isLoading?: boolean
  error?: string | null
  title?: string
  description?: string
  helper?: string
}

const formatInteger = (value: number | null | undefined) => {
  if (value == null) return '—'
  if (typeof value === 'string' && value.trim() === '') return '—'
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return '—'
  return Math.round(numericValue).toLocaleString('en-IN')
}

const formatDecimal = (value: number | null | undefined, decimals = 1) => {
  if (value == null) return '—'
  if (typeof value === 'string' && value.trim() === '') return '—'
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return '—'
  return numericValue.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}

const formatPercentage = (value: number | null | undefined, decimals = 1) => {
  if (value == null) return '—'
  if (typeof value === 'string' && value.trim() === '') return '—'
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return '—'
  return `${numericValue.toFixed(decimals)}%`
}

const LOADING_VALUE = 'Loading…'
const LOADING_SUBTITLE = 'Fetching metrics from Directus…'

const DEFAULT_METRICS: DashboardMetrics = {
  schools: 1548,
  students: 38651,
  staff: 46382,
  devices: 922,
  attendance: 0,
  schoolsList: [],
  devicesList: [],
  deviceStats: {
    total: 922,
    online: 892,
    offline: 8,
    maintenance: 12,
    warning: 7,
    unknown: 3,
    uptimePercentage: 0.0
  }
}

const ensureValue = (value: string, fallback: string) => (value === '—' ? fallback : value)

function useKPISectionState({ metrics, isLoading }: KPISectionProps) {
  const currentMetrics = metrics ?? DEFAULT_METRICS

  return {
    currentMetrics,
    isLoading: Boolean(isLoading)
  }
}

const resolveValue = (
  isLoading: boolean | undefined,
  formatted: string,
  fallback: string
) => {
  if (isLoading) return LOADING_VALUE
  return ensureValue(formatted, fallback)
}

const resolveSubtitle = (isLoading: boolean | undefined, text: string) =>
  isLoading ? LOADING_SUBTITLE : text

type UseDashboardMetricsOptions = {
  enabled?: boolean
}

function useDashboardMetrics({ enabled = true }: UseDashboardMetricsOptions = {}) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const fetchMetrics = useCallback(async () => {
    if (!enabled) return

    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/dashboard', {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      })

      if (!response.ok) {
        throw new Error(`Dashboard API ${response.status}`)
      }

      const data = (await response.json()) as DashboardMetrics
      setMetrics(data)
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return
      }

      console.error('Failed to load Directus dashboard metrics:', err)
      setMetrics(DEFAULT_METRICS)
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false)
      }
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false)
      return
    }

    fetchMetrics()

    return () => {
      abortControllerRef.current?.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])

  return {
    metrics,
    isLoading,
    error,
    refresh: fetchMetrics
  }
}

interface PWDKPICardProps {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
  status?: 'success' | 'warning' | 'critical' | 'info'
  target?: string
  subtitle?: string
}

export function PWDKPICard({ title, value, change, trend, status, target, subtitle }: PWDKPICardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'border-green-500 bg-green-50 dark:bg-green-950/20'
      case 'warning':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20'
      case 'critical':
        return 'border-red-500 bg-red-50 dark:bg-red-950/20'
      default:
        return 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-3 w-3 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-3 w-3 text-yellow-500" />
      case 'critical':
        return <XCircle className="h-3 w-3 text-red-500" />
      default:
        return <Activity className="h-3 w-3 text-blue-500" />
    }
  }

  return (
    <Card className={`relative overflow-hidden border-2 ${getStatusColor()} transition-all hover:shadow-lg`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {title}
          </CardTitle>
          {status && (
            <div className="absolute top-2 right-2">
              {getStatusIcon()}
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
        <div className="flex items-center justify-between mt-2">
          {change && (
            <div className="flex items-center gap-1">
              {trend === 'up' && <TrendingUp className="h-3 w-3 text-green-600" />}
              {trend === 'down' && <TrendingDown className="h-3 w-3 text-red-600" />}
              <span className={`text-xs font-medium ${
                trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {change}
              </span>
            </div>
          )}
          {target && (
            <span className="text-xs text-gray-500">
              Target: {target}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// SECTION I: SYSTEM INTEGRITY & COMPLIANCE
export function SystemIntegrityKPIs({ metrics, isLoading, error }: KPISectionProps = {}) {
  const { currentMetrics } = useKPISectionState({ metrics, isLoading })
  const deviceStats = currentMetrics.deviceStats

  const cards = [
    {
      title: 'AEBAS Uptime',
      value: resolveValue(isLoading, formatPercentage(0.0), '0.0%'),
      change: 'Non-compliance',
      trend: 'down',
      status: 'critical',
      target: '100%',
      subtitle: resolveSubtitle(isLoading, `All ${formatInteger(currentMetrics.schools)} schools monitored`)
    },
    {
      title: 'Real-time Sync Success',
      value: resolveValue(isLoading, formatPercentage(100), '100.0%'),
      change: '0 failures',
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, `${formatInteger(1548)} schools syncing`)
    },
    {
      title: 'RD Device Compliance',
      value: resolveValue(isLoading, formatPercentage(0.0), '0.0%'),
      change: `${formatInteger(30)} devices need renewal`,
      trend: 'down',
      status: 'critical',
      target: '100%',
      subtitle: resolveSubtitle(isLoading, 'UIDAI certification status')
    },
    {
      title: 'RTE 12(1)(c) Compliance',
      value: resolveValue(isLoading, formatPercentage(94.8), '94.8%'),
      change: '↑ 2.3% from last quarter',
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, '25% quota admissions')
    },
    {
      title: 'System Downtime (24h)',
      value: resolveValue(isLoading, formatDecimal(0.8, 1), '0.8h'),
      change: 'Penalty: ₹20,000',
      trend: 'down',
      status: 'critical',
      target: '0 hours',
      subtitle: resolveSubtitle(isLoading, `${formatInteger(88)} sites affected`)
    },
    {
      title: 'Data Audit Pass Rate',
      value: resolveValue(isLoading, formatPercentage(97.5), '97.5%'),
      change: `${formatInteger(48)} schools flagged`,
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, 'Monthly audit results')
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🔒 System Integrity & Compliance
        </h2>
        <Badge variant="outline" className="text-xs">
          Non-Negotiable Metrics
        </Badge>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Unable to sync latest metrics</AlertTitle>
          <AlertDescription>
            Showing cached defaults because Directus API responded with an error.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <PWDKPICard key={card.title} {...card} value={card.value} />
        ))}
      </div>
    </div>
  )
}

// SECTION II: HUMAN CAPITAL
export function HumanCapitalKPIs({ metrics, isLoading, error }: KPISectionProps = {}) {
  const { currentMetrics } = useKPISectionState({ metrics, isLoading })

  const cards = [
    {
      title: 'Total PWD Students',
      value: resolveValue(isLoading, formatInteger(currentMetrics.students), '77,302'),
      change: '↑ +819 new enrollments, +990 Aadhaar update',
      trend: 'up' as const,
      status: 'info' as const,
      subtitle: resolveSubtitle(isLoading, `Across ${formatInteger(currentMetrics.schools)} schools`)
    },
    {
      title: 'Total Staff',
      value: resolveValue(isLoading, formatInteger(currentMetrics.staff), '46,382'),
      change: '↑ 2.3% growth',
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, 'All personnel included')
    },
    {
      title: 'Student-Staff Ratio',
      value: resolveValue(isLoading, formatDecimal((currentMetrics.students || 0) / (currentMetrics.staff || 1), 1) + ':1', '1.7:1'),
      change: '↓ 0.1 improved ratio',
      trend: 'up' as const,
      status: 'success' as const,
      target: '1.8:1',
      subtitle: resolveSubtitle(isLoading, 'Well within target range')
    },
    {
      title: 'Total Schools',
      value: resolveValue(isLoading, formatInteger(currentMetrics.schools), '1,548'),
      change: '8 schools offline',
      trend: 'neutral' as const,
      status: 'info' as const,
      subtitle: resolveSubtitle(isLoading, 'Maharashtra state-wide')
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          👥 Human Capital: Students & Staff
        </h2>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Unable to sync latest metrics</AlertTitle>
          <AlertDescription>
            Showing cached defaults because Directus API responded with an error.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <PWDKPICard key={card.title} {...card} value={card.value} />
        ))}
      </div>
    </div>
  )
}

// SECTION III: INFRASTRUCTURE & ACCESSIBILITY
export function InfrastructureKPIs({ metrics, isLoading, error }: KPISectionProps = {}) {
  const { currentMetrics } = useKPISectionState({ metrics, isLoading })

  const compliance = resolveValue(isLoading, formatPercentage(84.4), '84.4%')
  const assistive = resolveValue(isLoading, formatPercentage(89.2), '89.2%')
  const safety = resolveValue(isLoading, formatPercentage(84.4), '84.4%')
  const ramps = resolveValue(
    isLoading,
    formatPercentage((787 / 932) * 100),
    '84.4%'
  )
  const toilets = resolveValue(isLoading, formatPercentage(71.1), '71.1%')
  const ict = resolveValue(isLoading, formatPercentage(80), '80.0%')

  const cards = [
    {
      title: 'PWD Infrastructure Compliance',
      value: compliance,
      change: `${formatInteger(282)} schools need upgrades`,
      trend: 'neutral' as const,
      status: 'warning' as const,
      target: '100%',
      subtitle: resolveSubtitle(isLoading, 'Overall accessibility score')
    },
    {
      title: 'Assistive Tech Availability',
      value: assistive,
      change: `${formatInteger(578)} of ${formatInteger(648)} CWSN equipped`,
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, 'Devices provided')
    },
    {
      title: 'Safety Audits Completed',
      value: safety,
      change: `${formatInteger(230)} schools pending`,
      trend: 'down' as const,
      status: 'critical' as const,
      target: '100%',
      subtitle: resolveSubtitle(isLoading, 'Annual safety compliance')
    },
    {
      title: 'Ramps with Handrails',
      value: ramps,
      change: `${formatInteger(538)} of ${formatInteger(1580)} schools`,
      trend: 'up' as const,
      status: 'warning' as const,
      target: '100%',
      subtitle: resolveSubtitle(isLoading, 'Mobility accessibility')
    },
    {
      title: 'CWSN-Friendly Toilets',
      value: toilets,
      change: `${formatInteger(128)} need upgrades`,
      trend: 'neutral' as const,
      status: 'warning' as const,
      target: '100%',
      subtitle: resolveSubtitle(isLoading, `${formatInteger(1328)} schools compliant`)
    },
    {
      title: 'ICT Labs with Assistive Tech',
      value: ict,
      change: `${formatPercentage(71)} teachers trained`,
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, 'Digital accessibility')
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🏢 Infrastructure & Accessibility
        </h2>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Unable to sync latest metrics</AlertTitle>
          <AlertDescription>
            Showing cached defaults because Directus API responded with an error.
          </AlertDescription>
        </Alert>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <PWDKPICard key={card.title} {...card} value={card.value} />
        ))}
      </div>
    </div>
  )
}

// SECTION IV: ACADEMIC & VOCATIONAL OUTCOMES
export function AcademicOutcomesKPIs({ metrics, isLoading, error }: KPISectionProps = {}) {
  const cards = [
    {
      title: 'Learning Outcome Attainment',
      value: resolveValue(isLoading, formatPercentage(88.5), '88.5%'),
      change: '0.2% CWSN grade-level competencies',
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, 'Meeting learning standards')
    },
    {
      title: 'Overall Pass Rate',
      value: resolveValue(isLoading, formatPercentage(88.5), '88.5%'),
      change: '↑ 0.2% YoY',
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, 'All grades combined')
    },
    {
      title: 'Vocational Certification',
      value: resolveValue(isLoading, formatPercentage(95.2), '95.2%'),
      change: `${formatInteger(1624)} of ${formatInteger(1706)} students`,
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, 'Successfully certified')
    },
    {
      title: 'Vocational Placement Rate',
      value: resolveValue(isLoading, formatPercentage(66.4), '66.4%'),
      change: 'Employed + Self-employed + Apprentice',
      trend: 'neutral',
      status: 'warning',
      target: '70%',
      subtitle: resolveSubtitle(isLoading, 'Post-certification employment')
    },
    {
      title: 'Dropout Rate',
      value: resolveValue(isLoading, formatPercentage(4.2), '4.2%'),
      change: `${formatInteger(128)} CWSN students`,
      trend: 'down',
      status: 'warning',
      target: '<3%',
      subtitle: resolveSubtitle(isLoading, 'Needs targeted interventions')
    },
    {
      title: 'Retention Rate',
      value: resolveValue(isLoading, formatPercentage(95.8), '95.8%'),
      change: '↑ 1.8% YoY',
      trend: 'up',
      status: 'success',
      subtitle: resolveSubtitle(isLoading, 'Students continuing education')
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🎓 Academic & Vocational Outcomes
        </h2>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Unable to sync latest metrics</AlertTitle>
          <AlertDescription>
            Showing cached defaults because Directus API responded with an error.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <PWDKPICard key={card.title} {...card} value={card.value} />
        ))}
      </div>
    </div>
  )
}

// SECTION V: GOVERNANCE & EFFICIENCY
export function GovernanceKPIs({ metrics, isLoading, error }: KPISectionProps = {}) {
  const { currentMetrics } = useKPISectionState({ metrics, isLoading })

  const cards = [
    {
      title: 'Grant Utilization Efficiency',
      value: resolveValue(isLoading, formatPercentage(94.6), '94.6%'),
      change: '₹8.08L of ₹8.5L',
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, 'Fund utilization')
    },
    {
      title: 'Attendance-Linked Disbursement',
      value: resolveValue(isLoading, formatPercentage(98.8), '98.8%'),
      change: 'Biometric-verified',
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, '100% accuracy')
    },
    {
      title: 'Field Engineer Response Time',
      value: resolveValue(isLoading, formatDecimal(4.2, 1) + 'h', '4.2h'),
      change: 'Average resolution time',
      trend: 'neutral' as const,
      status: currentMetrics.deviceStats && currentMetrics.deviceStats.offline > 0 ? 'warning' : 'success',
      target: '<4 hours',
      subtitle: resolveSubtitle(isLoading, 'Biometric issues')
    },
    {
      title: 'High-Coverage Districts',
      value: resolveValue(isLoading, formatInteger(3), '3'),
      change: 'Mumbai, Thane, Pune',
      trend: 'down' as const,
      status: 'critical' as const,
      subtitle: resolveSubtitle(isLoading, '180 schools per FE')
    },
    {
      title: 'Biometric-to-Payroll Integration',
      value: resolveValue(isLoading, formatPercentage(100), '100.0%'),
      change: 'All salaries via AEBAS',
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, 'Automated processing')
    },
    {
      title: 'SMC Meeting Compliance',
      value: resolveValue(isLoading, formatPercentage(100), '100.0%'),
      change: 'Avg 8.2 meetings/year',
      trend: 'up' as const,
      status: 'success' as const,
      subtitle: resolveSubtitle(isLoading, 'All schools compliant')
    }
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          ⚙️ Governance & Efficiency
        </h2>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Unable to sync latest metrics</AlertTitle>
          <AlertDescription>
            Showing cached defaults because Directus API responded with an error.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <PWDKPICard key={card.title} {...card} value={card.value} />
        ))}
      </div>
    </div>
  )
}

// SECTION VI: WELFARE & SUPPORT
export function WelfareProgramsKPIs() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          🤝 Welfare & Support Programs
        </h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <PWDKPICard
          title="Mid-Day Meal Coverage"
          value="100%"
          change="12.4M students"
          trend="up"
          status="success"
          subtitle="180 days/year"
        />
        
        <PWDKPICard
          title="Free Textbooks Distribution"
          value="100%"
          change="12.4M students"
          trend="up"
          status="success"
          subtitle="Timely to 92.5% schools"
        />
        
        <PWDKPICard
          title="Scholarship Disbursement"
          value="₹45.7L"
          change="3,228 students benefited"
          trend="up"
          status="info"
          subtitle="SC/ST/Minority/Merit"
        />
        
        <PWDKPICard
          title="Transportation Support"
          value="16.9%"
          change="2,301 students"
          trend="up"
          status="success"
          subtitle="Free bus passes"
        />
        
        <PWDKPICard
          title="Hostel Occupancy"
          value="96.5%"
          change="2,088 of 2,163 beds"
          trend="up"
          status="success"
          subtitle="8 hostels operational"
        />
        
        <PWDKPICard
          title="Counseling Services Reach"
          value="19.7%"
          change="2,036 students counseled"
          trend="neutral"
          status="warning"
          subtitle="58 schools have counselors"
        />
      </div>
    </div>
  )
}

// MASTER DASHBOARD COMPONENT
type PWDDashboardProps = {
  enableFetch?: boolean
}

export function PWDMasterDashboard({ enableFetch = true }: PWDDashboardProps = {}) {
  const { metrics, isLoading, error } = useDashboardMetrics({ enabled: enableFetch })

  return (
    <div className="space-y-8 p-6">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          PWD School Management System Dashboard
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Maharashtra - Aadhaar Enabled Biometric Attendance System (AEBAS) | Academic Year 2025-26
        </p>
        {/* KPI Cards - Moved to separate page */}
        {/* 
        <div className="flex flex-wrap gap-4 mt-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">45,475</p>
              <p className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                ↑ +156
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <School className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Active Schools</p>
              <p className="text-2xl font-bold text-gray-900">928</p>
              <p className="text-xs text-red-600 flex items-center gap-1">
                <TrendingDown className="h-3 w-3" />
                ↓ 4 offline
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Staff</p>
              <p className="text-2xl font-bold text-gray-900">4,640</p>
              <p className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                ↑ +2.3%
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 flex items-center gap-3 min-w-[200px]">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Biometric Devices</p>
              <p className="text-2xl font-bold text-gray-900">933</p>
              <p className="text-xs text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                ↑ Active
              </p>
            </div>
          </div>
        </div>
        */}
      </div>

      <SystemIntegrityKPIs
        metrics={metrics ?? DEFAULT_METRICS}
        isLoading={isLoading}
        error={error}
      />
      <HumanCapitalKPIs
        metrics={metrics ?? DEFAULT_METRICS}
        isLoading={isLoading}
        error={error}
      />
      <InfrastructureKPIs
        metrics={metrics ?? DEFAULT_METRICS}
        isLoading={isLoading}
        error={error}
      />
      <AcademicOutcomesKPIs
        metrics={metrics ?? DEFAULT_METRICS}
        isLoading={isLoading}
        error={error}
      />
      <GovernanceKPIs
        metrics={metrics ?? DEFAULT_METRICS}
        isLoading={isLoading}
        error={error}
      />
      <WelfareProgramsKPIs
        metrics={metrics ?? DEFAULT_METRICS}
        isLoading={isLoading}
        error={error}
      />
    </div>
  )
}

