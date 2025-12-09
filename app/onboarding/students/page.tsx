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
import { Checkbox } from "@/components/ui/checkbox"
import LookupCombobox from "@/components/forms/LookupCombobox"
import { Skeleton } from "@/components/ui/skeleton"
import { CheckCircle, Upload, User, Users, Heart, Camera, Shield, Fingerprint, MapPin, ChevronRight } from "lucide-react"

const steps = [
  { id: 1, name: "Aadhaar Verification", icon: Shield },
  { id: 2, name: "Personal & Family Information", icon: User },
  { id: 3, name: "Class Details", icon: Users },
  { id: 4, name: "Medical Information", icon: Heart },
  { id: 5, name: "Face Capture", icon: Camera },
]

export default function StudentOnboarding() {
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
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [stepLoading, setStepLoading] = useState(false)
  // Temporarily disable Directus upload to validate UI flow
  const DIRECTUS_UPLOAD_ENABLED = false

  // Selected school details loader/state
  const [selectedSchool, setSelectedSchool] = useState<any | null>(null)
  const [schoolLoading, setSchoolLoading] = useState(false)
  const [schoolDevices, setSchoolDevices] = useState<any[]>([])
  const [devicesLoading, setDevicesLoading] = useState(false)
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("")
  const [deviceAddStatus, setDeviceAddStatus] = useState<null | { success: boolean; message: string }>(null)

  // Form validation errors state
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Helper: load devices for a school either via reciprocal IDs or FK filter
  const loadDevicesForSchool = async (school: any, schoolId: number | string) => {
    try {
      setDevicesLoading(true)
      setSchoolDevices([])
      setSelectedDeviceId("")

      // 1) If reciprocal field returns array of IDs (Devices or devices)
      const ids: number[] = Array.isArray(school?.Devices)
        ? school.Devices
        : Array.isArray(school?.devices)
          ? school.devices
          : []

      if (ids.length > 0) {
        const idList = ids.join(',')
        let list: any[] = []
        console.log('Loading devices for IDs:', ids)
        
        // Try filtering by Directus default PK 'id'
        let res = await fetch(`/api/directus/items/Devices?filter[id][_in]=${idList}&limit=-1&fields=*`)
        console.log('First attempt - Status:', res.status, 'OK:', res.ok)
        if (res.ok) {
          const dj = await res.json()
          console.log('First attempt - Response:', dj)
          list = Array.isArray(dj?.data) ? dj.data : []
        } else {
          const errorText = await res.text()
          console.log('First attempt - Error:', errorText)
        }
        
        // If forbidden or empty, try filtering by custom PK 'device_id'
        if ((!res.ok || list.length === 0) && res.status === 403) {
          console.log('Trying device_id filter...')
          res = await fetch(`/api/directus/items/Devices?filter[device_id][_in]=${idList}&limit=-1&fields=*`)
          console.log('Second attempt - Status:', res.status, 'OK:', res.ok)
          if (res.ok) {
            const dj = await res.json()
            console.log('Second attempt - Response:', dj)
            list = Array.isArray(dj?.data) ? dj.data : []
          } else {
            const errorText = await res.text()
            console.log('Second attempt - Error:', errorText)
          }
        }
        
        // Final fallback: fetch each device by item path
        if (list.length === 0) {
          console.log('Trying individual device fetches...')
          const fetched: any[] = []
          for (const rid of ids) {
            try {
              const one = await fetch(`/api/directus/items/Devices/${rid}?fields=*`)
              console.log(`Individual fetch for ${rid} - Status:`, one.status, 'OK:', one.ok)
              if (one.ok) {
                const oj = await one.json()
                console.log(`Individual fetch for ${rid} - Response:`, oj)
                if (oj?.data) fetched.push(oj.data)
              } else {
                const errorText = await one.text()
                console.log(`Individual fetch for ${rid} - Error:`, errorText)
              }
            } catch (err) {
              console.log(`Individual fetch for ${rid} - Exception:`, err)
            }
          }
          list = fetched
        }
        if (list.length > 0) {
          setSchoolDevices(list)
          const dev = list[0]
          const did = dev.DeviceID || dev.device_id || dev.serial || dev.serial_number || dev.id
          if (did) setSelectedDeviceId(String(did))
          return
        }
      }

      // 2) Fallback: query by foreign key field on Devices
      const ts = Date.now()
      const queries = [
        `/api/directus/items/Devices?filter[school_id][_eq]=${schoolId}&limit=50&_=${ts}`,
        `/api/directus/items/Devices?filter[schoolname][_eq]=${schoolId}&limit=50&_=${ts}`,
      ]
      let devices: any[] = []
      for (const q of queries) {
        try {
          const dRes = await fetch(q)
          if (dRes.ok) {
            const dj = await dRes.json()
            if (Array.isArray(dj?.data) && dj.data.length > 0) {
              devices = dj.data
              break
            }
          }
        } catch {}
      }
      setSchoolDevices(devices)
      if (devices.length > 0) {
        const dev = devices[0]
        const did = dev.DeviceID || dev.device_id || dev.serial || dev.serial_number || dev.id
        if (did) setSelectedDeviceId(String(did))
      }
    } finally {
      setDevicesLoading(false)
    }
  }

  // Aadhaar validation states
  const [checkingAadhaar, setCheckingAadhaar] = useState(false)
  const [aadhaarValidationResult, setAadhaarValidationResult] = useState<{isValid: boolean, message: string} | null>(null)

  // OTP workflow state
  const [otpClientId, setOtpClientId] = useState<string | null>(null)
  const [otpSending, setOtpSending] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [resendSecondsLeft, setResendSecondsLeft] = useState<number>(0)
  const [otpSentSuccess, setOtpSentSuccess] = useState(false)

  const [formData, setFormData] = useState({
    // Aadhaar Verification
    verificationMethod: "",
    aadhaarNumber: "",
    aadhaar_number: "",
    aadhaarOtp: "",
    aadhaarName: "",
    aadhaarDOB: "",
    aadhaarGender: "",

    // Personal Information
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    religion: "",
    caste: "",
    category: "",
    motherTongue: "",
    admissionNumber: "",
    class: "",
    section: "",
    rollNumber: "",
    admissionDate: "",
    schoolName: "",
    school_id: "",
    address: "",
    city: "",
    pincode: "",

    // Family Details
    fatherName: "",
    fatherOccupation: "",
    fatherContact: "",
    fatherAadhaar: "",
    motherName: "",
    motherOccupation: "",
    motherContact: "",
    motherAadhaar: "",
    guardianName: "",
    guardianRelation: "",
    guardianContact: "",

    // Medical Information
    disabilities: [] as string[],
    disabilityPercentage: "",
    disabilityCertificate: "",
    medicalConditions: "",
    allergies: "",
    medications: "",
    emergencyContact: "",

    // Documents
    documents: {
      birthCertificate: null,
      aadhaarCard: null,
      disabilityCertificate: null,
      medicalReports: null,
      photograph: null,
    },

    // Additional fields for auto-fill
    facial_data: "",
  })

  // Remove auto-fill on school select; keep user choices intact
  React.useEffect(() => {
    // no-op: previously auto-filled fields; now we rely on user selection/backend lookups
  }, [formData.school_id])

  // Real-time validation for personal information fields
  React.useEffect(() => {
    if (formData.firstName && formData.firstName.trim() !== '') {
      // Clear any existing error for firstName
    }
  }, [formData.firstName])

  React.useEffect(() => {
    if (formData.lastName && formData.lastName.trim() !== '') {
      // Clear any existing error for lastName
    }
  }, [formData.lastName])

  React.useEffect(() => {
    if (formData.dateOfBirth) {
      // Clear any existing error for dateOfBirth
    }
  }, [formData.dateOfBirth])

  React.useEffect(() => {
    if (formData.fatherContact) {
      if (/^\d{10}$/.test(formData.fatherContact)) {
        // Valid 10-digit number
      } else if (formData.fatherContact.length > 0) {
        // Invalid format
      }
    }
  }, [formData.fatherContact])

  React.useEffect(() => {
    if (formData.motherContact) {
      if (/^\d{10}$/.test(formData.motherContact)) {
        // Valid 10-digit number
      } else if (formData.motherContact.length > 0) {
        // Invalid format
      }
    }
  }, [formData.motherContact])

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

      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach(track => track.stop())
      }

      const constraints: MediaStreamConstraints[] = [
        { video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: { ideal: 'user' } } },
        { video: true },
      ]

      let stream: MediaStream | null = null
      let lastError: Error | null = null
      for (const c of constraints) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(c)
          break
        } catch (e) {
          lastError = e as Error
        }
      }
      if (!stream) throw lastError || new Error('Unable to access camera')

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (e) {
      const err = e as Error
      let msg = 'Unable to access camera'
      if (err.name === 'NotAllowedError') msg = 'Camera access denied. Please allow camera permissions and refresh.'
      else if (err.name === 'NotFoundError') msg = 'No camera found on this device.'
      else if (err.name === 'NotReadableError') msg = 'Camera is already in use by another application.'
      setCameraError(msg)
      setCameraActive(false)
    }
  }

  const capturePhoto = () => {
    const video = videoRef.current
    if (!video || !video.srcObject) return
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/png', 0.8)
    setCapturedFace(dataUrl)
    setBiometricCaptured(true)
  }

  const retakePhoto = () => {
    setCapturedFace(null)
    setBiometricCaptured(false)
    setDirectusFileId(null)
  }

  React.useEffect(() => {
    if (formData.emergencyContact) {
      if (/^\d{10}$/.test(formData.emergencyContact)) {
        // Valid 10-digit number
      } else if (formData.emergencyContact.length > 0) {
        // Invalid format
      }
    }
  }, [formData.emergencyContact])

  React.useEffect(() => {
    if (formData.pincode) {
      if (/^\d{6}$/.test(formData.pincode)) {
        // Valid 6-digit pincode
      } else if (formData.pincode.length > 0) {
        // Invalid format
      }
    }
  }, [formData.pincode])

  // Real-time validation for Class Details fields
  React.useEffect(() => {
    if (formData.admissionNumber && formData.admissionNumber.trim() !== '') {
      // Clear error when user starts typing
      if (errors.admissionNumber) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.admissionNumber
          return newErrors
        })
      }
    }
  }, [formData.admissionNumber, errors.admissionNumber])

  React.useEffect(() => {
    if (formData.class && formData.class.trim() !== '') {
      // Clear error when user selects a class
      if (errors.class) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.class
          return newErrors
        })
      }
    }
  }, [formData.class, errors.class])

  React.useEffect(() => {
    if (formData.rollNumber && formData.rollNumber.trim() !== '') {
      // Clear error when user starts typing
      if (errors.rollNumber) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.rollNumber
          return newErrors
        })
      }
    }
  }, [formData.rollNumber, errors.rollNumber])

  React.useEffect(() => {
    if (formData.admissionDate && formData.admissionDate.trim() !== '') {
      // Clear error when user selects a date
      if (errors.admissionDate) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.admissionDate
          return newErrors
        })
      }
    }
  }, [formData.admissionDate, errors.admissionDate])

  const progress = (currentStep / steps.length) * 100

  // Validation function for step 3 (Class Details)
  const validateStep3 = (): boolean => {
    const stepErrors: Record<string, string> = {}

    // Required fields validation
    if (!formData.admissionNumber?.trim()) {
      stepErrors.admissionNumber = "Admission Number is required"
    } else if (formData.admissionNumber.trim().length < 3) {
      stepErrors.admissionNumber = "Admission Number must be at least 3 characters"
    } else if (formData.admissionNumber.trim().length > 50) {
      stepErrors.admissionNumber = "Admission Number must not exceed 50 characters"
    }

    if (!formData.class?.trim()) {
      stepErrors.class = "Class is required"
    }

    // Optional field validations
    if (formData.rollNumber?.trim() && formData.rollNumber.trim().length < 1) {
      stepErrors.rollNumber = "Roll Number must not be empty if provided"
    } else if (formData.rollNumber?.trim() && formData.rollNumber.trim().length > 20) {
      stepErrors.rollNumber = "Roll Number must not exceed 20 characters"
    }

    if (formData.admissionDate?.trim()) {
      const admissionDate = new Date(formData.admissionDate)
      const today = new Date()
      const minDate = new Date(today.getFullYear() - 10, 0, 1) // 10 years ago
      
      if (isNaN(admissionDate.getTime())) {
        stepErrors.admissionDate = "Please enter a valid date"
      } else if (admissionDate > today) {
        stepErrors.admissionDate = "Admission date cannot be in the future"
      } else if (admissionDate < minDate) {
        stepErrors.admissionDate = "Admission date cannot be more than 10 years ago"
      }
    }

    setErrors(stepErrors)
    return Object.keys(stepErrors).length === 0
  }

  // Function to check if Aadhaar is already registered
  const checkAadhaarExists = async (aadhaarNumber: string): Promise<boolean> => {
    try {
      // First try with the correct field name used in API filters: aadhar_number
      const ts = Date.now()
      const filterQuery = `/api/directus/items/Students?filter[aadhaar_number][_eq]=${encodeURIComponent(aadhaarNumber)}&_=${ts}`
      console.log('Checking Aadhaar with primary filter query:', filterQuery)

      let response = await fetch(filterQuery, { cache: 'no-store' })

      if (response.ok) {
        const data = await response.json()
        console.log('Filter query response:', data)
        return data.data && Array.isArray(data.data) && data.data.length > 0
      }

      // If filter query fails, try alternative field names
      const alternativeQueries = [
        `/api/directus/items/Students?filter[aadhaar_number][_eq]=${encodeURIComponent(aadhaarNumber)}&_=${ts}`,
        `/api/directus/items/Students?filter[aadhaar][_eq]=${encodeURIComponent(aadhaarNumber)}&_=${ts}`,
        `/api/directus/items/Students?filter[aadhar][_eq]=${encodeURIComponent(aadhaarNumber)}&_=${ts}`
      ]

      for (const query of alternativeQueries) {
        console.log('Trying alternative query:', query)
        try {
          const altResponse = await fetch(query, { cache: 'no-store' })
          if (altResponse.ok) {
            const altData = await altResponse.json()
            console.log('Alternative query response:', altData)
            if (altData.data && Array.isArray(altData.data) && altData.data.length > 0) {
              return true
            }
          }
        } catch (e) {
          console.warn('Alternative query failed:', query, e)
        }
      }

      // Final fallback: get all students and filter client-side
      console.log('Falling back to client-side filtering')
      const fallbackResponse = await fetch(`/api/directus/items/Students?limit=1000&_=${ts}`, { cache: 'no-store' })

      if (fallbackResponse.ok) {
        const fallbackData = await fallbackResponse.json()
        console.log('Fallback data received, total records:', fallbackData.data?.length || 0)

        if (fallbackData.data && Array.isArray(fallbackData.data)) {
          // Check multiple possible field names
          const matchingRecord = fallbackData.data.find((record: any) => {
            const recordAadhaar = record.aadhar_number || record.aadhaar_number || record.aadhaar || record.aadhar
            return recordAadhaar === aadhaarNumber ||
                   String(recordAadhaar) === String(aadhaarNumber)
          })

          console.log('Client-side match found:', !!matchingRecord)
          return !!matchingRecord
        }
      }

      return false
    } catch (error) {
      console.error('Error checking Aadhaar existence:', error)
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
        console.log('Starting Aadhaar validation for:', aadhaarNumber)
        const aadhaarExists = await checkAadhaarExists(aadhaarNumber)
        console.log('Aadhaar exists result:', aadhaarExists)

        if (aadhaarExists) {
          console.log('Aadhaar already registered - showing error message')
          setAadhaarValidationResult({
            isValid: false,
            message: `Aadhaar number (${aadhaarNumber}) is already registered. Please use a different Aadhaar number.`
          })
        } else {
          console.log('Aadhaar available - showing success message')
          setAadhaarValidationResult({
            isValid: true,
            message: `Aadhaar number (${aadhaarNumber}) is available for registration.`
          })
        }
      } catch (error) {
        console.error('Aadhaar validation error:', error)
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

  // Auto-send OTP when method is OTP and Aadhaar is 12 digits and available
  // DISABLED: Let user manually click "Send OTP" button instead of auto-sending
  // React.useEffect(() => {
  //   const readyForOtp = formData.verificationMethod === 'otp' && formData.aadhaarNumber.length === 12
  //   if (!readyForOtp) return
  //   if (aadhaarValidationResult && aadhaarValidationResult.isValid && !otpClientId && !otpSending) {
  //     // Debounce a bit to avoid sending while user just typed last digit
  //     const t = setTimeout(() => {
  //       sendOtpRequest()
  //     }, 300)
  //     return () => clearTimeout(t)
  //   }
  // }, [formData.verificationMethod, formData.aadhaarNumber, aadhaarValidationResult?.isValid, otpClientId, otpSending])

  // Reset OTP state when Aadhaar number changes significantly
  React.useEffect(() => {
    setOtpClientId(null)
    setOtpSentSuccess(false)
    setResendSecondsLeft(0)
    setFormData((prev) => ({ ...prev, aadhaarOtp: prev.aadhaarOtp && prev.aadhaarOtp.length === 6 ? '' : prev.aadhaarOtp }))
  }, [formData.aadhaarNumber])

  // Countdown for resend OTP
  React.useEffect(() => {
    if (resendSecondsLeft <= 0) return
    const t = setInterval(() => {
      setResendSecondsLeft((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(t)
  }, [resendSecondsLeft])

  const sendOtpRequest = async () => {
    console.log('[OTP] Send clicked for', formData.aadhaarNumber)
    
    // Prevent multiple calls
    if (otpSending) {
      console.log('[OTP] Already sending, ignoring duplicate call')
      return
    }
    
    if (formData.aadhaarNumber.length !== 12) {
      toast.error('Enter a valid 12-digit Aadhaar number')
      return
    }
    if (aadhaarValidationResult && !aadhaarValidationResult.isValid) {
      toast.error('This Aadhaar number is already registered')
      return
    }
    try {
      setOtpSending(true)
      const r = await fetch('/api/onboarding/students/aadhaar/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aadhaar_number: formData.aadhaarNumber })
      })
      const json = await r.json()
      if (r.ok && json?.success && json?.client_id) {
        setOtpClientId(json.client_id as string)
        setResendSecondsLeft(60)
        setOtpSentSuccess(true)
        toast.success('OTP sent successfully')
      } else {
        throw new Error(json?.message || 'Failed to send OTP')
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to send OTP'
      toast.error(msg)
    } finally {
      setOtpSending(false)
    }
  }

  const verifyOtpRequest = async () => {
    console.log('[OTP] Verify clicked. clientId:', otpClientId, 'otp:', formData.aadhaarOtp)
    if (!otpClientId) {
      toast.error('Please send OTP first')
      return
    }
    if (formData.aadhaarOtp.length !== 6) {
      toast.error('Enter 6-digit OTP')
      return
    }
    try {
      setVerifyingOtp(true)
      const r = await fetch('/api/onboarding/students/aadhaar/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: otpClientId,
          otp: formData.aadhaarOtp,
          aadhaar_number: formData.aadhaarNumber,
        })
      })
      const json = await r.json()
      if (r.ok && json?.success) {
        const d = json?.data || {}
        const addr = d.address || {}

        const fullName: string | undefined = d.full_name || d.name || d.nameOnCard || d.fullName
        const dob: string | undefined = d.dob || d.date_of_birth || d.dobOnCard
        // Normalize gender to Directus names
        const genderRaw = (d.gender || '').toString().trim().toUpperCase()
        const genderText: string =
          genderRaw === 'M' || genderRaw === 'MALE'
            ? 'Male'
            : genderRaw === 'F' || genderRaw === 'FEMALE'
              ? 'Female'
              : 'Other'

        // Address mapping (robust to various shapes)
        const addressLine = d.addressLine || d.address_line || d.address1 || [
          addr.careOf || addr.co,
          addr.house || addr.building,
          addr.street || addr.road,
          addr.landmark,
          addr.locality,
          addr.village || addr.vtc || addr.town,
          addr.subdist,
          addr.dist,
          addr.state,
        ].filter(Boolean).join(', ')

        const city = d.city || addr.vtc || addr.village || addr.town || addr.locality || formData.city
        const pinRaw = d.pincode || d.pc || d.zip || addr.pincode || addr.pc || addr.pin || addr.zip
        const pincode = pinRaw ? String(pinRaw).replace(/\D/g, '').slice(0, 6) : formData.pincode

        const first = fullName ? String(fullName).trim().split(/\s+/)[0] : formData.firstName
        const last = fullName ? String(fullName).trim().split(/\s+/).slice(1).join(' ') : formData.lastName

        setFormData({
          ...formData,
          aadhaarName: fullName || formData.aadhaarName,
          aadhaarDOB: dob || formData.aadhaarDOB,
          aadhaarGender: (genderText || formData.aadhaarGender || '').toString().toLowerCase(),
          firstName: first,
          lastName: last,
          dateOfBirth: dob || formData.dateOfBirth,
          address: addressLine || formData.address,
          city: city || formData.city,
          pincode: pincode || formData.pincode,
        })

        // Attempt to resolve Gender ID by name (optional)
        if (genderText) {
          try {
            const gRes = await fetch(`/api/directus/items/Gender?filter[name][_ilike]=${encodeURIComponent(genderText)}&limit=1`)
            if (gRes.ok) {
              const gJson = await gRes.json()
              const id = Array.isArray(gJson?.data) && gJson.data.length > 0 ? gJson.data[0]?.id : null
              if (id) {
                setFormData((prev) => ({ ...prev, gender: String(id) }))
              }
            }
          } catch {
            // ignore lookup failure
          }
        }
        setAadhaarVerified(true)
        toast.success('Aadhaar verified successfully')
      } else {
        throw new Error(json?.message || 'Failed to verify OTP')
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to verify OTP'
      toast.error(msg)
    } finally {
      setVerifyingOtp(false)
    }
  }

  const handleAadhaarVerification = () => {
    // Simulate Aadhaar verification
    setTimeout(() => {
      setAadhaarVerified(true)
      setFormData({
        ...formData,
        aadhaarName: "Rahul Sharma",
        aadhaarDOB: "2010-05-15",
        aadhaarGender: "male",
        // Prefill split name and core profile fields from Aadhaar
        firstName: "Rahul",
        lastName: "Sharma",
        dateOfBirth: "2010-05-15",
        gender: "male",
        address: "123 MG Road, Near Park",
        city: "Pune",
        pincode: "411001",
      })
    }, 2000)
  }

  const handleBiometricCapture = () => {
    // Simulate biometric capture
    setTimeout(() => {
      setBiometricCaptured(true)
    }, 3000)
  }

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!formData.school_id) {
        toast.error("Select School", {
          description: "Please select a School before proceeding.",
        })
        return
      }
    }
    
    if (currentStep === 3) {
      if (!validateStep3()) {
        toast.error("Validation Error", {
          description: "Please fix the errors in Class Details before proceeding.",
        })
        return
      }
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

  const handleSubmit = async () => {
    setSubmitting(true)
    setSubmitError(null)

    try {
      // Prepare the data for API submission with proper field mapping
      // Discover field names from Directus schema (handles envs where names differ like roll_no vs roll_number)
      let studentCollectionFields: string[] = []
      try {
        const schemaRes = await fetch('/api/directus/schema/Students')
        if (schemaRes.ok) {
          const schemaJson = await schemaRes.json()
          studentCollectionFields = Array.isArray(schemaJson?.fields)
            ? schemaJson.fields.map((f: any) => String(f.field))
            : []
        }
      } catch {
        studentCollectionFields = []
      }

      const rollFieldName = studentCollectionFields.includes('roll_number')
        ? 'roll_number'
        : studentCollectionFields.includes('roll_no')
          ? 'roll_no'
          : studentCollectionFields.includes('roll')
            ? 'roll'
            : 'roll_number'

      // Map UI strings to Directus field names and IDs
      const studentData: any = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        aadhaar_number: formData.aadhaar_number || formData.aadhaarNumber,
        date_of_birth: formData.dateOfBirth,
        gender: formData.gender ? parseInt(formData.gender) : undefined,
        blood_group: formData.bloodGroup ? parseInt(formData.bloodGroup) : undefined,
        religion: formData.religion ? parseInt(formData.religion) : undefined,
        caste: formData.caste ? parseInt(formData.caste) : undefined,
        category: formData.category ? parseInt(formData.category) : undefined,
        mother_tongue: formData.motherTongue ? parseInt(formData.motherTongue) : undefined,
        class: formData.class ? parseInt(formData.class) : undefined,
        section: formData.section ? parseInt(formData.section) : undefined,
        schoolname: formData.school_id ? parseInt(formData.school_id) : undefined,
        // Address
        address: formData.address,
        city: formData.city,
        pincode: formData.pincode,
        // Family
        father_name: formData.fatherName,
        father_occupation: formData.fatherOccupation,
        father_contact: formData.fatherContact,
        father_aadhar_number: formData.fatherAadhaar,
        mother_name: formData.motherName,
        mother_occupation: formData.motherOccupation,
        mother_contact: formData.motherContact,
        mother_aadhar_number: formData.motherAadhaar,
        // Admission
        admission_number: formData.admissionNumber,
        [rollFieldName]: formData.rollNumber,
        admission_date: formData.admissionDate,
        // Medical
        medical_conditions: formData.medicalConditions,
        allergies: formData.allergies,
        current_medications: formData.medications,
        emergency_contact: formData.emergencyContact,
        // Other
        guardian_name: formData.guardianName,
        guardian_contact: formData.guardianContact,
        facial_data: capturedFace || formData.facial_data || "3807",
        // Backward-compat: store joined text too if Directus has a text field
        disability_type: formData.disabilities.length > 0 && !formData.disabilities.includes("None")
          ? formData.disabilities.join(", ")
          : "None",
        is_active: true,
        created_at: new Date().toISOString(),
      }

      // Map disability display names to Directus IDs for any_disabilities
      // Hard map for now; ideally fetched from Directus.
      const disabilityNameToId: Record<string, number> = {
        "Visual Impairment": 1,
        "Hearing Impairment": 2,
        "Physical Disability": 3,
        "Intellectual Disability": 4,
        "Learning Disability": 5,
        "Autism Spectrum Disorder": 6,
        "Multiple Disabilities": 7,
        "Other": 8,
        "None": 0,
      }
      const selectedDisabilityIds = (formData.disabilities || [])
        .map((name) => disabilityNameToId[name])
        .filter((id) => typeof id === "number" && id > 0)
      if (selectedDisabilityIds.length > 0) {
        studentData.any_disabilities = selectedDisabilityIds
      }

      // Remove empty values so we don't override Directus defaults
      Object.keys(studentData).forEach((key) => {
        const value = (studentData as any)[key]
        if (value === null || value === undefined || value === '') {
          delete (studentData as any)[key]
        }
      })

      console.log("Submitting student data:", studentData)

      // First, add user to TimeWatch device if device selected
      if (!selectedDeviceId) {
        toast.error('Select a device under school details before submitting')
        throw new Error('Device not selected')
      }

      // Prepare face template: send captured image base64 if available (strip data URI prefix)
      const faceBase64 = (capturedFace || '').split(',')[1] || ''
      // Find the selected device to get its cloud_id
      const selectedDevice = schoolDevices.find(device => {
        const did = String(device.DeviceID || device.device_id || device.serial || device.serial_number || device.id)
        return did === selectedDeviceId
      })
      
      if (!selectedDevice?.cloud_id) {
        toast.error('Selected device does not have a cloud_id. Please select a valid device.')
        throw new Error('Device cloud_id not found')
      }

      const timewatchPayload = {
        UserID: formData.aadhaar_number || formData.aadhaarNumber,
        Name: `${formData.firstName} ${formData.lastName}`.trim() || formData.aadhaarName || 'Student',
        cloud_id: selectedDevice.cloud_id, // Send cloud_id instead of DeviceID
        AccessTimeFrom: `${new Date().getFullYear()}-01-01 09:00:00`,
        AccessTimeTo: `${new Date().getFullYear()}-12-31 09:00:00`,
        Card: formData.admissionNumber || undefined,
        FaceTemplate: faceBase64 || undefined,
      }

      let deviceOk = false
      try {
        const twRes = await fetch('/api/timewatch/add-user', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(timewatchPayload)
        })
        const twJson = await twRes.json()
        deviceOk = !!twJson?.success
        setDeviceAddStatus({ success: deviceOk, message: twJson?.message || (deviceOk ? 'Device add success' : 'Device add failed') })
        if (deviceOk) {
          toast.success('Added to device successfully')
        } else {
          toast.error('Failed to add to device')
        }
      } catch (e) {
        setDeviceAddStatus({ success: false, message: 'Device add error' })
        toast.error('Device add error')
      }

      // Continue to Directus regardless, but include status
      // Submit to Directus API
      const response = await fetch('/api/directus/items/Students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...studentData, device_add_status: deviceOk }),
      })

      if (!response.ok) {
        let errorMessage = 'Failed to create student record'
        try {
          const errorData = await response.json()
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
        } catch (e) {
          errorMessage = `Server error (${response.status}): ${response.statusText || errorMessage}`
        }
        throw new Error(errorMessage)
      }

      const result = await response.json()
      console.log("Student created successfully:", result)

      setSubmitted(true)

      // Show success toast notification
      toast.success("Student Registered Successfully", {
        description: deviceOk ? 'Saved to Directus and added to device.' : 'Saved to Directus. Device add failed.',
        duration: 5000,
      })

    } catch (error) {
      console.error("Error creating student:", error)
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
          description: "You don't have permission to create student records. Please contact your administrator.",
          duration: 6000,
        })
      } else if (errorMessage.includes('400')) {
        toast.error("Invalid Data", {
          description: "Please check all fields and ensure all required information is provided correctly.",
          duration: 6000,
        })
      } else if (errorMessage.includes('409')) {
        toast.error("Duplicate Record", {
          description: "A student with this information already exists in the system.",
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">Student Onboarding</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Register a new student with Aadhaar-based verification and biometric enrollment
          </p>
        </div>

        {/* School Selector (always visible) */}
        <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Select School</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Search and select a registered school to associate with this student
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
                    // Fetch devices for this school (supports reciprocal array of IDs)
                    await loadDevicesForSchool(option || selectedSchool, id)
                  } else {
                    setSelectedSchool(null)
                    setSchoolDevices([])
                    setSelectedDeviceId("")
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

                            {/* Devices for this school */}
                            <div className="mt-4">
                              <div className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">Devices</div>
                              {devicesLoading ? (
                                <Skeleton className="h-5 w-48" />
                              ) : schoolDevices.length === 0 ? (
                                <div className="text-xs text-gray-500">No devices found for this school.</div>
                              ) : (
                                <div className="space-y-2">
                                  {schoolDevices.map((d) => {
                                    const did = String(d.DeviceID || d.device_id || d.serial || d.serial_number || d.id)
                                    const dname = d.name || d.model || 'Device'
                                    const loc = d.location || d.room || d.area || ''
                                    const isSelected = selectedDeviceId === did
                                    return (
                                      <label key={did} className={`flex items-center justify-between gap-3 p-2 rounded border ${isSelected ? 'border-[#fbac1b] bg-amber-50 dark:bg-amber-900/10' : 'border-gray-200 dark:border-gray-700'}`}>
                                        <div className="flex items-center gap-3">
                                          <ChevronRight className={`h-4 w-4 ${isSelected ? 'text-[#fbac1b]' : 'text-gray-400'}`} />
                                          <div className="text-sm">
                                            <div className="font-medium text-gray-900 dark:text-gray-100">{did} — {dname}</div>
                                            {loc && <div className="text-xs text-gray-500">{loc}</div>}
                                          </div>
                                        </div>
                                        <input
                                          type="radio"
                                          name="selectedDevice"
                                          value={did}
                                          checked={isSelected}
                                          onChange={() => setSelectedDeviceId(did)}
                                          className="h-4 w-4"
                                        />
                                      </label>
                                    )
                                  })}
                                  {deviceAddStatus && (
                                    <div className={`text-xs ${deviceAddStatus.success ? 'text-green-600' : 'text-red-600'}`}>
                                      {deviceAddStatus.message}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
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
            {steps[currentStep - 1].icon &&
              React.createElement(steps[currentStep - 1].icon, { className: "h-6 w-6 text-[#fbac1b]" })}
            {steps[currentStep - 1].name}
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-300">
            {currentStep === 1 && "Select verification method and verify Aadhaar"}
            {currentStep === 2 && "Enter student's personal details and family information"}
            {currentStep === 3 && "Fill in school and class details"}
            {currentStep === 4 && "Record medical information and disability details"}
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
                    <h4 className="font-medium text-green-900 dark:text-green-100">Student Registered Successfully</h4>
                    <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                      The student's application has been saved{directusFileId ? ` with face file ID ${directusFileId}.` : "."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Step 1: Aadhaar Verification (with Biometric / OTP options) - Loading Skeleton */}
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div
                  className={`cursor-pointer border-2 rounded-lg p-6 transition-all ${
                    formData.verificationMethod === "biometric"
                      ? "border-[#fbac1b] ring-2 ring-[#fbac1b]/30"
                      : "border-gray-300"
                  }`}
                  onClick={() => setFormData({ ...formData, verificationMethod: "biometric" })}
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
                  onClick={() => setFormData({ ...formData, verificationMethod: "otp" })}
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
                  <Label htmlFor="aadhaarNumber">Aadhaar Number *</Label>
                  <Input
                    id="aadhaarNumber"
                    value={formData.aadhaarNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '')
                      setFormData({ ...formData, aadhaarNumber: value, aadhaar_number: value })

                      // Validate Aadhaar automatically when 12 digits are entered
                      validateAadhaarInput(value)
                    }}
                    placeholder="Enter 12-digit Aadhaar number"
                    maxLength={12}
                    inputMode="numeric"
                    pattern="\\d*"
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
                {formData.verificationMethod === "otp" && formData.aadhaarNumber.length === 12 && !aadhaarVerified && (
                  <div className="space-y-2 md:col-span-2">
                    {!otpClientId ? (
                      <div className="space-y-2">
                        <div className="text-sm text-gray-600">We'll show the OTP field after sending.</div>
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={sendOtpRequest}
                            className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                            disabled={otpSending || checkingAadhaar || (aadhaarValidationResult ? !aadhaarValidationResult.isValid : false)}
                          >
                            {otpSending ? 'Sending OTP…' : 'Send OTP'}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="aadhaarOtp">Enter OTP *</Label>
                        <Input
                          id="aadhaarOtp"
                          value={formData.aadhaarOtp}
                          onChange={(e) => setFormData({ ...formData, aadhaarOtp: e.target.value.replace(/\D/g, '') })}
                          placeholder="Enter 6-digit OTP"
                          maxLength={6}
                          inputMode="numeric"
                          pattern="\\d*"
                        />
                        {/* Resend actions */}
                        <div className="flex items-center gap-3 mt-2">
                          <Button
                            variant="outline"
                            onClick={sendOtpRequest}
                            disabled={otpSending || resendSecondsLeft > 0}
                          >
                            {resendSecondsLeft > 0 ? `Resend OTP (${resendSecondsLeft}s)` : (otpSending ? 'Resending…' : 'Resend OTP')}
                          </Button>
                          {otpSentSuccess && (
                            <span className="text-sm text-green-700">OTP sent successfully.</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {!aadhaarVerified ? (
                <div className="text-center py-8">
                  <Button
                    onClick={formData.verificationMethod === 'otp' ? verifyOtpRequest : handleAadhaarVerification}
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                    disabled={
                      !formData.verificationMethod ||
                      formData.aadhaarNumber.length !== 12 ||
                      (formData.verificationMethod === "otp" && (formData.aadhaarOtp.length !== 6 || !otpClientId)) ||
                      (aadhaarValidationResult && !aadhaarValidationResult.isValid) ||
                      checkingAadhaar ||
                      verifyingOtp
                    }
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    {formData.verificationMethod === "otp" ? (verifyingOtp ? 'Verifying…' : 'Verify OTP') : 'Verify Aadhaar'}
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">This will securely verify the Aadhaar details with UIDAI</p>
                </div>
              ) : (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <h3 className="font-medium text-green-900 dark:text-green-100">Aadhaar Verified Successfully</h3>
                  </div>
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
                </div>
              )}
            </div>
          )}

          {/* Step 2: Personal & Family Information - Loading Skeleton */}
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

              {/* Date of Birth and Gender */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Blood Group and Religion */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Caste and Mother Tongue */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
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

              {/* Father Details */}
              <div className="md:col-span-2">
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Father Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-10 w-full" />
                  </div>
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

              {/* Mother Details */}
              <div className="md:col-span-2">
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Mother Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-10 w-full" />
                  </div>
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
            </div>
          )}

          {!submitted && currentStep === 2 && !stepLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <div className="relative">
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="First name as per Aadhaar"
                    className={formData.firstName && formData.firstName.trim() !== '' ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.firstName && formData.firstName.trim() !== '' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <div className="relative">
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Last name as per Aadhaar"
                    className={formData.lastName && formData.lastName.trim() !== '' ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.lastName && formData.lastName.trim() !== '' && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <div className="relative">
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className={formData.dateOfBirth ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.dateOfBirth && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <LookupCombobox
                  collection="Gender"
                  value={formData.gender ? parseInt(formData.gender) : null}
                  onChange={(id) => setFormData({ ...formData, gender: id ? String(id) : "" })}
                  placeholder="Select gender…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                  displayField="name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="blood_group">Blood Group</Label>
                <LookupCombobox
                  collection="Blood_Groups"
                  value={formData.bloodGroup ? parseInt(formData.bloodGroup) : null}
                  onChange={(id) => setFormData({ ...formData, bloodGroup: id ? String(id) : "" })}
                  placeholder="Search or create blood group…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
                {/* Auto-fill note removed */}
              </div>
              <div className="space-y-2">
                <Label htmlFor="religion">Religion</Label>
                <LookupCombobox
                  collection="Religion"
                  value={formData.religion ? parseInt(formData.religion) : null}
                  onChange={(id) => setFormData({ ...formData, religion: id ? String(id) : "" })}
                  placeholder="Search or create religion…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
                {/* Auto-fill note removed */}
              </div>
              <div className="space-y-2">
                <Label htmlFor="caste">Caste</Label>
                <LookupCombobox
                  collection="Caste"
                  value={formData.caste ? parseInt(formData.caste) : null}
                  onChange={(id) => setFormData({ ...formData, caste: id ? String(id) : "" })}
                  placeholder="Search or create caste…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
                {/* Auto-fill note removed */}
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <LookupCombobox
                  collection="Category"
                  value={formData.category ? parseInt(formData.category) : null}
                  onChange={(id) => setFormData({ ...formData, category: id ? String(id) : "" })}
                  placeholder="Search or create category…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
                {/* Auto-fill note removed */}
              </div>
              <div className="space-y-2">
                <Label htmlFor="mother_tongue">Mother Tongue</Label>
                <LookupCombobox
                  collection="Mother_Tongue"
                  value={formData.motherTongue ? parseInt(formData.motherTongue) : null}
                  onChange={(id) => setFormData({ ...formData, motherTongue: id ? String(id) : "" })}
                  placeholder="Search or create mother tongue…"
                  allowCreate
                  canCreate={true}
                  query="?limit=-1&sort=name"
                />
                {formData.motherTongue && (
                  <p className="text-xs text-green-600">Auto-filled from website</p>
                )}
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter address as per Aadhaar"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Enter city"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode *</Label>
                <div className="relative">
                  <Input
                    id="pincode"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })}
                    placeholder="Enter 6-digit pincode"
                    inputMode="numeric"
                    pattern="\\d*"
                    className={formData.pincode && /^\d{6}$/.test(formData.pincode) ? "border-green-500 focus:border-green-500" : ""}
                  />
                  {formData.pincode && /^\d{6}$/.test(formData.pincode) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </div>

              {/* Family Details (combined here) */}
              <div className="md:col-span-2">
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Father Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="fatherName">Father's Name *</Label>
                    <Input
                      id="fatherName"
                      value={formData.fatherName}
                      onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                      placeholder="Enter father's full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fatherOccupation">Father's Occupation</Label>
                    <Input
                      id="fatherOccupation"
                      value={formData.fatherOccupation}
                      onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                      placeholder="Enter father's occupation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fatherContact">Father's Contact *</Label>
                    <div className="relative">
                      <Input
                        id="fatherContact"
                        value={formData.fatherContact}
                        onChange={(e) => setFormData({ ...formData, fatherContact: e.target.value.replace(/\D/g, '') })}
                        placeholder="Enter 10-digit mobile number"
                        inputMode="numeric"
                        pattern="\\d*"
                        className={formData.fatherContact && /^\d{10}$/.test(formData.fatherContact) ? "border-green-500 focus:border-green-500" : ""}
                      />
                      {formData.fatherContact && /^\d{10}$/.test(formData.fatherContact) && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                          <CheckCircle className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fatherAadhaar">Father's Aadhaar Number</Label>
                    <Input
                      id="fatherAadhaar"
                      value={formData.fatherAadhaar}
                      onChange={(e) => setFormData({ ...formData, fatherAadhaar: e.target.value })}
                      placeholder="Enter 12-digit Aadhaar number"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-[#fbac1b]" />
                  Mother Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="motherName">Mother's Name *</Label>
                    <Input
                      id="motherName"
                      value={formData.motherName}
                      onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                      placeholder="Enter mother's full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="motherOccupation">Mother's Occupation</Label>
                    <Input
                      id="motherOccupation"
                      value={formData.motherOccupation}
                      onChange={(e) => setFormData({ ...formData, motherOccupation: e.target.value })}
                      placeholder="Enter mother's occupation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="motherContact">Mother's Contact</Label>
                    <div className="relative">
                      <Input
                        id="motherContact"
                        value={formData.motherContact}
                        onChange={(e) => setFormData({ ...formData, motherContact: e.target.value.replace(/\D/g, '') })}
                        placeholder="Enter 10-digit mobile number"
                        inputMode="numeric"
                        pattern="\\d*"
                        className={formData.motherContact && /^\d{10}$/.test(formData.motherContact) ? "border-green-500 focus:border-green-500" : ""}
                      />
                      {formData.motherContact && /^\d{10}$/.test(formData.motherContact) && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                          <CheckCircle className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="motherAadhaar">Mother's Aadhaar Number</Label>
                    <Input
                      id="motherAadhaar"
                      value={formData.motherAadhaar}
                      onChange={(e) => setFormData({ ...formData, motherAadhaar: e.target.value })}
                      placeholder="Enter 12-digit Aadhaar number"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Class Details - Loading Skeleton */}
          {!submitted && currentStep === 3 && stepLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          )}

          {!submitted && currentStep === 3 && !stepLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* School Name removed; school selection happens above via LookupCombobox */}
              <div className="space-y-2">
                <Label htmlFor="admissionNumber">Admission Number *</Label>
                <Input
                  id="admissionNumber"
                  value={formData.admissionNumber}
                  onChange={(e) => setFormData({ ...formData, admissionNumber: e.target.value })}
                  placeholder="Enter admission number"
                  maxLength={50}
                  className={errors.admissionNumber ? "border-red-500 focus:border-red-500" : ""}
                />
                {errors.admissionNumber && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.admissionNumber}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="class">Class *</Label>
                <LookupCombobox
                  collection="Classes"
                  value={formData.class ? parseInt(formData.class) : null}
                  onChange={(id) => setFormData({ ...formData, class: id ? String(id) : "" })}
                  placeholder="Type to search classes…"
                  query="?limit=-1&sort=name"
                  allowCreate
                  canCreate={true}
                />
                {errors.class && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.class}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="section">Section</Label>
                <LookupCombobox
                  collection="Sections"
                  value={formData.section ? parseInt(formData.section) : null}
                  onChange={(id) => setFormData({ ...formData, section: id ? String(id) : "" })}
                  placeholder="Type to search sections…"
                  query="?limit=-1&sort=name"
                  allowCreate
                  canCreate={true}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rollNumber">Roll Number</Label>
                <Input
                  id="rollNumber"
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  placeholder="Enter roll number"
                  maxLength={20}
                  className={errors.rollNumber ? "border-red-500 focus:border-red-500" : ""}
                />
                {errors.rollNumber && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.rollNumber}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="admissionDate">Admission Date</Label>
                <Input
                  id="admissionDate"
                  type="date"
                  value={formData.admissionDate}
                  onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                  className={errors.admissionDate ? "border-red-500 focus:border-red-500" : ""}
                />
                {errors.admissionDate && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.admissionDate}</p>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Medical Information - Loading Skeleton */}
          {!submitted && currentStep === 4 && stepLoading && (
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Skeleton className="h-5 w-5 mt-0.5" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-96" />
                  </div>
                </div>
              </div>

              <div>
                <Skeleton className="h-6 w-48 mb-4" />
                <div className="mt-3 space-y-3">
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-24 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-24 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-24 w-full" />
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
                  <Heart className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">Medical Information</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      This information helps us provide appropriate support and care for the student.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <Label className="text-base font-medium">Does the student have any disabilities? *</Label>
                  <div className="mt-3 space-y-3">
                    {[
                      "Visual Impairment",
                      "Hearing Impairment",
                      "Physical Disability",
                      "Intellectual Disability",
                      "Learning Disability",
                      "Autism Spectrum Disorder",
                      "Multiple Disabilities",
                      "None",
                    ].map((disability) => (
                      <div key={disability} className="flex items-center space-x-2">
                        <Checkbox
                          id={disability}
                          checked={formData.disabilities.includes(disability)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFormData({
                                ...formData,
                                disabilities: [...formData.disabilities, disability],
                              })
                            } else {
                              setFormData({
                                ...formData,
                                disabilities: formData.disabilities.filter((d) => d !== disability),
                              })
                            }
                          }}
                        />
                        <Label htmlFor={disability}>{disability}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                {formData.disabilities.length > 0 && !formData.disabilities.includes("None") && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="disabilityPercentage">Disability Percentage</Label>
                      <Input
                        id="disabilityPercentage"
                        value={formData.disabilityPercentage}
                        onChange={(e) => setFormData({ ...formData, disabilityPercentage: e.target.value })}
                        placeholder="Enter percentage (e.g., 40%)"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Disability Certificate</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                        <Upload className="h-6 w-6 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Upload certificate</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="medicalConditions">Medical Conditions</Label>
                    <Textarea
                      id="medicalConditions"
                      value={formData.medicalConditions}
                      onChange={(e) => setFormData({ ...formData, medicalConditions: e.target.value })}
                      placeholder="List any medical conditions"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="allergies">Allergies</Label>
                    <Textarea
                      id="allergies"
                      value={formData.allergies}
                      onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                      placeholder="List any known allergies"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="medications">Current Medications</Label>
                    <Textarea
                      id="medications"
                      value={formData.medications}
                      onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                      placeholder="List current medications"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Emergency Contact *</Label>
                    <div className="relative">
                      <Input
                        id="emergencyContact"
                        value={formData.emergencyContact}
                        onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value.replace(/\D/g, '') })}
                        placeholder="Emergency contact number"
                        inputMode="numeric"
                        pattern="\\d*"
                        className={formData.emergencyContact && /^\d{10}$/.test(formData.emergencyContact) ? "border-green-500 focus:border-green-500" : ""}
                      />
                      {formData.emergencyContact && /^\d{10}$/.test(formData.emergencyContact) && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                          <CheckCircle className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Face Capture - Loading Skeleton */}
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Skeleton className="h-6 w-32" />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <Skeleton className="h-16 w-16 mx-auto mb-4 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32 mx-auto" />
                      <Skeleton className="h-3 w-48 mx-auto" />
                    </div>
                    <div className="mt-4 flex items-center justify-center gap-3">
                      <Skeleton className="h-10 w-24" />
                      <Skeleton className="h-10 w-32" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Skeleton className="h-6 w-20" />
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Skeleton className="h-32 w-32 rounded-full mx-auto mb-4" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-40 mx-auto" />
                      <Skeleton className="h-3 w-56 mx-auto" />
                    </div>
                    <div className="mt-4 flex items-center justify-center gap-3">
                      <Skeleton className="h-10 w-24" />
                      <Skeleton className="h-10 w-32" />
                    </div>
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
                    <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                      Capture a clear face photo. We'll upload it to Directus and attach to this application.
                    </p>
                  </div>
                </div>
              </div>

              {/* Single Camera Interface - match staff page */}
              <div className="max-w-md mx-auto">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium flex items-center gap-2">
                      <Camera className="h-5 w-5 text-[#fbac1b]" />
                      {capturedFace ? 'Photo Captured' : 'Face Capture'}
                    </h3>
                    <div className="text-xs text-gray-500">
                      {capturedFace ? '✅ Ready' : cameraActive ? '📹 Camera active' : '⏳ Initializing...'}
                    </div>
                  </div>

                  <div className="relative">
                    <div className="border-2 border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden bg-black shadow-lg">
                      {cameraError ? (
                        <div className="aspect-square flex flex-col items-center justify-center p-8 text-center bg-gray-100 dark:bg-gray-800">
                          <div className="text-red-500 mb-4">
                            <Camera className="h-16 w-16 mx-auto opacity-50" />
                          </div>
                          <p className="text-sm font-medium text-red-600 dark:text-red-400 mb-2">Camera Error</p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">{cameraError}</p>
                          <Button onClick={initializeCamera} size="sm" className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">Try Again</Button>
                        </div>
                      ) : capturedFace ? (
                        <div className="aspect-square flex items-center justify-center p-8 bg-gray-50 dark:bg-gray-900">
                          <div className="text-center">
                            <div className="relative inline-block mb-4">
                              <img src={capturedFace} alt="Captured face" className="w-48 h-48 rounded-full object-cover border-4 border-white shadow-xl" />
                              <div className="absolute -bottom-3 -right-3 bg-green-500 text-white rounded-full p-2 shadow-lg">
                                <CheckCircle className="h-5 w-5" />
                              </div>
                            </div>
                            <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-2">Photo captured successfully!</p>
                            <p className="text-xs text-gray-500">This photo will be saved with your student record</p>
                          </div>
                        </div>
                      ) : (
                        <div className="aspect-square relative">
                          <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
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
                  </div>

                  <div className="mt-6 flex justify-center">
                    {capturedFace ? (
                      <Button onClick={retakePhoto} variant="outline" className="px-8 py-3 border-2 border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black">
                        <Camera className="h-4 w-4 mr-2" />
                        Retake Photo
                      </Button>
                    ) : cameraActive ? (
                      <Button onClick={capturePhoto} className="px-8 py-3 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black shadow-lg">
                        <Camera className="h-5 w-5 mr-2" />
                        Capture Photo
                      </Button>
                    ) : (
                      <Button onClick={initializeCamera} className="px-8 py-3 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black shadow-lg">
                        <Camera className="h-4 w-4 mr-2" />
                        Start Camera
                      </Button>
                    )}
                  </div>

                  <div className="mt-4 text-center">
                    <p className="text-xs text-gray-500 flex items-center justify-center gap-1">
                      <span className="text-lg">💡</span>
                      {capturedFace ? 'Photo captured! You can retake if needed.' : 'Ensure good lighting and look directly at the camera'}
                    </p>
                  </div>
                </div>
              </div>

              {biometricCaptured && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <h4 className="font-medium text-green-900 dark:text-green-100">Face Image Saved</h4>
                      <p className="text-sm text-green-700 dark:text-green-300">The captured face has been uploaded and attached.</p>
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
                    disabled={(currentStep === 1 && !aadhaarVerified)}
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    className="bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!biometricCaptured || submitting}
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Creating Student Record...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Complete Registration
                      </>
                    )}
                  </Button>
                )}
              </>
            ) : (
              <div className="ml-auto flex items-center gap-3">
                <Button
                  className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                  onClick={() => {
                    // Reset wizard for another student
                    setCurrentStep(1)
                    setAadhaarVerified(false)
                    setBiometricCaptured(false)
                    setCapturedFace(null)
                    setUploadingFace(false)
                    setDirectusFileId(null)
                    setSelectedSchool(null)
                    setSchoolLoading(false)
                    setCheckingAadhaar(false)
                    setAadhaarValidationResult(null)
                    setSubmitted(false)
                    setSubmitting(false)
                    setSubmitError(null)
                    setFormData({
                      verificationMethod: "",
                      aadhaarNumber: "",
                      aadhaar_number: "",
                      aadhaarOtp: "",
                      aadhaarName: "",
                      aadhaarDOB: "",
                      aadhaarGender: "",
                      firstName: "",
                      lastName: "",
                      dateOfBirth: "",
                      gender: "",
                      bloodGroup: "",
                      religion: "",
                      caste: "",
                      category: "",
                      motherTongue: "",
                      admissionNumber: "",
                      class: "",
                      section: "",
                      rollNumber: "",
                      admissionDate: "",
                      schoolName: "",
                      school_id: "",
                      address: "",
                      city: "",
                      pincode: "",
                      fatherName: "",
                      fatherOccupation: "",
                      fatherContact: "",
                      fatherAadhaar: "",
                      motherName: "",
                      motherOccupation: "",
                      motherContact: "",
                      motherAadhaar: "",
                      guardianName: "",
                      guardianRelation: "",
                      guardianContact: "",
                      disabilities: [] as string[],
                      disabilityPercentage: "",
                      disabilityCertificate: "",
                      medicalConditions: "",
                      allergies: "",
                      medications: "",
                      emergencyContact: "",
                      facial_data: "",
                      documents: {
                        birthCertificate: null,
                        aadhaarCard: null,
                        disabilityCertificate: null,
                        medicalReports: null,
                        photograph: null,
                      },
                    })
                  }}
                >
                  Add Another Student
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
