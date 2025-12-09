"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Edit,
  Building,
  GraduationCap,
  User,
  Hash,
  RefreshCw,
  CreditCard,
  Briefcase,
  Globe,
  Users,
} from "lucide-react"
import { Staff, normalizeStaff, RawStaff } from "@/hooks/useStaff"

interface StaffApiResponse {
  success: boolean
  data: RawStaff | RawStaff[] | null
  message?: string
  error?: string
}

const safeTrim = (value?: string | null) => value?.trim?.() ?? ""

const formatDate = (value?: string | null) => {
  if (!value) return "Not provided"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return date.toLocaleDateString()
}

const capitalizeWords = (value: string) => value.split(/\s|_/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ")

const formatGender = (value: Staff["gender"]) => {
  if (typeof value === "string") {
    return capitalizeWords(value)
  }
  if (value === 1) return "Male"
  if (value === 2) return "Female"
  if (value === 3) return "Other"
  return "Not specified"
}

const formatBloodGroup = (value: Staff["blood_group"]) => {
  const mapping: Record<string, string> = {
    "1": "A+",
    "2": "A-",
    "3": "B+",
    "4": "B-",
    "5": "AB+",
    "6": "AB-",
    "7": "O+",
    "8": "O-",
  }

  if (typeof value === "number") {
    return mapping[String(value)] ?? `Group ${value}`
  }

  if (typeof value === "string" && value.trim()) {
    return mapping[value.trim()] ?? value.toUpperCase()
  }

  return "Not specified"
}

const formatCategory = (value: Staff["social_category"] | Staff["category"]) => {
  if (typeof value === "string" && value.trim()) {
    return capitalizeWords(value.trim())
  }
  if (typeof value === "number") {
    return `Category ${value}`
  }
  return "Not specified"
}

const formatEnumeration = (value: string | number | null | undefined, label: string) => {
  if (typeof value === "string" && value.trim()) {
    return capitalizeWords(value.trim())
  }
  if (typeof value === "number") {
    return `${label} ${value}`
  }
  return "Not specified"
}

const formatBooleanString = (value?: string | null) => {
  const trimmed = safeTrim(value).toLowerCase()
  if (!trimmed) return "Not specified"
  if (["yes", "true", "1", "y"].includes(trimmed)) return "Yes"
  if (["no", "false", "0", "n"].includes(trimmed)) return "No"
  return capitalizeWords(trimmed)
}

const resolvePhoneNumber = (member: Staff) => {
  const phone = safeTrim(member.phone_number)
  if (phone) return phone
  const mobile = safeTrim(member.mobile_number)
  if (mobile) return mobile
  return "Not provided"
}

const STAFF_TYPE_OPTIONS: Record<string, string> = {
  "1": "Teaching",
  "2": "Non-Teaching",
  "3": "Administrative",
  "4": "Support",
}

const DEPARTMENT_OPTIONS: Record<string, string> = {
  "1": "Mathematics",
  "2": "Science",
  "3": "English",
  "4": "Social Studies",
  "5": "Administration",
  "6": "Sports",
  "7": "Arts",
  "8": "Support",
}

const MOTHER_TONGUE_OPTIONS: Record<string, string> = {
  "1": "Hindi",
  "2": "English",
  "3": "Marathi",
  "4": "Gujarati",
  "5": "Bengali",
  "6": "Tamil",
  "7": "Telugu",
  "8": "Kannada",
  "9": "Malayalam",
  "10": "Other",
  "11": "Language 11",
  "12": "Language 12",
  "13": "Language 13",
}

const RELIGION_OPTIONS: Record<string, string> = {
  "1": "Hindu",
  "2": "Muslim",
  "3": "Christian",
  "4": "Sikh",
  "5": "Buddhist",
  "6": "Jain",
  "7": "Other",
}

const CATEGORY_OPTIONS: Record<string, string> = {
  general: "General",
  obc: "OBC",
  sc: "SC",
  st: "ST",
  ews: "EWS",
  other: "Other",
}

const getOptionLabel = (value: string | number | null | undefined, options: Record<string, string>, fallbackLabel: string) => {
  if (value === null || value === undefined) return fallbackLabel
  const key = typeof value === "number" ? String(value) : value.toString().trim()
  return options[key] ?? fallbackLabel
}

export default function StaffViewPage() {
  const params = useParams()
  const router = useRouter()
  const staffId = params.id as string
  
  const [staff, setStaff] = useState<Staff | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch single staff member from the dedicated API endpoint
        const response = await fetch(`/api/staff/${staffId}`)
        const data: StaffApiResponse = await response.json()
        
        if (!response.ok) {
          throw new Error(data.message || data.error || 'Failed to fetch staff member')
        }

        if (data.success && data.data) {
          if (Array.isArray(data.data)) {
            const normalized = data.data.length ? normalizeStaff(data.data[0]) : null
            setStaff(normalized)
          } else {
            setStaff(normalizeStaff(data.data))
          }
        } else {
          setError(data.message || 'Staff member not found')
        }
      } catch (err) {
        console.error('Error fetching staff member:', err)
        setError('Failed to fetch staff member details')
      } finally {
        setLoading(false)
      }
    }

    if (staffId) {
      fetchStaff()
    }
  }, [staffId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8 space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-3">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-10 w-32" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-28" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="border-0 shadow-lg bg-white/60 dark:bg-gray-800/60">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-5 rounded-full" />
                      <Skeleton className="h-5 w-32" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Array.from({ length: 6 }).map((_, fieldIndex) => (
                        <div key={fieldIndex} className="space-y-2">
                          <Skeleton className="h-3 w-20" />
                          <Skeleton className="h-4 w-full" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="space-y-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="border-0 shadow-lg bg-white/60 dark:bg-gray-800/60">
                  <CardHeader>
                    <Skeleton className="h-5 w-32" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Array.from({ length: 4 }).map((_, itemIndex) => (
                      <div key={itemIndex} className="flex items-center justify-between gap-4">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-20" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !staff) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <Users className="w-16 h-16 text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Staff Member Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <Button onClick={() => router.push('/staff')} className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Staff
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button 
              onClick={() => router.back()}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Staff
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{staff.name || 'Staff Member'}</h1>
              <p className="text-gray-600 dark:text-gray-400">Staff Details & Information</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => router.push(`/staff/${staffId}/edit`)}
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Staff
            </Button>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <Badge
            variant={staff.is_active ? "default" : "secondary"}
            className={
              staff.is_active ? "bg-green-100 text-green-800 hover:bg-green-100" : ""
            }
          >
            {staff.status}
          </Badge>
          <Badge variant="outline">ID: {staff.staff_id}</Badge>
          <Badge variant="outline">Role: {staff.role}</Badge>
          {staff.udise_code_of_school && (
            <Badge variant="outline">UDISE: {staff.udise_code_of_school}</Badge>
          )}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Core Profile */}
          <div className="xl:col-span-2 space-y-8">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DetailItem label="Full Name" value={staff.name} />
                  <DetailItem label="Name as per Aadhaar" value={staff.name_as_per_aadhaar} />
                  <DetailItem label="Date of Birth" value={formatDate(staff.date_of_birth)} />
                  <DetailItem label="Gender" value={formatGender(staff.gender)} />
                  <DetailItem label="Social Category" value={getOptionLabel(staff.social_category ?? staff.category, CATEGORY_OPTIONS, formatCategory(staff.social_category ?? staff.category))} />
                  <DetailItem label="Aadhaar Number" value={staff.aadhaar_number} />
                  <DetailItem label="Blood Group" value={formatBloodGroup(staff.blood_group)} />
                  <DetailItem label="Disability" value={formatBooleanString(staff.has_disability)} />
                  <DetailItem label="Disability Type" value={staff.disability_type} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Contact & Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DetailItem label="Email" value={staff.email} />
                  <DetailItem label="Phone" value={resolvePhoneNumber(staff)} />
                  <DetailItem label="Mobile" value={staff.mobile_number} />
                  <DetailItem label="City" value={staff.city} />
                  <DetailItem label="Pincode" value={staff.pincode} />
                </div>
                <DetailItem label="Address" value={staff.address || staff.full_address} fullWidth />
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Professional Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DetailItem label="Role" value={staff.role} />
                  <DetailItem label="Staff Type" value={getOptionLabel(staff.staff_type ?? null, STAFF_TYPE_OPTIONS, formatEnumeration(staff.staff_type, 'Type'))} />
                  <DetailItem label="Department" value={getOptionLabel(staff.department ?? null, DEPARTMENT_OPTIONS, formatEnumeration(staff.department, 'Department'))} />
                  <DetailItem label="Qualification" value={staff.qualification} />
                  <DetailItem label="Mother Tongue" value={getOptionLabel(staff.mother_tongue ?? null, MOTHER_TONGUE_OPTIONS, formatEnumeration(staff.mother_tongue, 'Language'))} />
                  <DetailItem label="Religion" value={getOptionLabel(staff.religion ?? null, RELIGION_OPTIONS, formatEnumeration(staff.religion, 'Religion'))} />
                  <DetailItem
                    label="School"
                    value={staff.school_display || (staff.school_name ? staff.school_name : staff.school_id ? `School ID ${staff.school_id}` : 'N/A')}
                    onClick={() => {
                      if (staff.school_id) {
                        router.push(`/schools/${staff.school_id}`)
                      }
                    }}
                    clickable={Boolean(staff.school_id)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <DetailItem label="Teaching Staff" value={formatEnumeration(staff.teaching_staff, 'Count')} />
                  <DetailItem label="Non Teaching Staff" value={formatEnumeration(staff.non_teaching_staff, 'Count')} />
                  <DetailItem label="Vocational Staff" value={formatEnumeration(staff.vocational_staff, 'Count')} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hash className="w-5 h-5" />
                  Timeline & Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <SidebarItem icon={Calendar} label="Joined" value={formatDate(staff.created_at)} />
                <SidebarItem icon={Calendar} label="Last Updated" value={formatDate(staff.updated_at)} />
                <SidebarItem icon={Building} label="Current School" value={staff.school_id ?? 'N/A'} />
                <SidebarItem icon={MapPin} label="Location" value={staff.city} />
                <SidebarItem icon={Hash} label="Pincode" value={staff.pincode} />
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Identity & Biometrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <DetailItem label="Facial Data Signature" value={staff.facial_data} mono fullWidth />
                <DetailItem label="Directus User ID" value={staff.user ?? 'Not linked'} />
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={() => router.push(`/staff/${staffId}/edit`)}
                  className="w-full bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Staff Member
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.print()}
                >
                  <GraduationCap className="w-4 h-4 mr-2" />
                  Print Details
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

interface DetailItemProps {
  label: string
  value?: string | number | null
  fullWidth?: boolean
  mono?: boolean
}

const DetailItem = ({ label, value, fullWidth, mono, onClick, clickable }: DetailItemProps & { onClick?: () => void; clickable?: boolean }) => {
  const displayValue = value === null || value === undefined || value === '' || value === 'Not provided'
    ? 'Not provided'
    : value

  return (
    <div className={fullWidth ? "col-span-full" : undefined}>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
      <p
        className={`mt-1 text-base font-semibold ${mono ? 'font-mono break-all text-sm' : ''} ${clickable ? 'text-[#fbac1b] cursor-pointer hover:underline' : 'text-gray-900 dark:text-white'}`}
        onClick={clickable ? onClick : undefined}
        role={clickable ? 'button' : undefined}
        tabIndex={clickable ? 0 : undefined}
        onKeyDown={clickable ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onClick?.()
          }
        } : undefined}
      >
        {displayValue}
      </p>
    </div>
  )
}

interface SidebarItemProps {
  icon: typeof Calendar
  label: string
  value?: string | number | null
}

const SidebarItem = ({ icon: Icon, label, value }: SidebarItemProps) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
    <div className="flex items-center gap-2">
      <Icon className="w-4 h-4 text-gray-500" />
      <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
    </div>
    <span className="text-sm font-semibold text-gray-900 dark:text-white">
      {value && value !== 'Not provided' ? value : 'Not provided'}
    </span>
  </div>
)
