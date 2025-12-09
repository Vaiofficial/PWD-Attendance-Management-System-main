"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  Save,
  RefreshCw,
  User,
  GraduationCap,
  Heart,
  Users,
} from "lucide-react"
import { toast } from "@/lib/toast"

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
}

export default function StudentEditPage() {
  const params = useParams()
  const router = useRouter()
  const studentId = params.id as string
  
  const [student, setStudent] = useState<Student | null>(null)
  const [formData, setFormData] = useState<Partial<Student>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔍 Fetching student for edit, ID:', studentId)
        
        // Fetch single student from the dedicated API endpoint
        const response = await fetch(`/api/students/${studentId}`)
        const data = await response.json()
        
        console.log('📡 API Response:', data)
        
        if (data.data) {
          console.log('✅ Student data loaded successfully:', data.data)
          setStudent(data.data)
          
          // Only include editable fields in form data, exclude relational fields
          const editableFields = [
            'first_name', 'last_name', 'aadhaar_number', 'date_of_birth',
            'address', 'city', 'pincode', 'father_name', 'father_occupation',
            'father_contact', 'father_aadhar_number', 'mother_name', 'mother_occupation',
            'mother_contact', 'mother_aadhar_number', 'admission_number', 'roll_number',
            'admission_date', 'medical_conditions', 'allergies', 'current_medications',
            'emergency_contact', 'disability_type'
          ]
          
          const formDataFiltered: any = {}
          editableFields.forEach(field => {
            if (data.data[field] !== undefined) {
              formDataFiltered[field] = data.data[field]
            }
          })
          
          setFormData(formDataFiltered)
          
          toast.success("Student Loaded", `Loaded data for ${data.data.first_name} ${data.data.last_name}`)
        } else {
          console.error('❌ Failed to fetch student:', data)
          setError(data.error || 'Student not found')
          toast.error("Error", data.error || 'Failed to fetch student details')
        }
      } catch (err) {
        console.error('💥 Error fetching student:', err)
        setError('Failed to fetch student details')
        toast.error("Network Error", 'Failed to fetch student details. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    if (studentId) {
      fetchStudent()
    }
  }, [studentId])

  const handleInputChange = (field: keyof Student, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    if (!student) {
      console.error('❌ No student data available for saving')
      return
    }
    
    // Show loading toast
    const savingToast = toast.loading("Saving...", 'Updating student information')
    
    try {
      setSaving(true)
      setError(null)
      
      console.log('💾 Saving student data:', formData)
      console.log('👨‍🎓 Original student data:', student)
      console.log('📋 Form data keys:', Object.keys(formData))
      console.log('📋 Original student keys:', student ? Object.keys(student) : 'No student data')
      
      // Log each field being sent
      Object.entries(formData).forEach(([key, value]) => {
        console.log(`📝 Field ${key}:`, value, `(type: ${typeof value})`)
      })
      
      // Make PATCH request to update the student
      const response = await fetch(`/api/students/${studentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      
      const result = await response.json()
      console.log('📡 Save response:', result)
      console.log('📊 Response status:', response.status)
      
      if (response.ok && result.success) {
        console.log('✅ Student updated successfully:', result)
        
        // Dismiss loading toast and show success
        toast.dismiss(savingToast)
        toast.success("Success!", 'Student information updated successfully')
        
        // Wait a moment then navigate back to view page
        setTimeout(() => {
          router.push(`/students/${studentId}`)
        }, 1500)
      } else {
        console.error('❌ Failed to save student:', result)
        setError(result.error || result.message || 'Failed to save student data')
        
        toast.dismiss(savingToast)
        toast.error("Save Failed", result.error || result.message || 'Failed to save student data')
      }
    } catch (err) {
      console.error('💥 Error saving student:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to save student data'
      setError(errorMessage)
      
      toast.dismiss(savingToast)
      toast.error("Network Error", errorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    router.push(`/students/${studentId}`)
  }

  // Helper functions
  const getStudentName = (student: Student) => `${student.first_name} ${student.last_name}`.trim()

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
  if (error || !student) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-6">
            <Button 
              onClick={() => router.push('/students')}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Students
            </Button>
          </div>
          
          <div className="text-center py-12">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">{error || 'Student not found'}</p>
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
            <Button 
              onClick={() => router.push('/students')}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Students
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Edit Student</h1>
              <p className="text-gray-600 dark:text-gray-400">Edit information for {getStudentName(student)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleCancel}
              variant="outline"
              disabled={saving}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
              disabled={saving}
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Personal Information */}
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-[#fbac1b]" />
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
                  value={formData.date_of_birth || ''}
                  onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="aadhaar_number">Aadhaar Number</Label>
                <Input
                  id="aadhaar_number"
                  value={formData.aadhaar_number || ''}
                  onChange={(e) => handleInputChange('aadhaar_number', e.target.value)}
                  placeholder="Enter Aadhaar number"
                />
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address || ''}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Enter address"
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

          {/* Academic Information */}
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#fbac1b]" />
                Academic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="admission_date">Admission Date</Label>
                <Input
                  id="admission_date"
                  type="date"
                  value={formData.admission_date || ''}
                  onChange={(e) => handleInputChange('admission_date', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="admission_number">Admission Number</Label>
                  <Input
                    id="admission_number"
                    value={formData.admission_number || ''}
                    onChange={(e) => handleInputChange('admission_number', e.target.value)}
                    placeholder="Enter admission number"
                  />
                </div>
                <div>
                  <Label htmlFor="roll_number">Roll Number</Label>
                  <Input
                    id="roll_number"
                    value={formData.roll_number || ''}
                    onChange={(e) => handleInputChange('roll_number', e.target.value)}
                    placeholder="Enter roll number"
                  />
                </div>
              </div>

              <div>
                <Label>Class & Section</Label>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {student.class?.name || 'N/A'} {student.section?.name ? `- ${student.section.name}` : ''}
                </div>
              </div>

              <div>
                <Label>School</Label>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {student.schoolname?.school_name || 'N/A'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Father Information */}
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-[#fbac1b]" />
                Father Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="father_name">Father Name</Label>
                <Input
                  id="father_name"
                  value={formData.father_name || ''}
                  onChange={(e) => handleInputChange('father_name', e.target.value)}
                  placeholder="Enter father's name"
                />
              </div>

              <div>
                <Label htmlFor="father_occupation">Father Occupation</Label>
                <Input
                  id="father_occupation"
                  value={formData.father_occupation || ''}
                  onChange={(e) => handleInputChange('father_occupation', e.target.value)}
                  placeholder="Enter father's occupation"
                />
              </div>

              <div>
                <Label htmlFor="father_contact">Father Contact</Label>
                <Input
                  id="father_contact"
                  value={formData.father_contact || ''}
                  onChange={(e) => handleInputChange('father_contact', e.target.value)}
                  placeholder="Enter father's contact number"
                />
              </div>

              <div>
                <Label htmlFor="father_aadhar_number">Father Aadhaar Number</Label>
                <Input
                  id="father_aadhar_number"
                  value={formData.father_aadhar_number || ''}
                  onChange={(e) => handleInputChange('father_aadhar_number', e.target.value)}
                  placeholder="Enter father's Aadhaar number"
                />
              </div>
            </CardContent>
          </Card>

          {/* Mother Information */}
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-[#fbac1b]" />
                Mother Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="mother_name">Mother Name</Label>
                <Input
                  id="mother_name"
                  value={formData.mother_name || ''}
                  onChange={(e) => handleInputChange('mother_name', e.target.value)}
                  placeholder="Enter mother's name"
                />
              </div>

              <div>
                <Label htmlFor="mother_occupation">Mother Occupation</Label>
                <Input
                  id="mother_occupation"
                  value={formData.mother_occupation || ''}
                  onChange={(e) => handleInputChange('mother_occupation', e.target.value)}
                  placeholder="Enter mother's occupation"
                />
              </div>

              <div>
                <Label htmlFor="mother_contact">Mother Contact</Label>
                <Input
                  id="mother_contact"
                  value={formData.mother_contact || ''}
                  onChange={(e) => handleInputChange('mother_contact', e.target.value)}
                  placeholder="Enter mother's contact number"
                />
              </div>

              <div>
                <Label htmlFor="mother_aadhar_number">Mother Aadhaar Number</Label>
                <Input
                  id="mother_aadhar_number"
                  value={formData.mother_aadhar_number || ''}
                  onChange={(e) => handleInputChange('mother_aadhar_number', e.target.value)}
                  placeholder="Enter mother's Aadhaar number"
                />
              </div>
            </CardContent>
          </Card>

          {/* Medical Information */}
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-[#fbac1b]" />
                Medical & Emergency Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="disability_type">Disability Type</Label>
                <Input
                  id="disability_type"
                  value={formData.disability_type || ''}
                  onChange={(e) => handleInputChange('disability_type', e.target.value)}
                  placeholder="Enter disability type (if any)"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="medical_conditions">Medical Conditions</Label>
                  <Textarea
                    id="medical_conditions"
                    value={formData.medical_conditions || ''}
                    onChange={(e) => handleInputChange('medical_conditions', e.target.value)}
                    placeholder="Enter medical conditions (if any)"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="allergies">Allergies</Label>
                  <Textarea
                    id="allergies"
                    value={formData.allergies || ''}
                    onChange={(e) => handleInputChange('allergies', e.target.value)}
                    placeholder="Enter allergies (if any)"
                    rows={3}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="current_medications">Current Medications</Label>
                <Textarea
                  id="current_medications"
                  value={formData.current_medications || ''}
                  onChange={(e) => handleInputChange('current_medications', e.target.value)}
                  placeholder="Enter current medications (if any)"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="emergency_contact">Emergency Contact</Label>
                <Input
                  id="emergency_contact"
                  value={formData.emergency_contact || ''}
                  onChange={(e) => handleInputChange('emergency_contact', e.target.value)}
                  placeholder="Enter emergency contact number"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
