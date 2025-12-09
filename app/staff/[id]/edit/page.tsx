"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  ArrowLeft,
  Save,
  RefreshCw,
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  Calendar,
  CreditCard,
  Briefcase,
  GraduationCap,
} from "lucide-react"
import { normalizeStaff, RawStaff, Staff } from "@/hooks/useStaff"
import { toast } from "@/lib/toast"
import { Badge } from "@/components/ui/badge"

interface StaffApiResponse {
  success: boolean
  data: RawStaff | RawStaff[] | null
  message?: string
  error?: string
}

const safeTrim = (value?: string | null) => value?.trim?.() ?? ""

const toSelectValue = (value: string | number | null | undefined) => {
  if (value === null || value === undefined) return ""
  return value.toString()
}

const parseNumeric = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

const normalizeBooleanInput = (value: string | boolean) => {
  if (typeof value === "boolean") return value
  const normalized = value.trim().toLowerCase()
  if (["yes", "true", "1", "active"].includes(normalized)) return true
  if (["no", "false", "0", "inactive"].includes(normalized)) return false
  return false
}

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
]

const BLOOD_GROUP_OPTIONS = [
  { value: "1", label: "A+" },
  { value: "2", label: "A-" },
  { value: "3", label: "B+" },
  { value: "4", label: "B-" },
  { value: "5", label: "AB+" },
  { value: "6", label: "AB-" },
  { value: "7", label: "O+" },
  { value: "8", label: "O-" },
  { value: "9", label: "Other" },
]

const STAFF_TYPE_OPTIONS = [
  { value: "1", label: "Teaching" },
  { value: "2", label: "Non-Teaching" },
  { value: "3", label: "Administrative" },
  { value: "4", label: "Support" },
]

const DEPARTMENT_OPTIONS = [
  { value: "1", label: "Mathematics" },
  { value: "2", label: "Science" },
  { value: "3", label: "English" },
  { value: "4", label: "Social Studies" },
  { value: "5", label: "Administration" },
  { value: "6", label: "Sports" },
  { value: "7", label: "Arts" },
  { value: "8", label: "Support" },
]

const RELIGION_OPTIONS = [
  { value: "1", label: "Hindu" },
  { value: "2", label: "Muslim" },
  { value: "3", label: "Christian" },
  { value: "4", label: "Sikh" },
  { value: "5", label: "Buddhist" },
  { value: "6", label: "Jain" },
  { value: "7", label: "Other" },
]

const MOTHER_TONGUE_OPTIONS = [
  { value: "1", label: "Hindi" },
  { value: "2", label: "English" },
  { value: "3", label: "Marathi" },
  { value: "4", label: "Gujarati" },
  { value: "5", label: "Bengali" },
  { value: "6", label: "Tamil" },
  { value: "7", label: "Telugu" },
  { value: "8", label: "Kannada" },
  { value: "9", label: "Malayalam" },
  { value: "10", label: "Other" },
  { value: "11", label: "Language 11" },
  { value: "12", label: "Language 12" },
  { value: "13", label: "Language 13" },
]

const CATEGORY_OPTIONS = [
  { value: "general", label: "General" },
  { value: "obc", label: "OBC" },
  { value: "sc", label: "SC" },
  { value: "st", label: "ST" },
  { value: "ews", label: "EWS" },
  { value: "other", label: "Other" },
]

const DISABILITY_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
]

const mapFormToPayload = (form: Partial<Staff>) => ({
  staff_id: form.staff_id,
  first_name: form.first_name,
  last_name: form.last_name,
  name: [safeTrim(form.first_name), safeTrim(form.last_name)].filter(Boolean).join(" ") || form.name,
  date_of_birth: form.date_of_birth,
  gender: form.gender,
  role: form.role,
  is_active: form.is_active,
  school_id: form.school_id,
  qualification: form.qualification,
  email: form.email,
  phone_number: form.phone_number,
  mobile_number: form.mobile_number,
  address: form.address,
  city: form.city,
  pincode: form.pincode,
  blood_group: form.blood_group,
  mother_tongue: form.mother_tongue,
  religion: form.religion,
  social_category: form.social_category ?? (typeof form.category === "string" ? form.category : undefined),
  category: form.category,
  school: form.school,
  udise_code_of_school: form.udise_code_of_school,
  aadhaar_number: form.aadhaar_number,
  name_as_per_aadhaar: form.name_as_per_aadhaar,
  has_disability: form.has_disability,
  disability_type: form.disability_type,
  staff_type: form.staff_type,
  department: form.department,
  facial_data: form.facial_data,
  teaching_staff: form.teaching_staff,
  non_teaching_staff: form.non_teaching_staff,
  vocational_staff: form.vocational_staff,
})

