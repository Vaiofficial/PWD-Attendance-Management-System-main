// API functions for reports and analytics

export interface ReportTemplate {
  id: string
  name: string
  description: string
  type: 'attendance' | 'device' | 'school' | 'district'
  parameters: ReportParameter[]
}

export interface ReportParameter {
  name: string
  label: string
  type: 'date' | 'daterange' | 'select' | 'multiselect'
  required: boolean
  options?: { value: string; label: string }[]
}

export interface GeneratedReport {
  id: string
  title: string
  type: string
  status: 'pending' | 'completed' | 'failed'
  filePath?: string
  generatedBy: string
  createdAt: string
  completedAt?: string
  parameters: Record<string, any>
}

export interface AttendanceAnalytics {
  totalStudents: number
  averageAttendance: number
  attendanceTrend: {
    date: string
    percentage: number
  }[]
  districtWiseAttendance: {
    district: string
    percentage: number
    students: number
  }[]
  disabilityTypeAttendance: {
    type: string
    percentage: number
    students: number
  }[]
}

// Mock API functions
export async function getReportTemplates(): Promise<ReportTemplate[]> {
  await new Promise(resolve => setTimeout(resolve, 300))
  
  return [
    {
      id: '1',
      name: 'Daily Attendance Report',
      description: 'Daily attendance summary for selected schools',
      type: 'attendance',
      parameters: [
        {
          name: 'date',
          label: 'Report Date',
          type: 'date',
          required: true
        },
        {
          name: 'schools',
          label: 'Schools',
          type: 'multiselect',
          required: false,
          options: [
            { value: 'all', label: 'All Schools' },
            { value: 'MH-MU-001', label: 'Maharashtra School for the Blind' }
          ]
        }
      ]
    },
    {
      id: '2',
      name: 'Monthly Attendance Analysis',
      description: 'Comprehensive monthly attendance analysis',
      type: 'attendance',
      parameters: [
        {
          name: 'month',
          label: 'Month',
          type: 'select',
          required: true,
          options: [
            { value: '2025-01', label: 'January 2025' },
            { value: '2024-12', label: 'December 2024' }
          ]
        },
        {
          name: 'district',
          label: 'District',
          type: 'select',
          required: false,
          options: [
            { value: 'all', label: 'All Districts' },
            { value: 'mumbai', label: 'Mumbai Suburban' }
          ]
        }
      ]
    },
    {
      id: '3',
      name: 'Device Status Report',
      description: 'Current status of all biometric devices',
      type: 'device',
      parameters: [
        {
          name: 'includeOffline',
          label: 'Include Offline Devices',
          type: 'select',
          required: false,
          options: [
            { value: 'true', label: 'Yes' },
            { value: 'false', label: 'No' }
          ]
        }
      ]
    }
  ]
}

export async function generateReport(templateId: string, parameters: Record<string, any>): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 2000))
  
  // Return report ID
  return Math.random().toString(36).substr(2, 9)
}

export async function getGeneratedReports(): Promise<GeneratedReport[]> {
  await new Promise(resolve => setTimeout(resolve, 400))
  
  return [
    {
      id: '1',
      title: 'Daily Attendance Report - January 8, 2025',
      type: 'attendance',
      status: 'completed',
      filePath: '/reports/daily-attendance-2025-01-08.pdf',
      generatedBy: 'Admin User',
      createdAt: '2025-01-08T10:30:00Z',
      completedAt: '2025-01-08T10:32:00Z',
      parameters: { date: '2025-01-08', schools: 'all' }
    },
    {
      id: '2',
      title: 'Device Status Report',
      type: 'device',
      status: 'pending',
      generatedBy: 'Admin User',
      createdAt: '2025-01-08T11:00:00Z',
      parameters: { includeOffline: 'true' }
    }
  ]
}

export async function downloadReport(reportId: string): Promise<Blob> {
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Mock PDF content
  const pdfContent = new Blob(['Mock PDF content'], { type: 'application/pdf' })
  return pdfContent
}

export async function getAttendanceAnalytics(dateRange: { start: string; end: string }): Promise<AttendanceAnalytics> {
  await new Promise(resolve => setTimeout(resolve, 800))
  
  return {
    totalStudents: 38651,
    averageAttendance: 87.4,
    attendanceTrend: [
      { date: '2025-01-01', percentage: 85.2 },
      { date: '2025-01-02', percentage: 87.1 },
      { date: '2025-01-03', percentage: 89.3 },
      { date: '2025-01-04', percentage: 86.7 },
      { date: '2025-01-05', percentage: 88.9 },
      { date: '2025-01-06', percentage: 90.1 },
      { date: '2025-01-07', percentage: 87.8 },
      { date: '2025-01-08', percentage: 89.2 }
    ],
    districtWiseAttendance: [
      { district: 'Mumbai Suburban', percentage: 92.1, students: 3007 },
      { district: 'Nagpur', percentage: 91.3, students: 3647 },
      { district: 'Nanded', percentage: 89.5, students: 2655 },
      { district: 'Pune', percentage: 88.7, students: 3404 },
      { district: 'Latur', percentage: 87.9, students: 2519 }
    ],
    disabilityTypeAttendance: [
      { type: 'Visually Impaired', percentage: 89.8, students: 12450 },
      { type: 'Hearing Impaired', percentage: 88.2, students: 11230 },
      { type: 'Locomotor Disabled', percentage: 87.1, students: 10890 },
      { type: 'Intellectually Disabled', percentage: 86.4, students: 8744 }
    ]
  }
}
