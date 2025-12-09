'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts'

// Color palette
const COLORS = {
  primary: '#1e3a8a',
  accent: '#ff6b4a',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
  pink: '#ec4899',
  teal: '#14b8a6',
  orange: '#f97316',
}

const CHART_COLORS = [
  COLORS.primary,
  COLORS.accent,
  COLORS.success,
  COLORS.warning,
  COLORS.danger,
  COLORS.info,
  COLORS.purple,
  COLORS.pink,
]

// 1. Biometric Attendance by Disability Type
export function AttendanceByDisabilityChart({
  data = [],
  loading = false,
  error
}: {
  data?: Array<{ disability: string; attendance: number; target?: number }>
  loading?: boolean
  error?: string | null
} = {}) {
  const chartData = data.length > 0 ? data : [
    { disability: 'Deaf/Hearing Impaired', attendance: 88.1, target: 90 },
    { disability: 'Blind/Visually Impaired', attendance: 90.5, target: 90 },
    { disability: 'Orthopedically Handicapped', attendance: 85.2, target: 90 },
    { disability: 'Mentally Impaired/LD', attendance: 82.5, target: 90 },
    { disability: 'Autism Spectrum', attendance: 76.8, target: 90 },
    { disability: 'Cerebral Palsy', attendance: 79.2, target: 90 },
    { disability: 'Speech Impairment', attendance: 87.3, target: 90 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📱 Biometric-Verified Student Attendance by Disability Type</CardTitle>
        <CardDescription>
          <Badge variant="outline" className="bg-green-50">Target: ≥90%</Badge>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="disability" angle={-45} textAnchor="end" height={120} fontSize={12} />
            <YAxis domain={[70, 100]} label={{ value: 'Attendance %', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="attendance" fill={COLORS.primary} name="Current Month %" />
            <Line type="monotone" dataKey="target" stroke={COLORS.danger} strokeWidth={3} strokeDasharray="5 5" name="Target (90%)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 2. Student Enrollment by Disability Type & Gender
export function EnrollmentByDisabilityChart({
  data = [],
  loading = false
}: {
  data?: Array<{ disability: string; boys: number; girls: number }>
  loading?: boolean
} = {}) {
  const chartData = data.length > 0 ? data : [
    { disability: 'Deaf/Hearing Impaired', boys: 1856, girls: 1685 },
    { disability: 'Blind/Visually Impaired', boys: 1425, girls: 1285 },
    { disability: 'Orthopedically Handicapped', boys: 2548, girls: 2185 },
    { disability: 'Mentally Impaired/LD', boys: 1892, girls: 1625 },
    { disability: 'Autism Spectrum', boys: 456, girls: 385 },
    { disability: 'Cerebral Palsy', boys: 385, girls: 325 },
    { disability: 'Speech Impairment', boys: 325, girls: 285 },
    { disability: 'Multiple Disabilities', boys: 285, girls: 245 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>👨‍👩‍👧‍👦 Student Enrollment by Disability Type & Gender</CardTitle>
        <CardDescription>Total: 12,458 students across all disability categories</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="disability" angle={-45} textAnchor="end" height={120} fontSize={12} />
            <YAxis label={{ value: 'Number of Students', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="boys" fill={COLORS.primary} name="Boys" />
            <Bar dataKey="girls" fill={COLORS.accent} name="Girls" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 3. CWSN Detailed Statistics
export function CWSNDetailedStatsChart({
  data = [],
  loading = false
}: {
  data?: Array<{ type: string; boys: number; girls: number; total: number; assistive?: number; attendance?: number }>
  loading?: boolean
} = {}) {
  const chartData = data.length > 0 ? data : [
    { type: 'Locomotor Disability', boys: 42, girls: 36, total: 78, assistive: 32, attendance: 85.2 },
    { type: 'Learning Disability', boys: 38, girls: 27, total: 65, assistive: 58, attendance: 82.5 },
    { type: 'Hearing Impairment', boys: 28, girls: 24, total: 52, assistive: 48, attendance: 88.1 },
    { type: 'Visual Impairment', boys: 24, girls: 21, total: 45, assistive: 45, attendance: 90.5 },
    { type: 'Autism Spectrum', boys: 22, girls: 10, total: 32, assistive: 28, attendance: 76.8 },
    { type: 'Cerebral Palsy', boys: 15, girls: 13, total: 28, assistive: 24, attendance: 79.2 },
    { type: 'Speech Impairment', boys: 14, girls: 10, total: 24, assistive: 21, attendance: 87.3 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>🧩 CWSN (Children with Special Needs) - Detailed Statistics</CardTitle>
        <CardDescription>324 total CWSN students | 289 (89.2%) with assistive devices</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="type" type="category" width={150} fontSize={12} />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill={COLORS.info} name="Total Students" />
            <Bar dataKey="assistive" fill={COLORS.success} name="With Assistive Devices" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 4. Learning Outcomes by Disability Type (Radar)
export function LearningOutcomesRadarChart() {
  const data = [
    { disability: 'Hearing Impaired', currentYear: 92.5, previousYear: 89.2 },
    { disability: 'Visually Impaired', currentYear: 94.2, previousYear: 91.5 },
    { disability: 'Locomotor', currentYear: 87.8, previousYear: 85.2 },
    { disability: 'Learning Disability', currentYear: 78.5, previousYear: 75.8 },
    { disability: 'Autism Spectrum', currentYear: 68.2, previousYear: 65.5 },
    { disability: 'Cerebral Palsy', currentYear: 72.5, previousYear: 69.8 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📚 Learning Outcome Attainment by Disability Type</CardTitle>
        <CardDescription>Grade-level competency achievement comparison</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="disability" />
            <PolarRadiusAxis domain={[0, 100]} />
            <Radar name="Current Year %" dataKey="currentYear" stroke={COLORS.primary} fill={COLORS.primary} fillOpacity={0.6} />
            <Radar name="Previous Year %" dataKey="previousYear" stroke={COLORS.accent} fill={COLORS.accent} fillOpacity={0.6} />
            <Legend />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 5. Vocational Education Outcomes
export function VocationalOutcomesChart() {
  const data = [
    { sector: 'IT-ITES', certified: 245, employed: 98, selfEmployed: 28, apprentice: 52 },
    { sector: 'Healthcare', certified: 189, employed: 78, selfEmployed: 22, apprentice: 42 },
    { sector: 'Retail', certified: 156, employed: 52, selfEmployed: 18, apprentice: 35 },
    { sector: 'Automotive', certified: 134, employed: 48, selfEmployed: 15, apprentice: 28 },
    { sector: 'Beauty & Wellness', certified: 98, employed: 35, selfEmployed: 12, apprentice: 18 },
    { sector: 'Tourism', certified: 65, employed: 22, selfEmployed: 8, apprentice: 12 },
    { sector: 'Agriculture', certified: 35, employed: 12, selfEmployed: 5, apprentice: 8 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>💼 Vocational Education: Placement & Employment Outcomes</CardTitle>
        <CardDescription>Certification Rate: 95.2% | Placement Rate: 66.4%</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="sector" angle={-45} textAnchor="end" height={100} />
            <YAxis label={{ value: 'Number of Students', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="certified" fill={COLORS.info} name="Certified" />
            <Bar dataKey="employed" fill={COLORS.success} name="Employed" />
            <Bar dataKey="selfEmployed" fill={COLORS.warning} name="Self-Employed" />
            <Bar dataKey="apprentice" fill={COLORS.purple} name="Apprenticeship" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 6. Dropout Analysis by Disability & Gender
export function DropoutAnalysisChart() {
  const data = [
    { disability: 'Hearing Impaired', boys: 3.2, girls: 3.8, target: 3 },
    { disability: 'Visually Impaired', boys: 2.8, girls: 3.2, target: 3 },
    { disability: 'Locomotor', boys: 4.8, girls: 5.2, target: 3 },
    { disability: 'Learning Disability', boys: 5.5, girls: 6.2, target: 3 },
    { disability: 'Autism', boys: 7.2, girls: 8.5, target: 3 },
    { disability: 'Cerebral Palsy', boys: 6.5, girls: 7.2, target: 3 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📉 Dropout Rate by Disability Type & Gender</CardTitle>
        <CardDescription>
          <Badge variant="destructive">Target: &lt;3%</Badge>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="disability" angle={-45} textAnchor="end" height={100} />
            <YAxis label={{ value: 'Dropout %', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="boys" fill={COLORS.primary} name="Boys Dropout %" />
            <Bar dataKey="girls" fill={COLORS.accent} name="Girls Dropout %" />
            <Line type="monotone" dataKey="target" stroke={COLORS.danger} strokeWidth={3} strokeDasharray="5 5" name="Target (<3%)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 7. Monthly Attendance Trends (Students & Teachers)
export function MonthlyAttendanceTrendsChart() {
  const data = [
    { month: 'Apr', students: 85.2, teachers: 92.1, studentTarget: 90, teacherTarget: 95 },
    { month: 'May', students: 86.5, teachers: 93.2, studentTarget: 90, teacherTarget: 95 },
    { month: 'Jun', students: 87.8, teachers: 94.1, studentTarget: 90, teacherTarget: 95 },
    { month: 'Jul', students: 88.2, teachers: 93.8, studentTarget: 90, teacherTarget: 95 },
    { month: 'Aug', students: 87.5, teachers: 94.5, studentTarget: 90, teacherTarget: 95 },
    { month: 'Sep', students: 88.9, teachers: 95.2, studentTarget: 90, teacherTarget: 95 },
    { month: 'Oct', students: 89.2, teachers: 94.8, studentTarget: 90, teacherTarget: 95 },
    { month: 'Nov', students: 88.5, teachers: 95.1, studentTarget: 90, teacherTarget: 95 },
    { month: 'Dec', students: 87.8, teachers: 94.6, studentTarget: 90, teacherTarget: 95 },
    { month: 'Jan', students: 86.9, teachers: 93.9, studentTarget: 90, teacherTarget: 95 },
    { month: 'Feb', students: 88.1, teachers: 94.7, studentTarget: 90, teacherTarget: 95 },
    { month: 'Mar', students: 89.5, teachers: 95.5, studentTarget: 90, teacherTarget: 95 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>📊 Monthly Attendance Trends (Students & Teachers)</CardTitle>
        <CardDescription>Biometric-verified attendance data | Academic Year 2025-26</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis domain={[80, 100]} label={{ value: 'Attendance %', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="students" stroke={COLORS.primary} strokeWidth={3} name="Student Attendance %" />
            <Line type="monotone" dataKey="teachers" stroke={COLORS.accent} strokeWidth={3} name="Teacher Attendance %" />
            <Line type="monotone" dataKey="studentTarget" stroke={COLORS.success} strokeWidth={2} strokeDasharray="5 5" name="Student Target (90%)" />
            <Line type="monotone" dataKey="teacherTarget" stroke={COLORS.danger} strokeWidth={2} strokeDasharray="5 5" name="Teacher Target (95%)" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 8. AEBAS System Performance
export function AEBASPerformanceChart() {
  const data = [
    { month: 'Apr', uptime: 99.82, syncFailures: 5 },
    { month: 'May', uptime: 99.91, syncFailures: 3 },
    { month: 'Jun', uptime: 99.94, syncFailures: 2 },
    { month: 'Jul', uptime: 99.88, syncFailures: 4 },
    { month: 'Aug', uptime: 99.92, syncFailures: 3 },
    { month: 'Sep', uptime: 99.95, syncFailures: 2 },
    { month: 'Oct', uptime: 99.94, syncFailures: 2 },
    { month: 'Nov', uptime: 99.89, syncFailures: 4 },
    { month: 'Dec', uptime: 99.93, syncFailures: 3 },
    { month: 'Jan', uptime: 99.96, syncFailures: 2 },
    { month: 'Feb', uptime: 99.94, syncFailures: 2 },
    { month: 'Mar', uptime: 99.97, syncFailures: 1 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>🔧 AEBAS System Uptime & Incident Tracking</CardTitle>
        <CardDescription>
          <Badge variant="outline" className="bg-green-50">Target: ≥99.9% Uptime</Badge>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" domain={[99.5, 100]} label={{ value: 'Uptime %', angle: -90, position: 'insideLeft' }} />
            <YAxis yAxisId="right" orientation="right" label={{ value: 'Failures Count', angle: 90, position: 'insideRight' }} />
            <Tooltip />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="uptime" stroke={COLORS.success} strokeWidth={3} name="System Uptime %" />
            <Line yAxisId="right" type="monotone" dataKey="syncFailures" stroke={COLORS.danger} strokeWidth={3} name="Sync Failures" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 9. Grant Utilization by Category
export function GrantUtilizationChart() {
  const data = [
    { category: 'Composite School', utilized: 432500, allocated: 450000 },
    { category: 'Library', utilized: 118750, allocated: 125000 },
    { category: 'Major Repair', utilized: 798500, allocated: 850000 },
    { category: 'Sports & PE', utilized: 258250, allocated: 275000 },
    { category: 'Media', utilized: 78200, allocated: 85000 },
    { category: 'SMC Training', utilized: 42750, allocated: 45000 },
    { category: 'Pre-School', utilized: 176750, allocated: 185000 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>💰 Grant Utilization by Category</CardTitle>
        <CardDescription>Total Utilization: 94.6% (₹19,05,700 of ₹20,15,000)</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} />
            <YAxis label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft' }} />
            <Tooltip formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} />
            <Legend />
            <Bar dataKey="utilized" fill={COLORS.success} name="Utilized (₹)" />
            <Bar dataKey="allocated" fill={COLORS.info} name="Allocated (₹)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

// 10. Social Category Distribution (Pie)
export function SocialCategoryDistributionChart() {
  const data = [
    { name: 'General', value: 4982, percentage: 40.0 },
    { name: 'OBC', value: 3742, percentage: 30.0 },
    { name: 'SC', value: 2486, percentage: 20.0 },
    { name: 'ST', value: 1248, percentage: 10.0 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>🏘️ Social Category Distribution</CardTitle>
        <CardDescription>Total Students: 12,458</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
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

// MASTER CHARTS DASHBOARD
export function PWDChartsCollection() {
  return (
    <div className="space-y-6 p-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        📈 PWD School Management Analytics & Visualizations
      </h2>

      <div className="grid grid-cols-1 gap-6">
        <AttendanceByDisabilityChart />
        <EnrollmentByDisabilityChart />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LearningOutcomesRadarChart />
          <SocialCategoryDistributionChart />
        </div>

        <CWSNDetailedStatsChart />
        <VocationalOutcomesChart />
        <DropoutAnalysisChart />
        <MonthlyAttendanceTrendsChart />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AEBASPerformanceChart />
          <GrantUtilizationChart />
        </div>
      </div>
    </div>
  )
}

