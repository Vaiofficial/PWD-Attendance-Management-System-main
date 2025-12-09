"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import { useState, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ArrowLeft,
  Edit,
  Download,
  Calendar,
  Heart,
  User,
  Users,
  GraduationCap,
  Activity,
  Fingerprint,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Loader2,
  RefreshCw,
  CreditCard,
} from "lucide-react"

// Types
interface Student {
  student_id: number
  first_name: string
  last_name: string
  aadhaar_number: string
  date_of_birth: string
  is_active: boolean
  created_at: string
  religion?: { name: string }
  address: string
  city: string
  pincode: string
  class?: { name: string }
  section?: { name: string }
  caste?: { name: string }
  mother_tongue?: { name: string }
  category?: { name: string }
  blood_group?: { name: string }
  gender?: { name: string }
  father_name: string
  father_occupation: string
  father_contact: string
  father_aadhar_number: string
  mother_name: string
  mother_occupation: string
  mother_contact: string
  mother_aadhar_number: string
  admission_number: string
  roll_number: string
  admission_date: string
  medical_conditions: string
  allergies: string
  current_medications: string
  emergency_contact: string
  schoolname?: { school_name: string }
  any_disabilities?: any[]
  disability_type?: string
  facial_data?: string
  udid_code?: string
  udid_card?: string | null
}


const attendanceData = [
  { month: "Apr", percentage: 95, present: 20, absent: 1 },
  { month: "May", percentage: 88, present: 22, absent: 3 },
  { month: "Jun", percentage: 92, present: 23, absent: 2 },
  { month: "Jul", percentage: 90, present: 18, absent: 2 },
  { month: "Aug", percentage: 94, present: 23, absent: 1 },
  { month: "Sep", percentage: 89, present: 21, absent: 2 },
  { month: "Oct", percentage: 96, present: 24, absent: 1 },
  { month: "Nov", percentage: 91, present: 20, absent: 2 },
  { month: "Dec", percentage: 93, present: 22, absent: 1 },
  { month: "Jan", percentage: 87, present: 13, absent: 2 },
]

const recentActivity = [
  { date: "2024-01-15", time: "09:15 AM", action: "Check-in", method: "Face Recognition", status: "success" },
  { date: "2024-01-15", time: "03:30 PM", action: "Check-out", method: "Face Recognition", status: "success" },
  { date: "2024-01-14", time: "09:20 AM", action: "Check-in", method: "Fingerprint", status: "success" },
  { date: "2024-01-14", time: "03:25 PM", action: "Check-out", method: "Fingerprint", status: "success" },
  { date: "2024-01-13", time: "09:25 AM", action: "Check-in", method: "Face Recognition", status: "success" },
  { date: "2024-01-12", time: "09:18 AM", action: "Check-in", method: "Face Recognition", status: "failed" },
  { date: "2024-01-12", time: "09:19 AM", action: "Check-in", method: "Fingerprint", status: "success" },
]

