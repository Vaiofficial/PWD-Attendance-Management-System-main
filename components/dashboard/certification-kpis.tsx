'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Building2, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Users, 
  Award,
  TrendingUp,
  Calendar
} from 'lucide-react'

interface CertificationKPIsProps {
  data?: {
    totalOrganizations: number
    validRegistrations: number
    expiringSoon: number
    expired: number
    permanentApprovals: number
    temporaryApprovals: number
    permanentWithRestrictions: number
    organizationTypes: {
      schools: number
      workshops: number
      residentialHomes: number
      other: number
    }
    studentCapacity: {
      approvedCapacity: number
      residentStudents: number
      nonResidentStudents: number
    }
  }
  loading?: boolean
}

function formatNumber(value: number | undefined, fallback = '0'): string {
  if (value === undefined || value === null) return fallback
  return new Intl.NumberFormat('en-IN').format(value)
}

function formatPercentage(numerator: number | undefined, denominator: number | undefined, fallback = '0%'): string {
  if (!numerator || !denominator || denominator === 0) return fallback
  const percentage = (numerator / denominator) * 100
  return `${percentage.toFixed(1)}%`
}

export function CertificationKPIs({ data, loading = false }: CertificationKPIsProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-64 bg-gray-200 animate-pulse rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const totalOrgs = data?.totalOrganizations || 0
  const validRegistrations = data?.validRegistrations || 0
  const expiringSoon = data?.expiringSoon || 0
  const expired = data?.expired || 0
  const permanentApprovals = data?.permanentApprovals || 0
  const temporaryApprovals = data?.temporaryApprovals || 0
  const permanentWithRestrictions = data?.permanentWithRestrictions || 0

  const complianceRate = formatPercentage(validRegistrations, totalOrgs)
  const expiredRate = formatPercentage(expired, totalOrgs)
  const permanentShare = formatPercentage(permanentApprovals, totalOrgs)
  const tempShare = formatPercentage(temporaryApprovals, totalOrgs)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          📜 School Certification & Registration
        </h2>
        <Badge variant="outline" className="text-xs">
          {totalOrgs} Total Organizations
        </Badge>
      </div>
      
      <Alert className="bg-blue-50 border-blue-200">
        <AlertDescription>
          <strong>Tracking Period:</strong> Certificates expiring on or before 30.06.2025
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Total Organizations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {formatNumber(totalOrgs)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Registered in Maharashtra
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Valid Registrations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatNumber(validRegistrations)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {complianceRate} compliance rate
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {formatNumber(expiringSoon)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Within 90 days
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Expired Certificates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatNumber(expired)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {expiredRate} of total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Award className="h-4 w-4" />
              Permanent Approvals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {formatNumber(permanentApprovals)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {permanentShare} of total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Temporary Approvals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {formatNumber(temporaryApprovals)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {tempShare} of total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Student Capacity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {formatNumber(data?.studentCapacity?.approvedCapacity)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Total approved capacity
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-teal-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              With Restrictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">
              {formatNumber(permanentWithRestrictions)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Permanent with restrictions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Organization Types Breakdown */}
      {data?.organizationTypes && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Organization Types Breakdown
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatNumber(data.organizationTypes.schools)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Schools</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatNumber(data.organizationTypes.workshops)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Workshops</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatNumber(data.organizationTypes.residentialHomes)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Residential Homes</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
              <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                {formatNumber(data.organizationTypes.other)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Other</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
