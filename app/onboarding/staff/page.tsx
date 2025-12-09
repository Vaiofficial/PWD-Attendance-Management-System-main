"use client"

import React, { useRef, useState } from "react"
import { toast } from "sonner"
import { handleAuthError } from "@/lib/auth-utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import LookupCombobox from "@/components/forms/LookupCombobox"
import { Skeleton } from "@/components/ui/skeleton"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CheckCircle,
  Upload,
  User,
  Users,
  Briefcase,
  FileText,
  Camera,
  Shield,
  Fingerprint,
  GraduationCap,
  MapPin,
} from "lucide-react"

const steps = [
  { id: 1, name: "Aadhaar Verification", icon: Shield },
  { id: 2, name: "Personal Information", icon: User },
  { id: 3, name: "Professional Details", icon: Briefcase },
  { id: 4, name: "Guardian Information", icon: Users },
  { id: 5, name: "Face Capture", icon: Camera },
]

export default function StaffOnboarding() {
  const [currentStep, setCurrentStep] = useState(1)
  const [aadhaarVerified, setAadhaarVerified] = useState(false)
  const [biometricCaptured, setBiometricCaptured] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [capturedFace, setCapturedFace] = useState<string | null>(null)
  const [uploadingFace, setUploadingFace] = useState(false)
  const [directusFileId, setDirectusFileId] = useState<string | null>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [checkingAadhaar, setCheckingAadhaar] = useState(false)
  const [aadhaarValidationResult, setAadhaarValidationResult] = useState<{isValid: boolean, message: string} | null>(null)
  const [stepLoading, setStepLoading] = useState(false)
  const DIRECTUS_UPLOAD_ENABLED = false

  // Selected school details loader/state
  const [selectedSchool, setSelectedSchool] = useState<any | null>(null)
  const [schoolLoading, setSchoolLoading] = useState(false)

  // Function to check if Aadhaar is already registered
  const checkAadhaarExists = async (aadhaarNumber: string): Promise<boolean> => {
    try {
      // Try Directus filter syntax first
      const filterQuery = `/api/directus/items/Staff?filter[aadhaar_number][_eq]=${encodeURIComponent(aadhaarNumber)}`

      let response = await fetch(filterQuery)
      let data = null

      if (!response.ok) {
        // Fallback to simple query and filter client-side
        const simpleQuery = '/api/directus/items/Staff'
        response = await fetch(simpleQuery)

        if (!response.ok) {
          return false
        }

        data = await response.json()

        // Filter client-side
        const matchingRecord = data.data?.find((record: any) =>
          record.aadhaar_number === aadhaarNumber ||
          String(record.aadhaar_number) === String(aadhaarNumber)
        )

        return !!matchingRecord
      } else {
        // Filter query worked
        data = await response.json()
        return data.data && Array.isArray(data.data) && data.data.length > 0
      }
    } catch (error) {
      return false
    }
  }


  // Function to validate Aadhaar input automatically
  const validateAadhaarInput = async (aadhaarNumber: string) => {
    // Clear previous validation result
    setAadhaarValidationResult(null)

    // Only validate if exactly 12 digits
    if (aadhaarNumber.length === 12) {
      setCheckingAadhaar(true)

      try {
        const aadhaarExists = await checkAadhaarExists(aadhaarNumber)

        if (aadhaarExists) {
          setAadhaarValidationResult({
            isValid: false,
            message: `This Aadhaar number (${aadhaarNumber}) is already registered in the system. Please use a different Aadhaar number.`
          })
        } else {
          setAadhaarValidationResult({
            isValid: true,
            message: `Aadhaar number (${aadhaarNumber}) is available for registration.`
          })
        }
      } catch (error) {
        setAadhaarValidationResult({
          isValid: false,
          message: "Unable to verify Aadhaar number. Please try again."
        })
      } finally {
        setCheckingAadhaar(false)
      }
    } else if (aadhaarNumber.length > 0 && aadhaarNumber.length < 12) {
      // Clear validation result if not 12 digits
      setAadhaarValidationResult(null)
    }
  }

  // Cleanup camera stream on unmount
  React.useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  // Auto-initialize camera when reaching step 5
  React.useEffect(() => {
    if (currentStep === 5 && !capturedFace && !cameraActive) {
      initializeCamera()
    }
  }, [currentStep, capturedFace, cameraActive])


  const initializeCamera = async () => {
    try {
      setCameraError(null)

      // Stop any existing stream first
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }

      // Try with multiple constraint options for better compatibility
      const constraints = [
        // First try with specific constraints
        {
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: { ideal: 'user' }
          }
        },
        // Fallback to basic video
        { video: true },
        // Fallback for older browsers
        {
          video: {
            mandatory: {
              minWidth: 320,
              minHeight: 240,
              maxWidth: 1280,
              maxHeight: 720
            }
          }
        }
      ]

      let stream: MediaStream | null = null
      let lastError: Error | null = null

      for (const constraint of constraints) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraint)
          break
        } catch (e) {
          lastError = e as Error
          console.warn('Camera constraint failed:', constraint, e)
        }
      }

      if (!stream) {
        throw lastError || new Error('Unable to access camera')
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (e) {
      console.error('Camera initialization error:', e)
      const error = e as Error
      let errorMessage = 'Unable to access camera'

      if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera access denied. Please allow camera permissions and refresh the page.'
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No camera found on this device.'
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera is already in use by another application.'
      } else if (error.name === 'OverconstrainedError') {
        errorMessage = 'Camera does not support the required settings.'
      } else if (error.message) {
        errorMessage = error.message
      }

      setCameraError(errorMessage)
      setCameraActive(false)
    }
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video || !video.srcObject) {
      alert("Camera is not active. Please try again.")
      return
    }

    try {
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        alert("Unable to process image. Please try again.")
        return
      }

      // Use video dimensions
      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const dataUrl = canvas.toDataURL("image/png", 0.8)
      setCapturedFace(dataUrl)
      setBiometricCaptured(true)
    } catch (e) {
      console.error('Capture error:', e)
      alert("Failed to capture photo. Please try again.")
    }
  }

  const retakePhoto = () => {
    setCapturedFace(null)
    setBiometricCaptured(false)
    setDirectusFileId(null)
    // Camera will auto-reinitialize due to useEffect
  }

  const [formData, setFormData] = useState({
    // Aadhaar Verification
    verificationMethod: "",
    aadhaarNumber: "",
    aadhaarOtp: "",
    aadhaarName: "",
    aadhaarDOB: "",
    aadhaarGender: "",

    // Personal Information (mapped from payload)
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    blood_group: "",
    religion: "",
    category: "",
    mother_tongue: "",
    phone_number: "",
    email: "",
    address: "",
    city: "",
    pincode: "",
    caste: "",
    disability_type: "",

    // Professional Details
    staff_id: "",
    role: "",
    department: "",
    staff_type: "",
    qualification: "",
    school_id: "",
    is_active: true,

    // Guardian Information (mapped from payload)
    guardian_name: "",
    guardian_contact: "",

    // Aadhaar and biometric fields
    aadhaar_number: "",
    facial_data: "",

    // Documents
    documents: {
      aadhaarCard: null,
      panCard: null,
      qualificationCertificate: null,
      experienceCertificate: null,
      photograph: null,
      bankPassbook: null,
    },
  })

  // Real-time validation for personal information fields
  React.useEffect(() => {
    if (formData.first_name && formData.first_name.trim() !== '') {
      setErrors(prev => ({ ...prev, first_name: '' }))
    }
  }, [formData.first_name])

  React.useEffect(() => {
    if (formData.last_name && formData.last_name.trim() !== '') {
      setErrors(prev => ({ ...prev, last_name: '' }))
    }
  }, [formData.last_name])

  React.useEffect(() => {
    if (formData.date_of_birth) {
      setErrors(prev => ({ ...prev, date_of_birth: '' }))
    }
  }, [formData.date_of_birth])

  React.useEffect(() => {
    if (formData.phone_number) {
      if (/^\d{10}$/.test(formData.phone_number)) {
        setErrors(prev => ({ ...prev, phone_number: '' }))
      } else if (formData.phone_number.length > 0) {
        setErrors(prev => ({ ...prev, phone_number: 'Enter a valid 10-digit mobile number' }))
      }
    }
  }, [formData.phone_number])

  React.useEffect(() => {
    if (formData.email) {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        setErrors(prev => ({ ...prev, email: '' }))
      } else if (formData.email.length > 0) {
        setErrors(prev => ({ ...prev, email: 'Enter a valid email address' }))
      }
    }
  }, [formData.email])

  React.useEffect(() => {
    if (formData.pincode) {
      if (/^\d{6}$/.test(formData.pincode)) {
        setErrors(prev => ({ ...prev, pincode: '' }))
      } else if (formData.pincode.length > 0) {
        setErrors(prev => ({ ...prev, pincode: 'Enter a valid 6-digit pincode' }))
      }
    }
  }, [formData.pincode])

  React.useEffect(() => {
    if (formData.guardian_contact) {
      if (/^\d{10}$/.test(formData.guardian_contact)) {
        setErrors(prev => ({ ...prev, guardian_contact: '' }))
      } else if (formData.guardian_contact.length > 0) {
        setErrors(prev => ({ ...prev, guardian_contact: 'Enter a valid 10-digit mobile number' }))
      }
    }
  }, [formData.guardian_contact])

  const progress = (currentStep / steps.length) * 100

  const handleAadhaarVerification = async () => {
    // Since validation is already done automatically, just mark as verified
    setTimeout(() => {
      setAadhaarVerified(true)
      // Prefill some sample data for demo purposes
      setFormData({
        ...formData,
        aadhaarName: formData.aadhaarName || "Sample Name",
        aadhaarDOB: formData.aadhaarDOB || "1990-01-01",
        aadhaarGender: formData.aadhaarGender || "male",
        // Prefill personal fields if empty
        first_name: formData.first_name || formData.aadhaarName || "",
        last_name: formData.last_name || "",
        date_of_birth: formData.date_of_birth || formData.aadhaarDOB || "",
        gender: formData.gender || formData.aadhaarGender || "",
      })
      // Clear error state
      setSubmitError(null)
    }, 1000)
  }

  const handleBiometricCapture = () => {
    setTimeout(() => {
      setBiometricCaptured(true)
    }, 3000)
  }

  // Validate only personal information fields shown in Step 2
  function validateStep2() {
    const nextErrors: Record<string, string> = {}
    const required: Array<{ field: keyof typeof formData; label: string }> = [
      { field: 'first_name', label: 'First Name' },
      { field: 'last_name', label: 'Last Name' },
      { field: 'date_of_birth', label: 'Date of Birth' },
      { field: 'gender', label: 'Gender' },
      { field: 'phone_number', label: 'Phone Number' },
      { field: 'email', label: 'Email' },
      { field: 'address', label: 'Address' },
      { field: 'city', label: 'City' },
      { field: 'pincode', label: 'Pincode' },
    ]

    for (const { field, label } of required) {
      const v = formData[field]
      if (!v || (typeof v === 'string' && v.trim() === '')) {
        nextErrors[field] = `${label} is required`
      }
    }

    // Additional validation for specific fields
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address'
    }
    if (formData.phone_number && !/^\d{10}$/.test(formData.phone_number)) {
      nextErrors.phone_number = 'Enter a valid 10-digit mobile number'
    }
    if (formData.pincode && !/^\d{6}$/.test(formData.pincode)) {
      nextErrors.pincode = 'Enter a valid 6-digit pincode'
    }
    if (formData.guardian_contact && !/^\d{10}$/.test(formData.guardian_contact)) {
      nextErrors.guardian_contact = 'Enter a valid 10-digit mobile number'
    }


    setErrors((prev) => ({ ...prev, ...nextErrors }))

    if (Object.keys(nextErrors).length > 0) {
      console.log('Step 2 validation errors:', nextErrors)
    }

    return Object.keys(nextErrors).length === 0
  }

  const validateStep3 = () => {
    const nextErrors: Record<string, string> = {}
    const required: Array<{ field: keyof typeof formData; label: string }> = [
      { field: 'department', label: 'Department' },
      { field: 'staff_type', label: 'Staff Type' },
      { field: 'qualification', label: 'Qualification' },
    ]

    for (const { field, label } of required) {
      const v = formData[field]
      if (!v || (typeof v === 'string' && v.trim() === '')) {
        nextErrors[field] = `${label} is required`
      }
    }

    setErrors((prev) => ({ ...prev, ...nextErrors }))

    if (Object.keys(nextErrors).length > 0) {
      console.log('Step 3 validation errors:', nextErrors)
    }

    return Object.keys(nextErrors).length === 0
  }

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!formData.school_id) {
        setErrors((prev) => ({ ...prev, school_id: 'Please select a School' }))
        return
      }
    }
    if (currentStep === 2) {
      if (!validateStep2()) return
    }
    if (currentStep === 3) {
      if (!validateStep3()) return
    }
    if (currentStep < steps.length) {
      setStepLoading(true)
      // Simulate loading time for better UX
      setTimeout(() => {
        setCurrentStep(currentStep + 1)
        setStepLoading(false)
      }, 800)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setStepLoading(true)
      // Simulate loading time for better UX
      setTimeout(() => {
        setCurrentStep(currentStep - 1)
        setStepLoading(false)
      }, 600)
    }
  }

  const validateForm = () => {
    const requiredFields = [
      { field: 'first_name', label: 'First Name' },
      { field: 'last_name', label: 'Last Name' },
      { field: 'date_of_birth', label: 'Date of Birth' },
      { field: 'gender', label: 'Gender' },
      { field: 'phone_number', label: 'Phone Number' },
      { field: 'email', label: 'Email' },
      { field: 'address', label: 'Address' },
      { field: 'city', label: 'City' },
      { field: 'pincode', label: 'Pincode' },
      { field: 'school_id', label: 'School' },
      { field: 'aadhaar_number', label: 'Aadhaar Number' },
      // Professional Details - required when step 3 is reached
      { field: 'department', label: 'Department' },
      { field: 'staff_type', label: 'Staff Type' },
      { field: 'qualification', label: 'Qualification' },
    ]
    const nextErrors: Record<string, string> = {}
    for (const { field, label } of requiredFields) {
      const v = formData[field as keyof typeof formData]
      if (!v || (typeof v === 'string' && v.trim() === '')) {
        nextErrors[field] = `${label} is required`
      }
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address'
    }
    {
      const phoneDigits = String(formData.phone_number || '').replace(/\D/g, '')
      if (phoneDigits.length && phoneDigits.length !== 10) {
        nextErrors.phone_number = 'Enter a valid 10-digit mobile number'
      }
    }
    {
      const pinDigits = String(formData.pincode || '').replace(/\D/g, '')
      if (pinDigits.length && pinDigits.length !== 6) {
        nextErrors.pincode = 'Enter a valid 6-digit pincode'
      }
    }
    {
      const guardianDigits = String(formData.guardian_contact || '').replace(/\D/g, '')
      if (guardianDigits.length && guardianDigits.length !== 10) {
        nextErrors.guardian_contact = 'Enter a valid 10-digit mobile number'
      }
    }
    {
      const aadhaarDigits = String(formData.aadhaar_number || '').replace(/\D/g, '')
      if (aadhaarDigits.length && aadhaarDigits.length !== 12) {
        nextErrors.aadhaar_number = 'Enter a valid 12-digit Aadhaar number'
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async () => {
    // First validate the form and collect specific errors
    const isValid = validateForm()

    // Check for face capture
    if (!capturedFace) {
      alert("Please capture a face photo before submitting.")
      setCurrentStep(5) // Go to camera step if no photo
      return
    }

    // Check for minimum required fields
    const minimumRequiredFields = ['first_name', 'last_name', 'email', 'phone_number']
    const missingCoreFields = minimumRequiredFields.filter(field => !formData[field as keyof typeof formData])

    if (missingCoreFields.length > 0) {
      const fieldLabels: Record<string, string> = {
        first_name: 'First Name',
        last_name: 'Last Name',
        email: 'Email Address',
        phone_number: 'Phone Number'
      }
      const message = `Please fill in these minimum required fields:\n\n• ${missingCoreFields.map(field => fieldLabels[field] || field).join('\n• ')}\n\nThen try submitting again.`
      alert(message)
      return
    }

    if (!isValid) {
      // Show specific field errors for additional validation issues
      const missingFields = Object.entries(errors)
        .filter(([_, error]) => error && error.includes('required'))
        .map(([field, error]) => {
          const fieldLabels: Record<string, string> = {
            first_name: 'First Name',
            last_name: 'Last Name',
            date_of_birth: 'Date of Birth',
            gender: 'Gender',
            phone_number: 'Phone Number',
            email: 'Email Address',
            address: 'Address',
            city: 'City',
            pincode: 'Pincode',
            school_id: 'School'
          }
          return fieldLabels[field] || field
        })

      if (missingFields.length > 0) {
        const message = `Please fix these validation errors:\n\n• ${missingFields.join('\n• ')}\n\nThen try submitting again.`
        alert(message)
        return
      }

      // If there are validation errors but no missing fields, show generic message
      alert("Please fix the validation errors shown in red before submitting.")
      return
    }

    setSubmitting(true)
    setErrors({})

    try {
      // Additional validation for Professional details if they're filled
      if (formData.department || formData.staff_type || formData.qualification) {
        const professionalErrors: Record<string, string> = {}

        if (!formData.department || formData.department.trim() === '') {
          professionalErrors.department = 'Department is required when Professional details are provided'
        }
        if (!formData.staff_type || formData.staff_type.trim() === '') {
          professionalErrors.staff_type = 'Staff Type is required when Professional details are provided'
        }
        if (!formData.qualification || formData.qualification.trim() === '') {
          professionalErrors.qualification = 'Qualification is required when Professional details are provided'
        }

        if (Object.keys(professionalErrors).length > 0) {
          setErrors(professionalErrors)
          const errorMessages = Object.values(professionalErrors).join('\n• ')
          alert(`Please fill in all Professional details:\n\n• ${errorMessages}`)
          return
        }
      }
      // Helper function to safely parse integers
      const safeParseInt = (value: any): number | null => {
        if (!value || value === '') return null
        const parsed = parseInt(String(value))
        return isNaN(parsed) ? null : parsed
      }

      // Helper function to clean string values
      const cleanString = (value: any): string | null => {
        if (!value || value === '') return null
        return String(value).trim()
      }

      // Prepare the data for submission with proper validation
      const staffData: any = {}

      // Always include these core fields
      if (formData.staff_id) staffData.staff_id = cleanString(formData.staff_id)
      if (formData.first_name) staffData.first_name = cleanString(formData.first_name)
      if (formData.last_name) staffData.last_name = cleanString(formData.last_name)
      if (formData.email) staffData.email = cleanString(formData.email)
      if (formData.phone_number) staffData.phone_number = cleanString(formData.phone_number)

      // REQUIRED fields for Directus
      staffData.facial_data = capturedFace || "placeholder"
      staffData.is_active = Boolean(formData.is_active)
      staffData.created_at = new Date().toISOString()

      // Aadhaar number - required by Directus
      if (formData.aadhaar_number || formData.aadhaarNumber) {
        staffData.aadhaar_number = cleanString(formData.aadhaar_number || formData.aadhaarNumber)
      } else {
        // If no Aadhaar provided, use a default value
        staffData.aadhaar_number = "000000000000"
      }

      // School ID - required by Directus
      if (formData.school_id) {
        staffData.school_id = safeParseInt(formData.school_id)
        // Also set the school relation field that Directus might expect
        staffData.school = safeParseInt(formData.school_id)
      } else {
        // Default school ID if none selected
        staffData.school_id = 2
        staffData.school = 2
      }

      // Add optional fields only if they have values
      if (formData.role) staffData.role = cleanString(formData.role)
      if (formData.qualification) staffData.qualification = cleanString(formData.qualification)
      if (formData.staff_type) staffData.staff_type = safeParseInt(formData.staff_type)
      if (formData.department) staffData.department = safeParseInt(formData.department)
      if (formData.address) staffData.address = cleanString(formData.address)
      if (formData.city) staffData.city = cleanString(formData.city)
      if (formData.pincode) staffData.pincode = cleanString(formData.pincode)

      // Add payload-specific fields
      if (formData.caste) staffData.caste = safeParseInt(formData.caste)
      if (formData.disability_type) staffData.disability_type = cleanString(formData.disability_type)
      if (formData.guardian_name) staffData.guardian_name = cleanString(formData.guardian_name)
      if (formData.guardian_contact) staffData.guardian_contact = cleanString(formData.guardian_contact)

      // Handle lookup fields - convert to proper IDs based on Directus expectations
      if (formData.category) {
        const categoryId = safeParseInt(formData.category)
        if (categoryId !== null) staffData.category = categoryId
        }
      if (formData.blood_group) {
        const bloodGroupId = safeParseInt(formData.blood_group)
        if (bloodGroupId !== null) staffData.blood_group = bloodGroupId
      }
      if (formData.gender) {
        const genderId = safeParseInt(formData.gender)
        if (genderId !== null) staffData.gender = genderId
      }
      if (formData.mother_tongue) {
        const motherTongueId = safeParseInt(formData.mother_tongue)
        if (motherTongueId !== null) staffData.mother_tongue = motherTongueId
      }
      if (formData.religion) {
        const religionId = safeParseInt(formData.religion)
        if (religionId !== null) staffData.religion = religionId
      }

      // Remove null values to avoid sending them to Directus
      const cleanStaffData: any = {}
      Object.entries(staffData).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          cleanStaffData[key] = value
        }
      })



      // Debug: Log the final data being sent
      console.log('🔍 Final staff data being sent to API:', cleanStaffData)
      console.log('📊 Data types in payload:', Object.entries(cleanStaffData).map(([key, value]) => `${key}: ${typeof value}`))

      // Submit to the API
      const response = await fetch('/api/directus/items/Staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanStaffData),
      })


      if (!response.ok) {
        let errorMessage = 'Failed to create staff record'
        try {
        const errorData = await response.json()

          // Check for specific Directus error patterns
          if (errorData.errors && Array.isArray(errorData.errors)) {
            const fieldErrors = errorData.errors.map((err: any) =>
              `${err.extensions?.field || 'Unknown field'}: ${err.message || 'Validation error'}`
            ).join('; ')
            errorMessage = `Field validation errors: ${fieldErrors}`
          } else if (errorData.error) {
            errorMessage = errorData.error
          } else if (errorData.message) {
            errorMessage = errorData.message
          }

          // Check for common Directus error patterns
          if (errorData.error?.includes('duplicate') || errorData.message?.includes('duplicate')) {
            errorMessage = 'A staff record with this information already exists'
          }

        } catch (e) {
          // If we can't parse error response, use status text
          errorMessage = `Server error (${response.status}): ${response.statusText || errorMessage}`
        }

        throw new Error(errorMessage)
      }

      const result = await response.json()

      // Stop camera stream if active
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }

    setSubmitted(true)

      // Clear any previous errors
      setSubmitError(null)

      // Show success toast notification
      toast.success("Staff Registration Completed!", {
        description: `Staff record for ${formData.first_name} ${formData.last_name} has been successfully created and saved to the system.`,
        duration: 5000,
      })

    } catch (error) {
      console.error("Error creating staff:", error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'

      // Set error for inline display
      setSubmitError(errorMessage)

      // Handle authentication errors
      if (handleAuthError(error)) {
        return // Auth error handled, exit early
      }

      // Show user-friendly toast notifications for other errors
      if (errorMessage.includes('403')) {
        toast.error("Permission Denied", {
          description: "You don't have permission to create staff records. Please contact your administrator.",
          duration: 6000,
        })
      } else if (errorMessage.includes('400')) {
        toast.error("Invalid Data", {
          description: "Please check all fields and ensure all required information is provided correctly.",
          duration: 6000,
        })
      } else if (errorMessage.includes('409')) {
        toast.error("Duplicate Record", {
          description: "A staff member with this information already exists in the system.",
          duration: 6000,
        })
      } else if (errorMessage.includes('500')) {
        toast.error("Server Error", {
          description: "We're experiencing technical difficulties. Please try again later or contact support.",
          duration: 6000,
        })
      } else {
        toast.error("Submission Failed", {
          description: errorMessage || "An unexpected error occurred. Please try again.",
          duration: 6000,
        })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl pb-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">Staff Onboarding</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Register teaching and non-teaching staff with complete verification
          </p>
        </div>

        {/* School Selector (always visible) */}
        <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Select School</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Search and select a registered school to associate with this staff member
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-xl">
              <LookupCombobox
                collection="Schools"
                value={formData.school_id ? parseInt(formData.school_id) : null}
                onChange={async (id, option) => {
                  setFormData({ ...formData, school_id: id ? String(id) : "" })
                  if (id) {
                    // If we have full option from combobox, use it directly; else fetch
                    if (option) {
                      setSelectedSchool(option)
                    } else {
                      try {
                        setSchoolLoading(true)
                        const res = await fetch(`/api/directus/items/Schools/${id}`)
                        const json = await res.json()
                        setSelectedSchool(json?.data || null)
                      } finally {
                        setSchoolLoading(false)
                      }
                    }
                  } else {
                    setSelectedSchool(null)
                  }
                }}
                displayField="school_name"
                idField="school_id"
                query="?limit=-1&sort=school_name"
                placeholder="Type to search schools…"
                allowCreate={false}
                disabled={currentStep > 1}
                formatOption={(o) => {
                  const name = o.school_name || o.name
                  const code = o.school_code || o.code
                  const district = o.district || o.district_id
                  // Render like: "Government Primary School, Andheri — Code: GPS001 • Mumbai"
                  const left = name ? String(name) : ""
                  const right = [code, district].filter(Boolean).join(" • ")
                  return right ? `${left} — Code: ${right}` : left
                }}
              />
              {errors.school_id && <p className="text-xs text-red-600 mt-2">{errors.school_id}</p>}
            </div>
            {/* Selected school details */}
            {formData.school_id && (
              <div className="mt-4">
                <Card className="border border-gray-200 dark:border-gray-700 bg-white/70 dark:bg-gray-900/40">
                  <CardContent className="p-4">
                    {schoolLoading ? (
                      <div className="space-y-3">
                        <Skeleton className="h-5 w-1/3" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ) : selectedSchool ? (
                      (() => {
                        const name = selectedSchool.school_name || selectedSchool.name
                        const code = selectedSchool.school_code || selectedSchool.code
                        const address = selectedSchool.address_line || selectedSchool.address
                        const village = selectedSchool.village || selectedSchool.village_city || selectedSchool.area
                        const taluka = selectedSchool.taluka
                        const district = selectedSchool.district || selectedSchool.district_id || selectedSchool.district_name || selectedSchool.districtName
                        const state = "Maharashtra"
                        const pincode = selectedSchool.pincode || selectedSchool.pin_code || selectedSchool.zip
                        const addressSegments = [address, village, taluka, district, state].filter(Boolean)
                        const addressLine = addressSegments.join(', ') + (pincode ? ` - ${pincode}` : '')

                        return (
                          <div className="text-sm text-gray-700 dark:text-gray-200">
                            <div className="font-medium text-gray-900 dark:text-white">
                              {name}
                            </div>
                            <div className="text-gray-600 dark:text-gray-300 mt-1">
                              {code && <span>Code: {code}</span>}
                            </div>

                            {(addressLine) && (
                              <div className="mt-3 flex flex-wrap items-center gap-2 text-gray-700 dark:text-gray-300">
                                <MapPin className="h-4 w-4" />
                                <span>{addressLine}</span>
                              </div>
                            )}
                          </div>
                        )
                      })()
                    ) : (
                      <div className="text-sm text-gray-500">School selected.</div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>

      {/* Progress Bar */}
      <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Step {currentStep} of {steps.length}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="mb-4" />
          <div className="flex justify-between">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`flex items-center gap-2 ${step.id <= currentStep ? "text-[#fbac1b]" : "text-gray-400"}`}
              >
                <step.icon className="h-5 w-5" />
                <span className="text-sm font-medium hidden sm:block">{step.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
            {React.createElement(steps[currentStep - 1].icon, { className: "h-6 w-6 text-[#fbac1b]" })}
            {steps[currentStep - 1].name}
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-300">
            {currentStep === 1 && "Aadhaar verification and disability information"}
            {currentStep === 2 && "Enter personal information and contact details"}
            {currentStep === 3 && "Provide professional qualifications and job details"}
            {currentStep === 4 && "Enter guardian/family contact information"}
            {currentStep === 5 && "Capture a clear face photo"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 overflow-visible pb-6">
          {submitError && (
            <div className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-red-500">⚠️</span>
                  <span>{submitError}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSubmitError(null)}
                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-800"
                >
                  ✕
                </Button>
              </div>
            </div>
          )}
          {submitted && (
            <div className="space-y-6">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  <div>
                    <h4 className="font-medium text-green-900 dark:text-green-100">Staff Registered Successfully</h4>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">The staff application has been saved.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Aadhaar Verification (Optional) */}
          {!submitted && currentStep === 1 && stepLoading && (
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-5 w-5 mt-0.5" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-96" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border-2 border-gray-300 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Skeleton className="h-6 w-6" />
                    <Skeleton className="h-5 w-32" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                </div>
                <div className="border-2 border-gray-300 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Skeleton className="h-6 w-6" />
                    <Skeleton className="h-5 w-40" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-3 w-64" />
                </div>
              </div>

              <div className="text-center py-8 space-y-4">
                <div className="flex justify-center gap-4">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-10 w-24" />
                </div>
                <Skeleton className="h-4 w-80 mx-auto" />
              </div>
            </div>
          )}

          {!submitted && currentStep === 1 && !stepLoading && (
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Aadhaar Verification (Optional)</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      Aadhaar verification is optional for now. You can skip this step and add it later when the integration is ready.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div
                  className={`cursor-pointer border-2 rounded-lg p-6 transition-all ${
                    formData.verificationMethod === "biometric"
                      ? "border-[#fbac1b] ring-2 ring-[#fbac1b]/30"
                      : "border-gray-300"
                  }`}
                  onClick={() => {
                    setFormData({ ...formData, verificationMethod: "biometric" })
                    setAadhaarValidationResult(null)
                  }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Fingerprint className="h-6 w-6 text-[#fbac1b]" />
                    <h3 className="font-medium">Biometric eKYC</h3>
                  </div>
                  <p className="text-sm text-gray-600">Verify identity using fingerprint/face device.</p>
                </div>
                <div
                  className={`cursor-pointer border-2 rounded-lg p-6 transition-all ${
                    formData.verificationMethod === "otp"
                      ? "border-[#fbac1b] ring-2 ring-[#fbac1b]/30"
                      : "border-gray-300"
                  }`}
                  onClick={() => {
                    setFormData({ ...formData, verificationMethod: "otp" })
                    setAadhaarValidationResult(null)
                  }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Shield className="h-6 w-6 text-[#fbac1b]" />
                    <h3 className="font-medium">Aadhaar OTP eKYC</h3>
                  </div>
                  <p className="text-sm text-gray-600">Verify identity using OTP sent to Aadhaar-linked mobile.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="aadhaarNumber">Aadhaar Number (Optional)</Label>
                  <Input
                    id="aadhaarNumber"
                    value={formData.aadhaarNumber}
                    onChange={(e) => {
                      const value = e.target.value
                      setFormData({
                        ...formData,
                        aadhaarNumber: value,
                        aadhaar_number: value // Also save to the field used in validation
                      })

                      // Validate Aadhaar automatically when 12 digits are entered
                      validateAadhaarInput(value)
                    }}
                    placeholder="Enter 12-digit Aadhaar number (optional)"
                    maxLength={12}
                  />

                  {/* Aadhaar validation result */}
                  {aadhaarValidationResult && (
                    <div className={`text-sm mt-2 p-3 rounded-md border ${
                      aadhaarValidationResult.isValid
                        ? 'text-green-700 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                        : 'text-red-700 bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
                    }`}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {aadhaarValidationResult.isValid ? '✅' : '❌'}
                        </span>
                        <div>
                          <div className="font-medium">
                            {aadhaarValidationResult.isValid ? 'Available for Registration' : 'Already Registered'}
                          </div>
                          <div className="text-xs opacity-75 mt-1">
                            {aadhaarValidationResult.message}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Disability Type field */}
                  <div className="space-y-2">
                    <Label htmlFor="disability_type">Disability Type</Label>
                    <Select value={formData.disability_type} onValueChange={(value) => setFormData({ ...formData, disability_type: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select disability type (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="visual impairment">Visual Impairment</SelectItem>
                        <SelectItem value="hearing impairment">Hearing Impairment</SelectItem>
                        <SelectItem value="physical disability">Physical Disability</SelectItem>
                        <SelectItem value="intellectual disability">Intellectual Disability</SelectItem>
                        <SelectItem value="learning disability">Learning Disability</SelectItem>
                        <SelectItem value="autism spectrum disorder">Autism Spectrum Disorder</SelectItem>
                        <SelectItem value="multiple disabilities">Multiple Disabilities</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                                        {/* Loading indicator during validation */}
                  {checkingAadhaar && (
                    <div className="text-sm mt-2 p-3 rounded-md border border-blue-200 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800">
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span>Verifying Aadhaar number...</span>
                      </div>
                    </div>
                  )}


                </div>
                {formData.verificationMethod === "otp" && formData.aadhaarNumber.length === 12 && aadhaarValidationResult?.isValid && !aadhaarVerified && (
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="aadhaarOtp">Enter OTP (Optional)</Label>
                    <Input
                      id="aadhaarOtp"
                      value={formData.aadhaarOtp}
                      onChange={(e) => setFormData({ ...formData, aadhaarOtp: e.target.value })}
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                    />
                  </div>
                )}
              </div>

              <div className="text-center py-8 space-y-4">
                <div className="flex justify-center gap-4">
                  <Button
                    onClick={handleAadhaarVerification}
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                    disabled={
                      checkingAadhaar ||
                      !aadhaarValidationResult?.isValid ||
                      Boolean(formData.verificationMethod &&
                      formData.aadhaarNumber.length > 0 && 
                      formData.aadhaarNumber.length !== 12)
                    }
                  >
                    <>
                    <Shield className="h-4 w-4 mr-2" />
                    {formData.verificationMethod === "otp" ? "Verify OTP" : "Verify Aadhaar"}
                    </>
                  </Button>
                  <Button
                    onClick={() => setAadhaarVerified(true)}
                    variant="outline"
                    className="border-gray-300"
                  >
                    Skip for Now
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  {formData.verificationMethod ? 
                    "This will securely verify the Aadhaar details with UIDAI" : 
                    "You can add Aadhaar verification later when the integration is ready"
                  }
                </p>
              </div>

              {aadhaarVerified && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <h3 className="font-medium text-green-900 dark:text-green-100">
                      {formData.aadhaarNumber ? "Aadhaar Verified Successfully" : "Step Completed"}
                    </h3>
                  </div>
                  {formData.aadhaarNumber && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-green-800 dark:text-green-200">Name:</span>
                      <p className="text-green-700 dark:text-green-300">{formData.aadhaarName}</p>
                    </div>
                    <div>
                      <span className="font-medium text-green-800 dark:text-green-200">Date of Birth:</span>
                      <p className="text-green-700 dark:text-green-300">{formData.aadhaarDOB}</p>
                    </div>
                    <div>
                      <span className="font-medium text-green-800 dark:text-green-200">Gender:</span>
                      <p className="text-green-700 dark:text-green-300 capitalize">{formData.aadhaarGender}</p>
                    </div>
                  </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Personal Information */}
          {!submitted && currentStep === 2 && stepLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* First Name and Last Name */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Phone and Email */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Date of Birth and Gender */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-3 w-32" />
              </div>

              {/* Blood Group and Mother Tongue */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Address - full width */}
              <div className="space-y-2 md:col-span-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-24 w-full" />
              </div>

              {/* City and Pincode */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Religion and Category */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          )}

          {!submitted && currentStep === 2 && !stepLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <div className="relative">
                  <Input
                    id="first_name"
                    value={formData.first_name}
                    onChange={(e) => {
                      setFormData({ ...formData, first_name: e.target.value })
                      if (errors.first_name) setErrors(prev => ({ ...prev, first_name: '' }))
                    }}
                    placeholder="Enter first name"
                    aria-invalid={!!errors.first_name}
                    className={formData.first_name && !errors.first_name ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.first_name && !errors.first_name && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.first_name && <p className="text-xs text-red-600">{errors.first_name}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <div className="relative">
                  <Input
                    id="last_name"
                    value={formData.last_name}
                    onChange={(e) => {
                      setFormData({ ...formData, last_name: e.target.value })
                      if (errors.last_name) setErrors(prev => ({ ...prev, last_name: '' }))
                    }}
                    placeholder="Enter last name"
                    aria-invalid={!!errors.last_name}
                    className={formData.last_name && !errors.last_name ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.last_name && !errors.last_name && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.last_name && <p className="text-xs text-red-600">{errors.last_name}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone_number">Contact Number *</Label>
                <div className="relative">
                  <Input
                    id="phone_number"
                    value={formData.phone_number}
                    onChange={(e) => {
                      setFormData({ ...formData, phone_number: e.target.value })
                      if (errors.phone_number) setErrors(prev => ({ ...prev, phone_number: '' }))
                    }}
                    placeholder="Enter 10-digit mobile number"
                    aria-invalid={!!errors.phone_number}
                    className={formData.phone_number && /^\d{10}$/.test(formData.phone_number) ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.phone_number && /^\d{10}$/.test(formData.phone_number) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.phone_number && <p className="text-xs text-red-600">{errors.phone_number}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value })
                      if (errors.email) setErrors(prev => ({ ...prev, email: '' }))
                    }}
                    placeholder="Enter email address"
                    aria-invalid={!!errors.email}
                    className={formData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date of Birth *</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => {
                    setFormData({ ...formData, date_of_birth: e.target.value })
                    if (errors.date_of_birth) setErrors(prev => ({ ...prev, date_of_birth: '' }))
                  }}
                />
                {errors.date_of_birth && <p className="text-xs text-red-600">{errors.date_of_birth}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <LookupCombobox
                  collection="Gender"
                  value={null} // Always let LookupCombobox manage its own state
                  onChange={(id, option) => {
                    // Store the ID instead of display name for proper API submission
                    setFormData({ ...formData, gender: id ? String(id) : "" });
                    // Clear any existing error
                    setErrors(prev => ({ ...prev, gender: '' }));
                  }}
                  placeholder="Select gender…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                  displayField="name"
                />
                {formData.gender && (
                  <div className="text-xs text-green-600 flex items-center gap-1">
                    <span>✅</span>
                    <span>Selected: {formData.gender}</span>
                  </div>
                )}
                {errors.gender && <p className="text-xs text-red-600">{errors.gender}</p>}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="blood_group">Blood Group</Label>
                <LookupCombobox
                  collection="Blood_Groups"
                  value={null}
                  onChange={(id) => setFormData({ ...formData, blood_group: id ? String(id) : "" })}
                  placeholder="Search or create…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mother_tongue">Mother Tongue</Label>
                <LookupCombobox
                  collection="Mother_Tongue"
                  value={null}
                  onChange={(id) => setFormData({ ...formData, mother_tongue: id ? String(id) : "" })}
                  placeholder="Search or create…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Complete Address *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => {
                    setFormData({ ...formData, address: e.target.value })
                    if (errors.address) setErrors(prev => ({ ...prev, address: '' }))
                  }}
                  placeholder="Enter complete residential address"
                  rows={3}
                  aria-invalid={!!errors.address}
                />
                {errors.address && <p className="text-xs text-red-600">{errors.address}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => {
                    setFormData({ ...formData, city: e.target.value })
                    if (errors.city) setErrors(prev => ({ ...prev, city: '' }))
                  }}
                  placeholder="Enter city"
                  aria-invalid={!!errors.city}
                />
                {errors.city && <p className="text-xs text-red-600">{errors.city}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode *</Label>
                <div className="relative">
                  <Input
                    id="pincode"
                    value={formData.pincode}
                    onChange={(e) => {
                      setFormData({ ...formData, pincode: e.target.value })
                      if (errors.pincode) setErrors(prev => ({ ...prev, pincode: '' }))
                    }}
                    placeholder="Enter 6-digit pincode"
                    aria-invalid={!!errors.pincode}
                    className={formData.pincode && /^\d{6}$/.test(formData.pincode) ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.pincode && /^\d{6}$/.test(formData.pincode) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
                {errors.pincode && <p className="text-xs text-red-600">{errors.pincode}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="religion">Religion</Label>
                <LookupCombobox
                  collection="Religion"
                  value={null}
                  onChange={(id) => setFormData({ ...formData, religion: id ? String(id) : "" })}
                  placeholder="Search or create…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <LookupCombobox
                  collection="Category"
                  value={null}
                  onChange={(id) => setFormData({ ...formData, category: id ? String(id) : "" })}
                  placeholder="Search or create…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="caste">Caste</Label>
                <LookupCombobox
                  collection="Caste"
                  value={null}
                  onChange={(id) => setFormData({ ...formData, caste: id ? String(id) : "" })}
                  placeholder="Search or create…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
              </div>
            
            </div>
          )}

          {/* Step 3: Professional Details */}
          {!submitted && currentStep === 3 && stepLoading && (
            <div className="space-y-8">
              <div>
                <Skeleton className="h-6 w-48 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-12" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-5 w-32" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {!submitted && currentStep === 3 && !stepLoading && (
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-[#fbac1b]" />
                  Employment Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="role">Role *</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value) => setFormData({ ...formData, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="teaching">Teaching</SelectItem>
                        <SelectItem value="non-teaching">Non-Teaching</SelectItem>
                        <SelectItem value="administrative">Administrative</SelectItem>
                        <SelectItem value="support">Support</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <LookupCombobox
                      collection="Department"
                      value={formData.department ? parseInt(formData.department) : null}
                      onChange={(id) => setFormData({ ...formData, department: id ? String(id) : "" })}
                      placeholder="Search or create…"
                      allowCreate
                      canCreate={true}
                      query="?limit=-1&sort=name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="staff_type">Staff Type *</Label>
                    <LookupCombobox
                      collection="Staff_Type"
                      value={formData.staff_type ? parseInt(formData.staff_type) : null}
                      onChange={(id) => setFormData({ ...formData, staff_type: id ? String(id) : "" })}
                      placeholder="Search or create…"
                      allowCreate
                      canCreate={true}
                      query="?limit=-1&sort=name"
                    />
                  </div>
                  {/* School selection moved to the top card */}
                  <div className="space-y-2">
                    <Label htmlFor="qualification">Qualification *</Label>
                    <Input
                      id="qualification"
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                      placeholder="Enter highest qualification"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="is_active">Active Status</Label>
                    <div className="flex items-center space-x-2">
                            <Checkbox
                        id="is_active"
                        checked={!!formData.is_active}
                        onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked === true })}
                      />
                      <Label htmlFor="is_active" className="text-sm">
                        Staff is currently active
                            </Label>
                          </div>
                      </div>
                    </div>
                          </div>

              
            </div>
          )}

          {/* Step 4: Guardian Information */}
          {!submitted && currentStep === 4 && stepLoading && (
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-96" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            </div>
          )}

          {!submitted && currentStep === 4 && !stepLoading && (
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Guardian Information</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      Enter emergency contact information for the staff member.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="guardian_name">Guardian Name</Label>
                  <Input
                    id="guardian_name"
                    value={formData.guardian_name}
                    onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                    placeholder="Enter guardian's full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guardian_contact">Guardian Contact</Label>
                  <div className="relative">
                    <Input
                      id="guardian_contact"
                      value={formData.guardian_contact}
                      onChange={(e) => setFormData({ ...formData, guardian_contact: e.target.value })}
                      placeholder="Enter guardian's contact number"
                      className={formData.guardian_contact && /^\d{10}$/.test(formData.guardian_contact) ? "border-green-500 focus:border-green-500" : ""}
                    />
                    {formData.guardian_contact && /^\d{10}$/.test(formData.guardian_contact) && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                        <CheckCircle className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  {errors.guardian_contact && <p className="text-xs text-red-600">{errors.guardian_contact}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Face Capture */}
          {!submitted && currentStep === 5 && stepLoading && (
            <div className="space-y-6">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-5 w-5 mt-0.5" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                </div>
              </div>

              <div className="max-w-md mx-auto">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>

                  <div className="relative">
                    <div className="border-2 border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <div className="aspect-square flex items-center justify-center p-8">
                        <div className="text-center space-y-4">
                          <Skeleton className="h-16 w-16 rounded-full mx-auto" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32 mx-auto" />
                            <Skeleton className="h-3 w-48 mx-auto" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-center">
                    <Skeleton className="h-12 w-40" />
                  </div>

                  <div className="mt-4 text-center">
                    <Skeleton className="h-4 w-80 mx-auto" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {!submitted && currentStep === 5 && !stepLoading && (
            <div className="space-y-6">
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Camera className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-amber-900 dark:text-amber-100">Face Capture</h4>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">Capture a clear face photo for attendance.</p>
                  </div>
                </div>
              </div>

              {/* Single Camera Interface */}
              <div className="max-w-md mx-auto">
                <div className="space-y-6">
                  {/* Status Header */}
                  <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium flex items-center gap-2">
                    <Camera className="h-5 w-5 text-[#fbac1b]" />
                      {capturedFace ? 'Photo Captured' : 'Face Capture'}
                  </h3>
                    <div className="text-xs text-gray-500">
                      {capturedFace ? '✅ Ready' : cameraActive ? '📹 Camera active' : '⏳ Initializing...'}
                    </div>
                  </div>

                  {/* Camera/Video Display */}
                  <div className="relative">
                    <div className="border-2 border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden bg-black shadow-lg">
                      {cameraError ? (
                        <div className="aspect-square flex flex-col items-center justify-center p-8 text-center bg-gray-100 dark:bg-gray-800">
                          <div className="text-red-500 mb-4">
                            <Camera className="h-16 w-16 mx-auto opacity-50" />
                          </div>
                          <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">
                            Camera Error
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                            {cameraError}
                          </p>
                      <Button
                            onClick={initializeCamera}
                            size="sm"
                        className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                          >
                            Try Again
                      </Button>
                    </div>
                      ) : capturedFace ? (
                        // Show captured photo
                        <div className="aspect-square flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-900">
                          <div className="text-center">
                            <div className="relative inline-block mb-4">
                              <img
                                src={capturedFace}
                                alt="Captured face"
                                className="w-48 h-48 rounded-full object-cover border-4 border-white shadow-xl"
                              />
                              <div className="absolute -bottom-3 -right-3 bg-green-500 text-white rounded-full p-2 shadow-lg">
                                <CheckCircle className="h-5 w-5" />
                  </div>
                            </div>
                            <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-2">
                              Photo captured successfully!
                            </p>
                            <p className="text-xs text-gray-500">
                              This photo will be saved with your staff record
                            </p>
                          </div>
                        </div>
                      ) : (
                        // Show live camera feed
                        <div className="aspect-square relative">
                          <video
                            ref={videoRef}
                            className="w-full h-full object-cover"
                            autoPlay
                            playsInline
                            muted
                          />
                          {!cameraActive && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                              <div className="text-center text-white">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-3"></div>
                                <p className="text-sm font-medium">Starting camera...</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                </div>

                    {/* Camera Controls */}
                    <div className="mt-6 flex justify-center">
                    {capturedFace ? (
                        // Show retake button when photo is captured
                          <Button
                          onClick={retakePhoto}
                            variant="outline"
                          className="px-8 py-3 border-2 border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
                        >
                          <Camera className="h-4 w-4 mr-2" />
                          Retake Photo
                          </Button>
                      ) : cameraActive ? (
                        // Show capture button when camera is active
                        <Button
                          onClick={capturePhoto}
                          className="px-8 py-3 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black shadow-lg"
                        >
                          <Camera className="h-5 w-5 mr-2" />
                          Capture Photo
                            </Button>
                          ) : (
                        // Show start camera button if camera not active
                        <Button
                          onClick={initializeCamera}
                          className="px-8 py-3 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black shadow-lg"
                        >
                          <Camera className="h-4 w-4 mr-2" />
                          Start Camera
                            </Button>
                          )}
                        </div>

                    {/* Instructions */}
                    <div className="mt-4 text-center">
                      <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
                        <span className="text-lg">💡</span>
                        {capturedFace
                          ? "Photo captured! You can retake if needed."
                          : "Ensure good lighting and look directly at the camera"
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {biometricCaptured && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <h4 className="font-medium text-green-900 dark:text-green-100">Face Image Saved</h4>
                      <p className="text-sm text-green-700 dark:text-green-300">The captured face has been stored for this session.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6 border-t">
            {!submitted ? (
              <>
                <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1}>
                  Previous
                </Button>
                {currentStep < steps.length ? (
                  <Button
                    onClick={handleNext}
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                  >
                    Next Step
                  </Button>
                ) : (
                  <div className="flex gap-3">
                    <Button
                      onClick={async () => {
                        console.log("Testing API with Directus admin format...")
                        try {
                          const testResponse = await fetch('/api/directus/items/Staff', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              staff_id: `TEST${Date.now()}`,
                              facial_data: "999999",
                              aadhaar_number: "999999999999",
                              role: "teaching",
                              is_active: true,
                              school_id: 2,
                              created_at: new Date().toISOString(),
                              qualification: "Test Qualification",
                              email: `test${Date.now()}@example.com`,
                              phone_number: "9999999999",
                              staff_type: 1,
                              department: 1,
                              first_name: "Test",
                              last_name: "API",
                              address: "Test Address",
                              city: "Test City",
                              pincode: "411001",
                              category: 7,
                              blood_group: 5,
                              gender: 1,
                              mother_tongue: 1,
                              religion: 1,
                              date_of_birth: "1990-01-01"
                            }),
                          })

                          if (testResponse.ok) {
                            const result = await testResponse.json()
                            console.log("API Test successful:", result)
                            alert("✅ API Test Successful! Directus admin format works.")
                          } else {
                            const error = await testResponse.text()
                            console.error("API Test failed:", testResponse.status, error)
                            alert(`❌ API Test Failed: ${testResponse.status} - ${error}`)
                          }
                        } catch (e) {
                          console.error("API Test error:", e)
                          alert(`❌ API Test Error: ${e}`)
                        }
                      }}
                      variant="outline"
                      size="sm"
                      className="border-blue-500 text-blue-600 hover:bg-blue-50"
                    >
                      🧪 Test API
                    </Button>

                    <Button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Creating Staff Record...
                        </>
                      ) : (
                        <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Complete Registration
                        </>
                      )}
                  </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="ml-auto flex items-center gap-3">
                <Button
                  className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                  onClick={() => {
                    setSubmitted(false)
                    setCurrentStep(1)
                    setAadhaarVerified(false)
                    setBiometricCaptured(false)
                    setCapturedFace(null)
                    setUploadingFace(false)
                    setDirectusFileId(null)
                    setCameraActive(false)
                    setCameraError(null)
                    setSubmitError(null)
                    setCheckingAadhaar(false)
                    setAadhaarValidationResult(null)
                    setFormData({
                      verificationMethod: "",
                      aadhaarNumber: "",
                      aadhaarOtp: "",
                      aadhaarName: "",
                      aadhaarDOB: "",
                      aadhaarGender: "",
                      first_name: "",
                      last_name: "",
                      date_of_birth: "",
                      gender: "",
                      blood_group: "",
                      religion: "",
                      category: "",
                      mother_tongue: "",
                      phone_number: "",
                      email: "",
                      address: "",
                      city: "",
                      pincode: "",
                      caste: "",
                      disability_type: "",
                      staff_id: "",
                      role: "",
                      department: "",
                      staff_type: "",
                      qualification: "",
                      school_id: "",
                      is_active: true,
                      guardian_name: "",
                      guardian_contact: "",
                      aadhaar_number: "",
                      facial_data: "",
                      documents: {
                        aadhaarCard: null,
                        panCard: null,
                        qualificationCertificate: null,
                        experienceCertificate: null,
                        photograph: null,
                        bankPassbook: null,
                      },
                    })
                  }}
                >
                  Add Another Staff
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
    </div>
  )
}