export default function StudentDetailPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const studentId = params.id as string
  const schoolId = searchParams.get('schoolId')
  
  const [activeTab, setActiveTab] = useState("overview")
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showUDIDModal, setShowUDIDModal] = useState(false)

  // Fetch student data
  const fetchStudent = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/students/${studentId}`)
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Student not found')
        }
        throw new Error('Failed to fetch student data')
      }
      
      const data = await response.json()
      setStudent(data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (studentId) {
      fetchStudent()
    }
  }, [studentId])


  // Helper functions
  const getStudentName = (student: Student) => `${student.first_name} ${student.last_name}`.trim()
  
  // Helper function to render display fields
  const renderDisplayField = (
    label: string,
    field: keyof Student,
    value?: string
  ) => {
    const displayValue = value || (student ? student[field] as string : '') || 'N/A'

    return (
      <div>
        <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</Label>
        <p className="text-sm text-gray-900 dark:text-white">{displayValue}</p>
      </div>
    )
  }
  
  const getStudentDisabilities = (student: Student) => {
    if (!student.any_disabilities || student.any_disabilities.length === 0) {
      return ["None"]
    }
    // Handle different disability data structures
    return student.any_disabilities.map(d => {
      if (typeof d === 'string') return d
      if (d && d.disability_name) return d.disability_name
      if (d && d.name) return d.name
      return 'Disability'
    })
  }
  
  const hasDisability = (student: Student) => {
    return student.any_disabilities && student.any_disabilities.length > 0
  }
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return <Badge className="bg-green-100 text-green-800">Active</Badge>
    } else {
      return <Badge className="bg-red-100 text-red-800">Inactive</Badge>
    }
  }

  const getAttendanceTrend = () => {
    const lastTwoMonths = attendanceData.slice(-2)
    const trend = lastTwoMonths[1].percentage - lastTwoMonths[0].percentage
    return trend > 0 ? "up" : trend < 0 ? "down" : "stable"
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <RefreshCw className="w-8 h-8 animate-spin text-[#fbac1b]" />
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-6">
            {schoolId ? (
              <Button 
                onClick={() => window.location.href = `/schools/${schoolId}?tab=students`}
                variant="outline"
                className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to School
              </Button>
            ) : (
              <Button 
                onClick={() => window.location.href = '/students'}
                variant="outline"
                className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Students
              </Button>
            )}
          </div>
          
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  // No student data
  if (!student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-6">
            {schoolId ? (
              <Button 
                onClick={() => window.location.href = `/schools/${schoolId}?tab=students`}
                variant="outline"
                className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to School
              </Button>
            ) : (
              <Button 
                onClick={() => window.location.href = '/students'}
                variant="outline"
                className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Students
              </Button>
            )}
          </div>
          
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Student not found</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            {schoolId ? (
              <Button 
                onClick={() => window.location.href = `/schools/${schoolId}?tab=students`}
                variant="outline"
                className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to School
              </Button>
            ) : (
              <Button 
                onClick={() => window.location.href = '/students'}
                variant="outline"
                className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Students
              </Button>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Student Profile</h1>
              <p className="text-gray-600 dark:text-gray-400">Detailed information and records for {getStudentName(student)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button 
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
              onClick={() => window.location.href = `/students/${studentId}/edit`}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

      {/* Student Header Card */}
      <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={student.facial_data ? `/api/directus/assets/${student.facial_data}` : "/placeholder.svg"} alt={getStudentName(student)} />
              <AvatarFallback className="text-lg">
                {getStudentName(student)
                  .split(" ")
                  .map((n) => n[0])
                  .join("").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{getStudentName(student)}</h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    {student.class?.name || 'N/A'} {student.section?.name ? `- ${student.section.name}` : ''} • Roll No: {student.roll_number || 'N/A'}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>UDID Card No.: {student.udid_code || `STU${student.student_id.toString().padStart(3, '0')}`}</span>
                    <button
                      onClick={() => setShowUDIDModal(true)}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-white rounded transition-colors text-xs font-medium"
                      title="View UDID Card"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      <span>View Card</span>
                    </button>
                    <span>• Admission: {student.admission_number || 'N/A'}</span>
                  </div>
                </div>
                {getStatusBadge(student.is_active)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Attendance</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-bold text-blue-600">N/A</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                    <Fingerprint className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Biometric Status</p>
                    <div className="flex items-center gap-2">
                      {student.facial_data ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">Enrolled</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-red-600">Pending</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                    <Heart className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Special Needs</p>
                    <p className="text-sm text-purple-600">
                      {!hasDisability(student) ? "None" : getStudentDisabilities(student).join(", ")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Information Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="family">Family</TabsTrigger>
          <TabsTrigger value="medical">Medical</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {renderDisplayField("Date of Birth", "date_of_birth", formatDate(student.date_of_birth))}
                  <div>
                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Gender</Label>
                    <p className="text-sm text-gray-900 dark:text-white">{student.gender?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Blood Group</Label>
                    <p className="text-sm text-gray-900 dark:text-white">{student.blood_group?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Religion</Label>
                    <p className="text-sm text-gray-900 dark:text-white">{student.religion?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</Label>
                    <p className="text-sm text-gray-900 dark:text-white">{student.category?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Mother Tongue</Label>
                    <p className="text-sm text-gray-900 dark:text-white">{student.mother_tongue?.name || 'N/A'}</p>
                  </div>
                </div>
                {renderDisplayField("Aadhaar Number", "aadhaar_number")}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {renderDisplayField("Address", "address")}
                  {renderDisplayField("City", "city")}
                  {renderDisplayField("Pincode", "pincode")}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-[#fbac1b]" />
                  Academic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {renderDisplayField("Admission Date", "admission_date", student.admission_date ? formatDate(student.admission_date) : 'N/A')}
                  <div>
                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">School</Label>
                    <p className="text-sm text-gray-900 dark:text-white">{student.schoolname?.school_name || 'N/A'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {renderDisplayField("Admission Number", "admission_number")}
                  {renderDisplayField("Roll Number", "roll_number")}
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Class & Section</Label>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {student.class?.name || 'N/A'} {student.section?.name ? `- ${student.section.name}` : ''}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Attendance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-2">92%</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Overall Attendance</p>
                    </div>
                    <Progress value={92} className="h-2" />
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-green-600">184</div>
                        <div className="text-gray-600 dark:text-gray-400">Present Days</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-red-600">16</div>
                        <div className="text-gray-600 dark:text-gray-400">Absent Days</div>
                      </div>
                    </div>
                  </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Monthly Attendance Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {attendanceData.map((month) => (
                    <div key={month.month} className="flex items-center gap-4">
                      <div className="w-12 text-sm font-medium">{month.month}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">{month.percentage}%</span>
                          <span className="text-xs text-gray-500">
                            {month.present}P / {month.absent}A
                          </span>
                        </div>
                        <Progress value={month.percentage} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Family Tab */}
        <TabsContent value="family" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Father Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {renderDisplayField("Name", "father_name")}
                {renderDisplayField("Occupation", "father_occupation")}
                {renderDisplayField("Contact Number", "father_contact")}
                {renderDisplayField("Aadhaar Number", "father_aadhar_number")}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Mother Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {renderDisplayField("Name", "mother_name")}
                {renderDisplayField("Occupation", "mother_occupation")}
                {renderDisplayField("Contact Number", "mother_contact")}
                {renderDisplayField("Aadhaar Number", "mother_aadhar_number")}
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#fbac1b]" />
                Guardian & Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Guardian Name</Label>
                  <p className="text-sm text-gray-900 dark:text-white">{student.father_name || student.mother_name || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Relation</Label>
                  <p className="text-sm text-gray-900 dark:text-white">{student.father_name ? 'Father' : student.mother_name ? 'Mother' : 'N/A'}</p>
                </div>
                {renderDisplayField("Emergency Contact", "emergency_contact")}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Medical Tab */}
        <TabsContent value="medical" className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-[#fbac1b]" />
                Medical Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">Disabilities</Label>
                  <div className="mt-2">
                    {!hasDisability(student) ? (
                      <Badge variant="secondary">No Disabilities</Badge>
                    ) : (
                      <div className="space-y-2">
                        {getStudentDisabilities(student).map((disability) => (
                          <Badge key={disability} className="bg-purple-100 text-purple-800 mr-2">
                            {disability}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {renderDisplayField("Disability Type", "disability_type")}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderDisplayField("Medical Conditions", "medical_conditions")}
                {renderDisplayField("Allergies", "allergies")}
              </div>

              {renderDisplayField("Current Medications", "current_medications")}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-[#fbac1b]" />
                Recent Attendance Activity
              </CardTitle>
              <CardDescription>Latest biometric attendance records and system interactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div
                      className={`p-2 rounded-lg ${
                        activity.status === "success"
                          ? "bg-green-100 dark:bg-green-900/20"
                          : "bg-red-100 dark:bg-red-900/20"
                      }`}
                    >
                      {activity.status === "success" ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 dark:text-white">{activity.action}</p>
                        <span className="text-sm text-gray-500">
                          {activity.date} at {activity.time}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Method: {activity.method}</p>
                    </div>
                    <Badge
                      className={
                        activity.status === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }
                    >
                      {activity.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>

      {/* UDID Card Modal */}
      <Dialog open={showUDIDModal} onOpenChange={setShowUDIDModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>UDID Card - {student.udid_code || `STU${student.student_id.toString().padStart(3, '0')}`}</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-4">
            {student.udid_card ? (
              <img
                src={`/api/directus/assets/${student.udid_card}`}
                alt="UDID Card"
                className="max-w-full h-auto rounded-lg shadow-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/udid-card-sample.png'
                }}
              />
            ) : (
              <img
                src="/udid-card-sample.png"
                alt="UDID Card Sample"
                className="max-w-full h-auto rounded-lg shadow-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/placeholder.svg'
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