export default function StaffEditPage() {
  const params = useParams()
  const router = useRouter()
  const staffId = params.id as string
  
  const [staff, setStaff] = useState<Staff | null>(null)
  const [formData, setFormData] = useState<Partial<Staff>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔍 Fetching staff for edit, ID:', staffId)
        
        // Fetch single staff member from the dedicated API endpoint
        const response = await fetch(`/api/staff/${staffId}`)
        const data: StaffApiResponse = await response.json()
        
        console.log('📡 API Response:', data)
        
        if (!response.ok) {
          throw new Error(data.message || data.error || 'Failed to fetch staff member')
        }

        if (data.success && data.data) {
          const normalized = Array.isArray(data.data) ? normalizeStaff(data.data[0]) : normalizeStaff(data.data)
          console.log('✅ Staff data loaded successfully:', normalized)
          setStaff(normalized)
          setFormData(normalized)

          toast.success("Staff Loaded", `Loaded data for ${normalized.first_name || ''} ${normalized.last_name || ''}`.trim())
        } else {
          console.error('❌ Failed to fetch staff:', data)
          setError(data.message || 'Staff member not found')
          toast.error("Error", data.message || 'Failed to fetch staff details')
        }
      } catch (err) {
        console.error('💥 Error fetching staff:', err)
        setError('Failed to fetch staff details')
        toast.error("Network Error", 'Failed to fetch staff details. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    if (staffId) {
      fetchStaff()
    }
  }, [staffId])

  const handleInputChange = (field: keyof Staff, value: string | number | boolean | null | undefined) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    if (!staff) return

    try {
      setSaving(true)
      console.log('💾 Saving staff data:', formData)
      
      const payload = mapFormToPayload(formData)

      const response = await fetch(`/api/staff/${staffId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()
      console.log('📤 Save response:', result)

      if (result.success) {
        toast.success("Success", "Staff member updated successfully!")
        router.push(`/staff/${staffId}`)
      } else {
        console.error('❌ Save failed:', result)
        toast.error("Save Failed", result.message || 'Failed to update staff member')
      }
    } catch (err) {
      console.error('💥 Save error:', err)
      toast.error("Network Error", 'Failed to save changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <RefreshCw className="w-8 h-8 animate-spin text-[#fbac1b]" />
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
            <User className="w-16 h-16 text-gray-400 mb-4" />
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
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Edit Staff Member
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Update {staff.first_name} {staff.last_name}'s information
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleSave}
              disabled={saving}
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
            >
              {saving ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Personal Information */}
          <div className="space-y-6">
            {/* Personal Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={formData.first_name || ''}
                      onChange={(e) => handleInputChange('first_name', e.target.value)}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={formData.last_name || ''}
                      onChange={(e) => handleInputChange('last_name', e.target.value)}
                      placeholder="Enter last name"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="date_of_birth">Date of Birth</Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    value={formData.date_of_birth ? formData.date_of_birth.split('T')[0] : ''}
                    onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select 
                      value={toSelectValue(formData.gender)} 
                      onValueChange={(value) => handleInputChange('gender', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {GENDER_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="blood_group">Blood Group</Label>
                    <Select 
                      value={toSelectValue(formData.blood_group)} 
                      onValueChange={(value) => handleInputChange('blood_group', parseNumeric(value) ?? value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                      <SelectContent>
                        {BLOOD_GROUP_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="aadhaar_number">Aadhaar Number</Label>
                  <Input
                    id="aadhaar_number"
                    value={formData.aadhaar_number || ''}
                    onChange={(e) => handleInputChange('aadhaar_number', e.target.value)}
                    placeholder="Enter Aadhaar number"
                    maxLength={12}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <Label htmlFor="phone_number">Phone Number</Label>
                  <Input
                    id="phone_number"
                    value={formData.phone_number || formData.mobile_number || ''}
                    onChange={(e) => {
                      handleInputChange('phone_number', e.target.value)
                      handleInputChange('mobile_number', e.target.value)
                    }}
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address || ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Enter full address"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city || ''}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Enter city"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      value={formData.pincode || ''}
                      onChange={(e) => handleInputChange('pincode', e.target.value)}
                      placeholder="Enter pincode"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Professional Information */}
          <div className="space-y-6">
            {/* Professional Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Professional Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Input
                    id="role"
                    value={formData.role || ''}
                    onChange={(e) => handleInputChange('role', e.target.value)}
                    placeholder="Enter role/position"
                  />
                </div>

                <div>
                  <Label htmlFor="qualification">Qualification</Label>
                  <Input
                    id="qualification"
                    value={formData.qualification || ''}
                    onChange={(e) => handleInputChange('qualification', e.target.value)}
                    placeholder="Enter qualification"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="staff_type">Staff Type</Label>
                    <Select 
                      value={toSelectValue(formData.staff_type)} 
                      onValueChange={(value) => handleInputChange('staff_type', parseNumeric(value) ?? value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select staff type" />
                      </SelectTrigger>
                      <SelectContent>
                        {STAFF_TYPE_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select 
                      value={toSelectValue(formData.department)} 
                      onValueChange={(value) => handleInputChange('department', parseNumeric(value) ?? value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENT_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="school_id">School ID</Label>
                  <Input
                    id="school_id"
                    type="number"
                    value={formData.school_id || ''}
                    onChange={(e) => handleInputChange('school_id', parseInt(e.target.value))}
                    placeholder="Enter school ID"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="is_active">Active Status</Label>
                  <Switch
                    id="is_active"
                    checked={formData.is_active || false}
                    onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Additional Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select 
                      value={toSelectValue(formData.category ?? formData.social_category)} 
                      onValueChange={(value) => {
                        handleInputChange('category', value)
                        handleInputChange('social_category', value)
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="religion">Religion</Label>
                    <Select 
                      value={toSelectValue(formData.religion)} 
                      onValueChange={(value) => handleInputChange('religion', parseNumeric(value) ?? value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select religion" />
                      </SelectTrigger>
                      <SelectContent>
                        {RELIGION_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="mother_tongue">Mother Tongue</Label>
                    <Select 
                      value={toSelectValue(formData.mother_tongue)} 
                      onValueChange={(value) => handleInputChange('mother_tongue', parseNumeric(value) ?? value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select mother tongue" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60">
                        {MOTHER_TONGUE_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="udise_code_of_school">UDISE Code</Label>
                    <Input
                      id="udise_code_of_school"
                      value={formData.udise_code_of_school || ''}
                      onChange={(e) => handleInputChange('udise_code_of_school', e.target.value)}
                      placeholder="Enter UDISE code"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="name_as_per_aadhaar">Name as per Aadhaar</Label>
                  <Input
                    id="name_as_per_aadhaar"
                    value={formData.name_as_per_aadhaar || ''}
                    onChange={(e) => handleInputChange('name_as_per_aadhaar', e.target.value)}
                    placeholder="Enter name as per Aadhaar"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="has_disability">Has Disability</Label>
                    <Select
                      value={toSelectValue(formData.has_disability)}
                      onValueChange={(value) => handleInputChange('has_disability', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        {DISABILITY_OPTIONS.map(option => (
                          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="disability_type">Disability Type</Label>
                    <Input
                      id="disability_type"
                      value={formData.disability_type || ''}
                      onChange={(e) => handleInputChange('disability_type', e.target.value)}
                      placeholder="Enter disability type"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="teaching_staff">Teaching Staff Count</Label>
                    <Input
                      id="teaching_staff"
                      type="number"
                      value={formData.teaching_staff ?? ''}
                      onChange={(e) => handleInputChange('teaching_staff', parseNumeric(e.target.value) ?? undefined)}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="non_teaching_staff">Non Teaching Staff Count</Label>
                    <Input
                      id="non_teaching_staff"
                      type="number"
                      value={formData.non_teaching_staff ?? ''}
                      onChange={(e) => handleInputChange('non_teaching_staff', parseNumeric(e.target.value) ?? undefined)}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label htmlFor="vocational_staff">Vocational Staff Count</Label>
                    <Input
                      id="vocational_staff"
                      type="number"
                      value={formData.vocational_staff ?? ''}
                      onChange={(e) => handleInputChange('vocational_staff', parseNumeric(e.target.value) ?? undefined)}
                      placeholder="0"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Save Button (Mobile) */}
        <div className="mt-8 lg:hidden">
          <Button 
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}
