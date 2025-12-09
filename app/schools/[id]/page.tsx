"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  MapPin,
  Users,
  Calendar,
  Phone,
  Mail,
  Edit,
  Building,
  GraduationCap,
  Clock,
  Globe,
  User,
  Hash,
  RefreshCw,
  Award,
  Computer,
  Home,
  BookOpen,
  DollarSign,
  Shield,
  Briefcase,
  CheckCircle,
  FileText,
  School as SchoolIcon,
  Grid3X3,
  List,
  Trophy,
  TrendingUp,
  Search,
  Save,
  X,
  Pencil,
  AlertTriangle,
  CircleDot,
  Check,
  UserCircle,
} from "lucide-react"

interface School {
  [key: string]: any
}

const isAffirmative = (value: unknown): boolean => {
  if (typeof value === "string") {
    return value.toLowerCase() === "yes" || value.toLowerCase() === "true"
  }
  return Boolean(value)
}

const formatToggle = (value: unknown, truthyLabel: string, falsyLabel: string) => {
  return isAffirmative(value) ? truthyLabel : falsyLabel
}

const getBooleanStyling = (value: unknown, options: {
  truthyBg: string
  falsyBg: string
  truthyText: string
  falsyText: string
}) => {
  const affirmative = isAffirmative(value)
  return {
    bgColor: affirmative ? options.truthyBg : options.falsyBg,
    textColor: affirmative ? options.truthyText : options.falsyText
  }
}

const formatDateString = (value?: string | null) => {
  if (!value) return 'N/A'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// Field options mapping for dropdown selects
const FIELD_OPTIONS: { [key: string]: { label: string; value: string }[] } = {
  // Safety Parameters
  sdmp_developed: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  structural_safety_audit_conducted: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  non_structural_safety_audit_conducted: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  cctv_cameras_available: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  fire_extinguishers_installed: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  nodal_teacher_for_safety: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  regular_safety_training: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  disaster_management_in_curriculum: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  self_defense_grant_received: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  safety_guidelines_displayed: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  first_level_counselor_appointed: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  safety_audit_frequency: [
    { label: "Once", value: "Once" },
    { label: "Twice", value: "Twice" },
    { label: "Three times", value: "Three times" },
    { label: "Four times", value: "Four times" },
    { label: "More than four times a year", value: "More than four times a year" },
    { label: "None", value: "None" }
  ],
  teachers_photos_displayed: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  vidya_pravesh_adopted: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  students_attendance_method: [
    { label: "Attendance Register", value: "Attendance Register" },
    { label: "Electronically", value: "Electronically" },
    { label: "Biometric", value: "Biometric" }
  ],
  teachers_attendance_method: [
    { label: "Attendance Register", value: "Attendance Register" },
    { label: "Electronically", value: "Electronically" },
    { label: "Biometric", value: "Biometric" }
  ],
  youth_club_constituted: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  eco_club_constituted: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  teacher_id_cards_issued: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  sssa_self_certification_obtained: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  
  // School Profile
  location_type: [
    { label: "Rural", value: "Rural" },
    { label: "Urban", value: "Urban" }
  ],
  management_group: [
    { label: "State Government", value: "State Government" },
    { label: "Govt. Aided", value: "Govt. Aided" },
    { label: "Private Unaided", value: "Private Unaided" },
    { label: "Central Government", value: "Central Government" },
    { label: "Others", value: "Others" }
  ],
  administration_type: [
    { label: "Autonomous body under Ministry/Dept", value: "Autonomous body under Ministry/Dept" },
    { label: "PSU under Ministry/Dept", value: "PSU under Ministry/Dept" },
    { label: "Society under Ministry/Dept", value: "Society under Ministry/Dept" }
  ],
  school_classification: [
    { label: "Formal School", value: "Formal School" },
    { label: "Special School for CWSN", value: "Special School for CWSN" }
  ],
  special_school_type: [
    { label: "Visual impairments", value: "Visual impairments" },
    { label: "Hearing impairments", value: "Hearing impairments" },
    { label: "Motor impairments", value: "Motor impairments" },
    { label: "Cognitive impairments", value: "Cognitive impairments" },
    { label: "All Types", value: "All Types" },
    { label: "Others", value: "Others" }
  ],
  school_category_code: [
    { label: "Primary only (1-5)", value: "Primary only (1-5)" },
    { label: "Upper Primary (1-8)", value: "Upper Primary (1-8)" },
    { label: "Higher Secondary (1-12)", value: "Higher Secondary (1-12)" },
    { label: "Upper Primary only (6-8)", value: "Upper Primary only (6-8)" },
    { label: "Higher Secondary (6-12)", value: "Higher Secondary (6-12)" },
    { label: "Secondary (1-10)", value: "Secondary (1-10)" },
    { label: "Secondary (6-10)", value: "Secondary (6-10)" },
    { label: "Secondary only (9-10)", value: "Secondary only (9-10)" },
    { label: "Higher Secondary (9-12)", value: "Higher Secondary (9-12)" },
    { label: "Hr. Sec./Jr. College (11-12)", value: "Hr. Sec./Jr. College (11-12)" },
    { label: "Pre-Primary Only", value: "Pre-Primary Only" }
  ],
  school_type: [
    { label: "Boys", value: "Boys" },
    { label: "Girls", value: "Girls" },
    { label: "Co-Educational", value: "Co-Educational" }
  ],
  secondary_affiliation_board_type: [
    { label: "CBSE", value: "CBSE" },
    { label: "State Board", value: "State Board" },
    { label: "ICSE", value: "ICSE" },
    { label: "International Board", value: "International Board" },
    { label: "Madarsa Board", value: "Madarsa Board" },
    { label: "Sanskrit Board", value: "Sanskrit Board" },
    { label: "University Affiliated Board", value: "University Affiliated Board" }
  ],
  higher_secondary_affiliation_board_type: [
    { label: "CBSE", value: "CBSE" },
    { label: "State Board", value: "State Board" },
    { label: "ICSE", value: "ICSE" },
    { label: "International Board", value: "International Board" },
    { label: "Madarsa Board", value: "Madarsa Board" },
    { label: "Sanskrit Board", value: "Sanskrit Board" },
    { label: "University Affiliated Board", value: "University Affiliated Board" }
  ],
  primary_curriculum: [
    { label: "NCERT", value: "NCERT" },
    { label: "State", value: "State" },
    { label: "Others", value: "Others" }
  ],
  upper_primary_curriculum: [
    { label: "NCERT", value: "NCERT" },
    { label: "State", value: "State" },
    { label: "Others", value: "Others" }
  ],
  vocational_scheme_type: [
    { label: "Centrally Sponsored Scheme", value: "Centrally Sponsored Scheme" },
    { label: "State sponsored scheme", value: "State sponsored scheme" },
    { label: "NONE", value: "NONE" }
  ],
  residential_type: [
    { label: "Completely Residential", value: "Completely Residential" },
    { label: "Partially Residential", value: "Partially Residential" },
    { label: "Non-Residential", value: "Non-Residential" }
  ],
  residential_school_type: [
    { label: "Ashram (Govt.)", value: "Ashram (Govt.)" },
    { label: "Non-Ashram (Govt.)", value: "Non-Ashram (Govt.)" },
    { label: "Private", value: "Private" },
    { label: "Others", value: "Others" },
    { label: "KGBV", value: "KGBV" },
    { label: "Model School", value: "Model School" },
    { label: "Eklavya Model Residential School", value: "Eklavya Model Residential School" },
    { label: "Jawahar Navodaya Vidyalaya", value: "Jawahar Navodaya Vidyalaya" },
    { label: "Netaji Subhash Residential School", value: "Netaji Subhash Residential School" }
  ],
  sdmc_constituted: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Same as SMC", value: "Same as SMC" }
  ],
  
  // Vocational Education
  sector1_equipment_status: [
    { label: "Fully Equipped", value: "Fully Equipped" },
    { label: "Partially Equipped", value: "Partially Equipped" },
    { label: "Not Equipped", value: "Not Equipped" },
    { label: "Lab Not Available", value: "Lab Not Available" }
  ],
  sector1_separate_room: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  sector2_equipment_status: [
    { label: "Fully Equipped", value: "Fully Equipped" },
    { label: "Partially Equipped", value: "Partially Equipped" },
    { label: "Not Equipped", value: "Not Equipped" },
    { label: "Lab Not Available", value: "Lab Not Available" }
  ],
  sector2_separate_room: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  sector3_equipment_status: [
    { label: "Fully Equipped", value: "Fully Equipped" },
    { label: "Partially Equipped", value: "Partially Equipped" },
    { label: "Not Equipped", value: "Not Equipped" },
    { label: "Lab Not Available", value: "Lab Not Available" }
  ],
  sector3_separate_room: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  sector4_equipment_status: [
    { label: "Fully Equipped", value: "Fully Equipped" },
    { label: "Partially Equipped", value: "Partially Equipped" },
    { label: "Not Equipped", value: "Not Equipped" },
    { label: "Lab Not Available", value: "Lab Not Available" }
  ],
  sector4_separate_room: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" }
  ],
  
  // Physical Facilities
  school_building_status: [
    { label: "Private Owned", value: "Private Owned" },
    { label: "Rented", value: "Rented" },
    { label: "Government Owned", value: "Government Owned" },
    { label: "Government School in a Rent free building", value: "Government School in a Rent free building" },
    { label: "NO Building (Running in Open Place)", value: "NO Building (Running in Open Place)" },
    { label: "School Running in other Department Building", value: "School Running in other Department Building" }
  ],
  boundary_wall_type: [
    { label: "Pucca", value: "Pucca" },
    { label: "Pucca but broken", value: "Pucca but broken" },
    { label: "Barbed wire fencing", value: "Barbed wire fencing" },
    { label: "Hedges", value: "Hedges" },
    { label: "No boundary walls", value: "No boundary walls" },
    { label: "Others", value: "Others" },
    { label: "Partial", value: "Partial" },
    { label: "Under Construction", value: "Under Construction" }
  ],
  electricity_available: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  solar_panel_available: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  toilet_location: [
    { label: "Inside the School Building", value: "Inside the School Building" },
    { label: "Outside the Schools Building but in the School Premises", value: "Outside the Schools Building but in the School Premises" }
  ],
  incinerator_in_girls_toilet: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but Not Functional", value: "Yes, but Not Functional" }
  ],
  sanitary_pad_vending_machine: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not functional", value: "Yes, but not functional" },
    { label: "Not Available, Pads available with Class Teachers", value: "Not Available, Pads available with Class Teachers" }
  ],
  drinking_water_handpump: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  drinking_water_protected_well: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  drinking_water_unprotected_well: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  drinking_water_tap: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  drinking_water_bottled: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  water_purifier_available: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes, but not Functional", value: "Yes, but not Functional" }
  ],
  expansion_type: [
    { label: "Horizontal", value: "Horizontal" },
    { label: "Vertical", value: "Vertical" }
  ],
  deworming_tablets: [
    { label: "Complete (two doses)", value: "Complete (two doses)" },
    { label: "Partially (one dose)", value: "Partially (one dose)" },
    { label: "Not given", value: "Not given" }
  ],
  classroom_dustbins: [
    { label: "Yes and all", value: "Yes and all" },
    { label: "No", value: "No" },
    { label: "Yes but some", value: "Yes but some" }
  ],
  toilet_dustbins: [
    { label: "Yes and all", value: "Yes and all" },
    { label: "No", value: "No" },
    { label: "Yes but some", value: "Yes but some" }
  ],
  student_furniture_status: [
    { label: "Yes for all", value: "Yes for all" },
    { label: "Partial", value: "Partial" },
    { label: "No Furniture Available", value: "No Furniture Available" }
  ],
  special_educator_type: [
    { label: "Dedicated", value: "Dedicated" },
    { label: "At cluster level", value: "At cluster level" },
    { label: "No", value: "No" }
  ],
  av_pa_system: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes but not Functional", value: "Yes but not Functional" }
  ],
  science_kit: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes but not Functional", value: "Yes but not Functional" }
  ],
  maths_kit: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes but not Functional", value: "Yes but not Functional" }
  ],
  biometric_device: [
    { label: "Yes", value: "Yes" },
    { label: "No", value: "No" },
    { label: "Yes but not Functional", value: "Yes but not Functional" }
  ]
}

export default function SchoolViewPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const schoolId = params.id as string
  
  const [school, setSchool] = useState<School | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [students, setStudents] = useState<any[]>([])
  const [staff, setStaff] = useState<any[]>([])
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [loadingStaff, setLoadingStaff] = useState(false)
  const [boysCount, setBoysCount] = useState<number>(0)
  const [girlsCount, setGirlsCount] = useState<number>(0)
  const [loadingBoysCount, setLoadingBoysCount] = useState(false)
  const [loadingGirlsCount, setLoadingGirlsCount] = useState(false)
  const [profileViewMode, setProfileViewMode] = useState<'card' | 'table'>('card')
  const [certificationViewMode, setCertificationViewMode] = useState<'card' | 'table'>('card')
  const [facilitiesViewMode, setFacilitiesViewMode] = useState<'card' | 'table'>('card')
  const [digitalViewMode, setDigitalViewMode] = useState<'card' | 'table'>('card')
  const [financialViewMode, setFinancialViewMode] = useState<'card' | 'table'>('card')
  const [safetyViewMode, setSafetyViewMode] = useState<'card' | 'table'>('card')
  const [vocationalViewMode, setVocationalViewMode] = useState<'card' | 'table'>('card')
  const [recognitionViewMode, setRecognitionViewMode] = useState<'card' | 'table'>('card')
  const [rawViewMode, setRawViewMode] = useState<'card' | 'table'>('card')

  // Search and Edit states
  const [searchQuery, setSearchQuery] = useState('')
  const [isEditMode, setIsEditMode] = useState(false)
  const [editedData, setEditedData] = useState<any>({})
  const [isSaving, setIsSaving] = useState(false)
  const [searchMatchCounts, setSearchMatchCounts] = useState<any>({})
  const [activeTab, setActiveTab] = useState('dashboard')


  useEffect(() => {
    const fetchSchool = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`/api/schools/${schoolId}`)
        const data = await response.json()

        console.log('Fetched comprehensive school data:', data);
        
        if (data.success && data.data) {
          setSchool(data.data)
        } else {
          setError(data.message || 'School not found')
        }
      } catch (err) {
        console.error('Error fetching school:', err)
        setError('Failed to fetch school details')
      } finally {
        setLoading(false)
      }
    }

    if (schoolId) {
      fetchSchool()
    }
  }, [schoolId])

  // Handle tab query parameter from URL
  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  // Calculate search match counts per tab
  useEffect(() => {
    if (!school || !searchQuery.trim()) {
      setSearchMatchCounts({})
      return
    }

    const counts: any = {
      profile: searchFilter(school.school_profile) ? 1 : 0,
      certification: (searchFilter(school.school_certification) ? 1 : 0) + (searchFilter(school.school_recognition) ? 1 : 0),
      facilities: searchFilter(school.school_physical_facilities) ? 1 : 0,
      digital: searchFilter(school.school_digital_initiative) ? 1 : 0,
      financial: searchFilter(school.school_receipts_expenditure) ? 1 : 0,
      safety: searchFilter(school.school_saftey_parameter) ? 1 : 0,
      vocational: searchFilter(school.school_vocational_education) ? 1 : 0,
      recognition: searchFilter(school.school_recognition) ? 1 : 0,
    }

    setSearchMatchCounts(counts)

    // Auto-navigate to first tab with results
    const tabsWithResults = Object.entries(counts)
      .filter(([_, count]) => (count as number) > 0)
      .map(([tab, _]) => tab)
    
    if (tabsWithResults.length > 0) {
      // Switch to first tab with results
      setActiveTab(tabsWithResults[0])
    } else {
      // No results found, show toast
      toast.info('No Results Found', {
        description: `No matches found for "${searchQuery}"`,
        duration: 3000,
      })
    }
  }, [searchQuery, school])

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (Object.keys(editedData).length > 0) {
        e.preventDefault()
        e.returnValue = ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [editedData])

  // Helper function to display field value
  const displayValue = (value: any, fallback = 'N/A') => {
    if (value === null || value === undefined || value === '') return fallback
    if (typeof value === 'boolean') return value ? 'Yes' : 'No'
    if (typeof value === 'number') return value.toString()
    if (typeof value === 'string') return value
    if (Array.isArray(value)) {
      if (value.length === 0) return 'None'
      return value.map(item => {
        if (typeof item === 'object' && item !== null) {
          if (item.name) return item.name
          if (item.id) return item.id
          return JSON.stringify(item)
        }
        return String(item)
      }).join(', ')
    }
    if (typeof value === 'object') {
      // Handle objects by extracting meaningful values
      if (value.name && value.id) {
        return `${value.name} (ID: ${value.id})`
      }
      if (value.name) {
        return value.name
      }
      if (value.id) {
        return value.id
      }
      // For other objects, try to extract useful info or stringify
      if (value.title) return value.title
      if (value.description) return value.description
      if (value.code) return value.code
      // As last resort, stringify the object but limit length
      const str = JSON.stringify(value)
      return str.length > 100 ? str.substring(0, 100) + '...' : str
    }
    return String(value)
  }

  // Helper to format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value)
  }

  const fetchStudents = useCallback(async () => {
    try {
      setLoadingStudents(true)
      console.log('Fetching students for school:', schoolId)
      
      const response = await fetch(`/api/schools/${schoolId}/students`)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('Students API response:', data)
      
      if (data.success) {
        setStudents(data.data || [])
        console.log('Students loaded:', data.count)
      } else {
        console.error('Failed to fetch students:', data.message || data.error)
        setStudents([])
      }
    } catch (err) {
      console.error('Error fetching students:', err)
      console.error('Error details:', err instanceof Error ? err.message : 'Unknown error')
      setStudents([])
    } finally {
      setLoadingStudents(false)
    }
  }, [schoolId])

  useEffect(() => {
    if (activeTab === 'students' && students.length === 0 && !loadingStudents) {
      fetchStudents()
    }
  }, [activeTab, students.length, loadingStudents, fetchStudents])

  useEffect(() => {
    if (school && students.length === 0 && !loadingStudents) {
      fetchStudents()
    }
  }, [school, students.length, loadingStudents, fetchStudents])

  const fetchStaff = useCallback(async () => {
    try {
      setLoadingStaff(true)
      
      // Try the specific school staff endpoint first
      let response = await fetch(`/api/schools/${schoolId}/staff`)
      let data = await response.json()
      
      // If that fails, try the general staff API with school filter
      if (!data.success && response.status !== 401) {
        console.log('Trying fallback staff API...')
        response = await fetch(`/api/staff?school_id=${schoolId}`)
        data = await response.json()
      }
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      if (data.success) {
        setStaff(data.data)
        console.log('Staff loaded:', data.count || data.data?.length)
      } else {
        console.error('Failed to fetch staff:', data.message || data.error)
        // Show user-friendly error message
        if (data.message?.includes('Authentication expired')) {
          toast.error('Session Expired', {
            description: 'Please refresh the page and log in again.',
            duration: 5000,
          })
        } else {
          toast.error('Failed to Load Staff', {
            description: data.message || data.error || 'Unable to fetch staff data',
            duration: 3000,
          })
        }
      }
    } catch (err) {
      console.error('Error fetching staff:', err)
      toast.error('Network Error', {
        description: 'Unable to connect to the server. Please check your connection.',
        duration: 3000,
      })
    } finally {
      setLoadingStaff(false)
    }
  }, [schoolId])

  useEffect(() => {
    if (activeTab === 'staff' && staff.length === 0 && !loadingStaff) {
      fetchStaff()
    }
  }, [activeTab, staff.length, loadingStaff, fetchStaff])

  useEffect(() => {
    if (school && staff.length === 0 && !loadingStaff) {
      fetchStaff()
    }
  }, [school, staff.length, loadingStaff, fetchStaff])

  // Fetch Boys Count
  const fetchBoysCount = useCallback(async () => {
    try {
      setLoadingBoysCount(true)
      console.log('Fetching boys count for school:', schoolId)
      
      const response = await fetch(
        `/api/schools/${schoolId}/students/count?gender=Male`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('Boys count API response:', data)
      
      if (data.success) {
        setBoysCount(data.count || 0)
      } else {
        console.error('Failed to fetch boys count:', data.message || data.error)
        setBoysCount(0)
      }
    } catch (err) {
      console.error('Error fetching boys count:', err)
      setBoysCount(0)
    } finally {
      setLoadingBoysCount(false)
    }
  }, [schoolId])

  // Fetch Girls Count
  const fetchGirlsCount = useCallback(async () => {
    try {
      setLoadingGirlsCount(true)
      console.log('Fetching girls count for school:', schoolId)
      
      const response = await fetch(
        `/api/schools/${schoolId}/students/count?gender=Female`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('Girls count API response:', data)
      
      if (data.success) {
        setGirlsCount(data.count || 0)
      } else {
        console.error('Failed to fetch girls count:', data.message || data.error)
        setGirlsCount(0)
      }
    } catch (err) {
      console.error('Error fetching girls count:', err)
      setGirlsCount(0)
    } finally {
      setLoadingGirlsCount(false)
    }
  }, [schoolId])

  // Auto-fetch boys and girls counts when school is loaded
  useEffect(() => {
    if (school && !loadingBoysCount && boysCount === 0) {
      fetchBoysCount()
    }
  }, [school, loadingBoysCount, boysCount, fetchBoysCount])

  useEffect(() => {
    if (school && !loadingGirlsCount && girlsCount === 0) {
      fetchGirlsCount()
    }
  }, [school, loadingGirlsCount, girlsCount, fetchGirlsCount])

  const totalStudents = useMemo(() => {
    if (students.length > 0) return students.length
    const profileCount = school?.school_profile?.total_students
    const capacity = school?.capacity
    if (typeof profileCount === 'number') return profileCount
    if (typeof capacity === 'number') return capacity
    return 0
  }, [students.length, school?.school_profile?.total_students, school?.capacity])

  const totalStaff = useMemo(() => {
    if (staff.length > 0) return staff.length
    const profileStaff = school?.school_profile?.total_staff
    return typeof profileStaff === 'number' ? profileStaff : 0
  }, [staff.length, school?.school_profile?.total_staff])

  const deviceSummary = useMemo(() => {
    const list = Array.isArray(school?.devices) ? school!.devices : []
    const connected = list.filter(device => {
      if (typeof device !== 'object' || !device) return false
      if ('connection_status' in device && typeof device.connection_status === 'string') {
        return device.connection_status.toLowerCase() === 'online'
      }
      if ('status' in device) {
        return Boolean(device.status)
      }
      return false
    }).length
    return {
      total: list.length,
      connected
    }
  }, [school?.devices])

  const dashboardKpis = useMemo(() => {
    if (!school) return []

    const devices = Array.isArray(school.devices) ? school.devices : Array.isArray((school as any)?.Devices) ? (school as any).Devices : []
    const deviceTotal = devices.length
    const deviceConnected = devices.filter((device: any) => {
      if (!device) return false
      if (typeof device.connection_status === 'string') {
        return device.connection_status.toLowerCase() === 'online'
      }
      if (typeof device.status === 'boolean') {
        return device.status
      }
      return false
    }).length

    const cards: any[] = [
      {
        key: 'students',
        title: 'Total Students',
        value: totalStudents,
        icon: Users,
        bgColor: 'bg-gradient-to-br from-blue-100 to-blue-200',
        textColor: 'text-blue-900',
        subtitle: students.length === 0 && totalStudents > 0 ? 'From UDISE totals' : 'Enrolled students',
        isLoading: loadingStudents
      },
      {
        key: 'staff',
        title: 'Total Staff',
        value: totalStaff,
        icon: User,
        bgColor: 'bg-gradient-to-br from-purple-100 to-purple-200',
        textColor: 'text-purple-900',
        subtitle: staff.length === 0 && totalStaff > 0 ? 'From UDISE totals' : 'Teaching & non-teaching',
        isLoading: loadingStaff
      },
      {
        key: 'boys',
        title: 'Boys',
        value: boysCount,
        icon: UserCircle,
        bgColor: 'bg-gradient-to-br from-blue-100 to-blue-200',
        textColor: 'text-blue-900',
        subtitle: 'Male students enrolled',
        isLoading: loadingBoysCount
      },
      {
        key: 'girls',
        title: 'Girls',
        value: girlsCount,
        icon: UserCircle,
        bgColor: 'bg-gradient-to-br from-pink-100 to-pink-200',
        textColor: 'text-pink-900',
        subtitle: 'Female students enrolled',
        isLoading: loadingGirlsCount
      },
      {
        key: 'established',
        title: 'Established',
        value: school.establishment_year,
        icon: Calendar,
        bgColor: 'bg-gradient-to-br from-indigo-100 to-indigo-200',
        textColor: 'text-indigo-900',
        subtitle: `${new Date().getFullYear() - school.establishment_year} years ago`
      }
    ]

    if (school.school_physical_facilities) {
      cards.push({
        key: 'building-blocks',
        title: 'Building Blocks',
        value: school.school_physical_facilities.total_active_building_blocks || 0,
        icon: Home,
        bgColor: 'bg-gradient-to-br from-orange-100 to-orange-200',
        textColor: 'text-orange-900',
        subtitle: 'Active blocks'
      })
    }

    if (typeof school.capacity === 'number') {
      cards.push({
        key: 'capacity',
        title: 'Student Capacity',
        value: school.capacity,
        icon: Users,
        bgColor: 'bg-gradient-to-br from-cyan-100 to-cyan-200',
        textColor: 'text-cyan-900',
        subtitle: 'Total seats available'
      })
    }

    if (deviceTotal > 0) {
      cards.push({
        key: 'devices',
        title: 'Devices Connected',
        value: deviceConnected,
        icon: Computer,
        bgColor: 'bg-gradient-to-br from-teal-100 to-teal-200',
        textColor: 'text-teal-900',
        subtitle: `${deviceTotal} devices deployed`
      })
    }

    if (school.school_receipts_expenditure) {
      const receipts =
        (school.school_receipts_expenditure.composite_school_grant_receipt || 0) +
        (school.school_receipts_expenditure.library_grant_receipt || 0) +
        (school.school_receipts_expenditure.sports_grant_receipt || 0)

      cards.push({
        key: 'receipts',
        title: 'Total Receipts',
        value: formatCurrency(receipts),
        icon: DollarSign,
        bgColor: 'bg-gradient-to-br from-emerald-100 to-emerald-200',
        textColor: 'text-emerald-900',
        subtitle: 'Grants received'
      })

      cards.push({
        key: 'expenditure',
        title: 'Total Expenditure',
        value: formatCurrency(school.school_receipts_expenditure.total_annual_expenditure || 0),
        icon: DollarSign,
        bgColor: 'bg-gradient-to-br from-red-100 to-red-200',
        textColor: 'text-red-900',
        subtitle: 'Annual spending'
      })
    }

    if (school.school_vocational_education) {
      cards.push({
        key: 'industry-linkages',
        title: 'Industry Linkages',
        value: school.school_vocational_education.industry_linkages_count || 0,
        icon: Building,
        bgColor: 'bg-gradient-to-br from-pink-100 to-pink-200',
        textColor: 'text-pink-900',
        subtitle: 'Industry partnerships'
      })
    }

    if (school.school_certification?.last_registration_renewal_until) {
      cards.push({
        key: 'renewal-date',
        title: 'Renewal Date',
        value: formatDateString(school.school_certification.last_registration_renewal_until),
        icon: Calendar,
        bgColor: 'bg-gradient-to-br from-lime-100 to-lime-200',
        textColor: 'text-lime-900',
        subtitle: 'Certification valid till'
      })
    }

    if (school.school_saftey_parameter) {
      cards.push({
        key: 'cctv',
        title: 'CCTV Cameras',
        value: isAffirmative(school.school_saftey_parameter.cctv_cameras_available) ? 'Yes' : 'No',
        icon: Shield,
        bgColor: isAffirmative(school.school_saftey_parameter.cctv_cameras_available)
          ? 'bg-gradient-to-br from-green-100 to-green-200'
          : 'bg-gradient-to-br from-gray-100 to-gray-200',
        textColor: isAffirmative(school.school_saftey_parameter.cctv_cameras_available)
          ? 'text-green-900'
          : 'text-gray-900',
        subtitle: 'Security monitoring'
      })

      cards.push({
        key: 'fire-safety',
        title: 'Fire Safety',
        value: isAffirmative(school.school_saftey_parameter.fire_extinguishers_installed) ? 'Yes' : 'No',
        icon: Shield,
        bgColor: isAffirmative(school.school_saftey_parameter.fire_extinguishers_installed)
          ? 'bg-gradient-to-br from-green-100 to-green-200'
          : 'bg-gradient-to-br from-gray-100 to-gray-200',
        textColor: isAffirmative(school.school_saftey_parameter.fire_extinguishers_installed)
          ? 'text-green-900'
          : 'text-gray-900',
        subtitle: 'Fire extinguishers'
      })
    }

    return cards
  }, [school, totalStudents, students.length, totalStaff, staff.length, loadingStudents, loadingStaff, boysCount, girlsCount, loadingBoysCount, loadingGirlsCount, formatCurrency, formatDateString])

  // Search filter function
  const searchFilter = (data: any): boolean => {
    if (!searchQuery.trim()) return true
    
    const query = searchQuery.toLowerCase()
    const searchInObject = (obj: any): boolean => {
      if (obj === null || obj === undefined) return false
      
      if (typeof obj === 'string') {
        return obj.toLowerCase().includes(query)
      }
      
      if (typeof obj === 'number' || typeof obj === 'boolean') {
        return String(obj).toLowerCase().includes(query)
      }
      
      if (Array.isArray(obj)) {
        return obj.some(item => searchInObject(item))
      }
      
      if (typeof obj === 'object') {
        return Object.values(obj).some(value => searchInObject(value))
      }
      
      return false
    }
    
    return searchInObject(data)
  }

  // Save edited data
  const handleSave = async () => {
    if (!school || Object.keys(editedData).length === 0) return
    
    // Get modified section names for user feedback
    const modifiedSections = Object.keys(editedData).map(key => {
      const sectionNames: any = {
        'school_profile': 'Profile',
        'school_certification': 'Certification',
        'school_recognition': 'Recognition',
        'school_physical_facilities': 'Facilities',
        'school_digital_initiative': 'Digital',
        'school_receipts_expenditure': 'Financial',
        'school_saftey_parameter': 'Safety',
        'school_vocational_education': 'Vocational',
      }
      return sectionNames[key] || key
    })
    
    try {
      setIsSaving(true)
      const response = await fetch(`/api/schools/${schoolId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedData),
      })
      
      const data = await response.json()
      
      console.log('Save response:', data)
      
      if (data.success) {
        // Build updated school object with proper nested structure
        const updatedSchool = { ...school }
        
        // Update each nested section with the saved data
        Object.keys(editedData).forEach(sectionKey => {
          if (updatedSchool[sectionKey]) {
            updatedSchool[sectionKey] = {
              ...updatedSchool[sectionKey],
              ...editedData[sectionKey]
            }
          }
        })
        
        // Update local state with the merged data
        setSchool(updatedSchool)
        setEditedData({})
        setIsEditMode(false)
        
        // Show which sections were saved with toast
        const sectionsText = modifiedSections.join(', ')
        const successCount = data.updateResults?.filter((r: any) => r.success).length || 0
        const failedUpdates = data.updateResults?.filter((r: any) => !r.success && r.error) || []
        const skippedUpdates = data.updateResults?.filter((r: any) => !r.success && !r.error) || []
        
        toast.success('Changes Saved Successfully!', {
          description: `Modified sections: ${sectionsText}${successCount > 0 ? ` (${successCount} updated)` : ''}`,
          duration: 4000,
        })
        
        // Show warning only if there were actual errors (not just skipped updates)
        if (failedUpdates.length > 0) {
          console.error('=== FAILED UPDATES ===')
          failedUpdates.forEach((update: any) => {
            console.error(`Collection: ${update.collection}`)
            console.error(`Error: ${update.error}`)
            console.error(`Full details:`, update)
          })
          
          toast.warning('Some Updates Had Errors', {
            description: `${failedUpdates.length} section(s) could not be updated. Check console for details.`,
            duration: 5000,
          })
        }
        
        // Log skipped updates for debugging (but don't show user warning)
        if (skippedUpdates.length > 0) {
          console.info('=== SKIPPED UPDATES (no record found) ===')
          skippedUpdates.forEach((update: any) => {
            console.info(`Collection: ${update.collection}`)
            console.info(`Reason: ${update.reason}`)
            console.info(`Relationship type: ${update.relationshipType}`)
          })
        }
        
        // Log all update results for complete debugging
        if (data.updateResults && data.updateResults.length > 0) {
          console.log('=== ALL UPDATE RESULTS ===')
          console.table(data.updateResults)
        }
      } else {
        console.error('Save failed:', data)
        
        // Check if it's a permissions error
        const isPermissionError = data.message?.includes('permission') || 
                                  data.message?.includes('FORBIDDEN') ||
                                  data.details?.message?.includes('permission')
        
        toast.error('Failed to Save Changes', {
          description: isPermissionError 
            ? 'Permission denied. Please contact your administrator to update Directus permissions.'
            : (data.message || 'An unknown error occurred'),
          duration: isPermissionError ? 8000 : 5000,
        })
      }
    } catch (err) {
      console.error('Error saving school:', err)
      toast.error('Failed to Save Changes', {
        description: 'Please check your connection and try again.',
        duration: 5000,
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle field edit
  const handleFieldEdit = (section: string, field: string, value: any) => {
    setEditedData((prev: any) => ({
      ...prev,
      [section]: {
        ...(prev[section] || {}),
        [field]: value,
      },
    }))
  }

  // Cancel edit mode
  const handleCancelEdit = () => {
    if (Object.keys(editedData).length > 0) {
      const confirmCancel = window.confirm(
        '⚠️ You have unsaved changes!\n\nAre you sure you want to discard all changes?'
      )
      if (!confirmCancel) return
      
      toast.info('Changes Discarded', {
        description: 'All unsaved changes have been discarded.',
        duration: 3000,
      })
    }
    setEditedData({})
    setIsEditMode(false)
  }

  // Handle back navigation with unsaved changes check
  const handleBackNavigation = () => {
    if (Object.keys(editedData).length > 0) {
      const confirmLeave = window.confirm(
        '⚠️ You have unsaved changes!\n\nAre you sure you want to leave? All changes will be lost.'
      )
      if (!confirmLeave) return
    }
    router.back()
  }

  // Get edited tab names for visual indicators
  const getEditedTabs = () => {
    const tabs = new Set<string>()
    Object.keys(editedData).forEach(key => {
      const tabMapping: any = {
        'school_profile': 'profile',
        'school_certification': 'certification',
        'school_recognition': 'recognition',
        'school_physical_facilities': 'facilities',
        'school_digital_initiative': 'digital',
        'school_receipts_expenditure': 'financial',
        'school_saftey_parameter': 'safety',
        'school_vocational_education': 'vocational',
      }
      if (tabMapping[key]) {
        tabs.add(tabMapping[key])
      }
    })
    return tabs
  }

  // Helper function to check if KPI card matches search
  const kpiMatchesSearch = (title: string, value: any, subtitle: string): boolean => {
    if (!searchQuery.trim()) return true // Show all when no search
    
    const query = searchQuery.toLowerCase()
    
    // Check title
    if (title.toLowerCase().includes(query)) return true
    
    // Check value
    try {
      const valueStr = String(value || '').toLowerCase()
      if (valueStr.includes(query)) return true
    } catch (e) {
      // Ignore
    }
    
    // Check subtitle
    if (subtitle && subtitle.toLowerCase().includes(query)) return true
    
    return false
  }

  // KPI Card Component
  const KPICard = ({ 
    title, 
    value, 
    icon: Icon, 
    bgColor = "bg-gradient-to-br from-blue-500 to-blue-600",
    textColor = "text-white",
    subtitle = "",
    isLoading = false
  }: any) => {
    // Hide if doesn't match search
    if (!kpiMatchesSearch(title, value, subtitle)) {
      return null
    }

    return (
      <Card className={`${bgColor} ${textColor} border-0 shadow-lg hover:shadow-xl transition-shadow ${searchQuery.trim() ? 'ring-2 ring-[#fbac1b] ring-offset-2' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90 font-medium">{title}</p>
              {isLoading ? (
                <div className="flex items-center gap-1 mt-2">
                  <div className="w-16 h-8 bg-white/30 rounded animate-pulse"></div>
                  <div className="flex gap-1">
                    <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              ) : (
                <p className="text-3xl font-bold mt-2">{value}</p>
              )}
              {subtitle && <p className="text-xs opacity-80 mt-1">{subtitle}</p>}
            </div>
            <div className="bg-white/60 p-3 rounded-lg">
              <Icon className="w-8 h-8" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Helper function to render a data section
  const renderDataSection = (title: string, data: any, icon: any, sectionKey?: string) => {
    if (!data) return null
    
    const Icon = icon
    let entries = Object.entries(data).filter(([key, value]) => 
      key !== 'id' && key !== 'school' && key !== 'created_at' && key !== 'updated_at' && key !== 'date_created' && key !== 'date_updated'
    )
    
    if (entries.length === 0) return null

    // Apply search filter to individual fields
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      entries = entries.filter(([key, value]) => {
        // Search in field name
        if (key.toLowerCase().includes(query)) return true
        
        // Search in field value
        try {
          const valueStr = String(displayValue(value) || '').toLowerCase()
          return valueStr.includes(query)
        } catch (e) {
          return false
        }
      })
      
      // If no fields match, don't show the section
      if (entries.length === 0) return null
    }

    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className="w-5 h-5" />
            {title}
            {searchQuery.trim() && (
              <Badge variant="secondary" className="ml-2">
                {entries.length} result{entries.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {entries.map(([key, value]) => {
              const isEditing = isEditMode && sectionKey
              const editedValue = sectionKey ? editedData[sectionKey]?.[key] : undefined
              const currentValue = editedValue !== undefined ? editedValue : value
              const hasSelectOptions = FIELD_OPTIONS[key]
              
              return (
                <div key={key} className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg border-2 border-transparent hover:border-[#fbac1b] transition-colors">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  {key.replace(/_/g, ' ')}
                </label>
                  {isEditing && typeof value !== 'object' ? (
                    hasSelectOptions ? (
                      <Select
                        value={String(currentValue || '')}
                        onValueChange={(newValue) => sectionKey && handleFieldEdit(sectionKey, key, newValue)}
                      >
                        <SelectTrigger className="mt-1 text-sm">
                          <SelectValue placeholder="Select an option..." />
                        </SelectTrigger>
                        <SelectContent>
                          {hasSelectOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={currentValue}
                        onChange={(e) => sectionKey && handleFieldEdit(sectionKey, key, e.target.value)}
                        className="mt-1 text-sm"
                      />
                    )
                  ) : (
                <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                      {displayValue(currentValue)}
                </p>
                  )}
              </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Helper function to render data as table
  const renderDataTable = (title: string, data: any, icon: any) => {
    if (!data) return null
    
    const Icon = icon
    let entries = Object.entries(data).filter(([key, value]) => 
      key !== 'id' && key !== 'school' && key !== 'created_at' && key !== 'updated_at' && key !== 'date_created' && key !== 'date_updated'
    )
    
    if (entries.length === 0) return null

    // Apply search filter to individual rows
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      entries = entries.filter(([key, value]) => {
        // Search in field name
        if (key.toLowerCase().includes(query)) return true
        
        // Search in field value
        try {
          const valueStr = String(displayValue(value) || '').toLowerCase()
          return valueStr.includes(query)
        } catch (e) {
          return false
        }
      })
      
      // If no rows match, don't show the table
      if (entries.length === 0) return null
    }

    return (
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className="w-5 h-5" />
            {title}
            {searchQuery.trim() && (
              <Badge variant="secondary" className="ml-2">
                {entries.length} result{entries.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 dark:border-gray-700">
              <thead>
                <tr className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700">
                  <th className="border border-gray-200 dark:border-gray-700 px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-white">
                    Field
                  </th>
                  <th className="border border-gray-200 dark:border-gray-700 px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-white">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map(([key, value], index) => {
                  const displayVal = displayValue(value)
                  const query = searchQuery.toLowerCase()
                  const keyMatches = key.toLowerCase().includes(query)
                  let valueMatches = false
                  try {
                    valueMatches = String(displayVal || '').toLowerCase().includes(query)
                  } catch (e) {
                    valueMatches = false
                  }
                  
                  return (
                    <tr key={key} className={`${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900'} ${searchQuery.trim() ? 'hover:bg-[#fbac1b]/10' : ''}`}>
                      <td className={`border border-gray-200 dark:border-gray-700 px-4 py-3 text-sm font-medium ${keyMatches && searchQuery.trim() ? 'bg-[#fbac1b]/20 text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                        {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </td>
                      <td className={`border border-gray-200 dark:border-gray-700 px-4 py-3 text-sm ${valueMatches && searchQuery.trim() ? 'bg-[#fbac1b]/20 font-semibold text-gray-900 dark:text-white' : 'text-gray-900 dark:text-white'}`}>
                        {displayVal}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Reusable toggle component
  const ViewToggle = ({ viewMode, setViewMode, title }: { viewMode: 'card' | 'table', setViewMode: (mode: 'card' | 'table') => void, title: string }) => (
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
      <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        <Button
          variant={viewMode === 'card' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setViewMode('card')}
          className={viewMode === 'card' 
            ? 'bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black' 
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }
        >
          <Grid3X3 className="w-4 h-4 mr-2" />
          Cards
        </Button>
        <Button
          variant={viewMode === 'table' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setViewMode('table')}
          className={viewMode === 'table' 
            ? 'bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black' 
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }
        >
          <List className="w-4 h-4 mr-2" />
          Table
        </Button>
      </div>
    </div>
  )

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

  if (error || !school) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {error || 'School Not Found'}
              </h2>
              <Button onClick={() => router.back()} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button 
                onClick={handleBackNavigation}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{school.school_name}</h1>
              <p className="text-gray-600 dark:text-gray-400">Comprehensive School Information</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
              {isEditMode ? (
                <>
            <Button 
                    onClick={handleSave}
                    disabled={isSaving || Object.keys(editedData).length === 0}
                    className={`${Object.keys(editedData).length > 0 ? 'bg-green-600 hover:bg-green-700 animate-pulse' : 'bg-gray-400'} text-white`}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {isSaving ? 'Saving...' : Object.keys(editedData).length > 0 ? `Save Changes (${Object.keys(editedData).length})` : 'No Changes'}
                  </Button>
                  <Button 
                    onClick={handleCancelEdit}
                    variant="outline"
                    className="border-red-500 text-red-500 hover:bg-red-50"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => setIsEditMode(true)}
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
            >
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Mode
            </Button>
              )}
          </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search across all school data..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 py-2 w-full bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Edit Mode Banner with Modified Sections Counter */}
          {isEditMode && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-yellow-600 dark:text-yellow-500" />
                  <div>
                    <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-500">
                      Edit Mode Active
                      {Object.keys(editedData).length > 0 && (
                        <span className="ml-2 px-2 py-0.5 bg-yellow-200 dark:bg-yellow-800 rounded-full text-xs">
                          {Object.keys(editedData).length} section{Object.keys(editedData).length > 1 ? 's' : ''} modified
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-600">
                      You can now edit fields in the card view. Click "Save Changes" when done or "Cancel" to discard changes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Search Results Counter */}
          {searchQuery && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <p className="text-sm font-semibold text-blue-900 dark:text-blue-300">
                        Searching for: <span className="px-2 py-1 bg-blue-200 dark:bg-blue-800 rounded">{searchQuery}</span>
                      </p>
                      <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
                        {Object.values(searchMatchCounts).reduce((a: number, b: any) => a + b, 0) > 0 
                          ? `Found in ${Object.values(searchMatchCounts).filter((count: any) => count > 0).length} tab(s)`
                          : 'No results found'}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => setSearchQuery('')}
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-800 hover:bg-blue-100"
                  >
                    Clear Search
                  </Button>
                </div>
                
                {/* Quick Navigation to Result Tabs */}
                {Object.values(searchMatchCounts).reduce((a: number, b: any) => a + b, 0) > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-blue-700 dark:text-blue-400">Jump to:</span>
                    {Object.entries(searchMatchCounts).map(([tab, count]: [string, any]) => {
                      if (count > 0) {
                        const tabNames: any = {
                          profile: 'Profile',
                          certification: 'Certification',
                          facilities: 'Facilities',
                          digital: 'Digital',
                          financial: 'Financial',
                          safety: 'Safety',
                          vocational: 'Vocational',
                          recognition: 'Recognition',
                        }
                        return (
                          <Button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            size="sm"
                            variant={activeTab === tab ? "default" : "outline"}
                            className={activeTab === tab 
                              ? "bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black text-xs" 
                              : "text-xs border-blue-300 text-blue-700 hover:bg-blue-100"
                            }
                          >
                            {tabNames[tab]} ({count})
                          </Button>
                        )
                      }
                      return null
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Status Badges */}
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <Badge
            variant={school.status === "Active" ? "default" : "secondary"}
            className={school.status === "Active" ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}
          >
            {school.status}
          </Badge>
          <Badge variant="outline">ID: {school.school_id}</Badge>
          <Badge variant="outline">Code: {school.school_code}</Badge>
          {school.school_profile?.udise_code && (
            <Badge className="bg-amber-100 text-amber-800">
              UDISE: {school.school_profile.udise_code}
            </Badge>
          )}
          {school.school_profile?.district_name && (
            <Badge className="bg-teal-100 text-teal-800">
              District: {school.school_profile.district_name}
            </Badge>
          )}
          {school.school_category && (
            <Badge className="bg-blue-100 text-blue-800">
              {school.school_category.broad_category}
          </Badge>
          )}
          {school.school_type && (
            <Badge className="bg-purple-100 text-purple-800">
              {school.school_type.name}
          </Badge>
          )}
        </div>

        {/* Tabbed Interface */}
        <Tabs value={activeTab} defaultValue="dashboard" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 lg:grid-cols-13 gap-2 h-auto">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="students">
              <div className="flex items-center gap-1.5">
                <Users className="w-3 h-3" />
                Students
              </div>
            </TabsTrigger>
            <TabsTrigger value="staff">
              <div className="flex items-center gap-1.5">
                <User className="w-3 h-3" />
                Staff
              </div>
            </TabsTrigger>
            <TabsTrigger value="profile" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('profile') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Profile
                {searchMatchCounts.profile > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.profile}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="certification" className="relative">
              <div className="flex items-center gap-1.5">
                {(getEditedTabs().has('certification') || getEditedTabs().has('recognition')) && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Certification
                {searchMatchCounts.certification > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.certification}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="facilities" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('facilities') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Facilities
                {searchMatchCounts.facilities > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.facilities}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="digital" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('digital') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Digital
                {searchMatchCounts.digital > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.digital}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="financial" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('financial') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Financial
                {searchMatchCounts.financial > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.financial}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="safety" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('safety') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Safety
                {searchMatchCounts.safety > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.safety}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="vocational" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('vocational') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Vocational
                {searchMatchCounts.vocational > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.vocational}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="recognition" className="relative">
              <div className="flex items-center gap-1.5">
                {getEditedTabs().has('recognition') && (
                  <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                )}
                Recognition
                {searchMatchCounts.recognition > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#fbac1b] text-black rounded-full text-xs font-semibold">
                    {searchMatchCounts.recognition}
                  </span>
                )}
              </div>
            </TabsTrigger>
            <TabsTrigger value="raw">Raw Data</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab - KPIs Only */}
          <TabsContent value="dashboard" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {dashboardKpis.map((card) => (
                <KPICard
                  key={card.key}
                  title={card.title}
                  value={card.value}
                  icon={card.icon}
                  bgColor={card.bgColor}
                  textColor={card.textColor}
                  subtitle={card.subtitle}
                  isLoading={card.isLoading}
                />
              ))}
            </div>
          </TabsContent>

          {/* Overview Tab - Basic Information Cards */}
          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Basic Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">School Name</label>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{school.school_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">School Code</label>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">{school.school_code}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Establishment Year</label>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{school.establishment_year}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Capacity</label>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{school.capacity || 'Not specified'}</p>
                  </div>
                </div>
              </CardContent>
                </Card>

                {/* Location Information */}
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      Location & Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Address</label>
                        <p className="text-gray-900 dark:text-white">{school.address || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Pincode</label>
                        <p className="text-gray-900 dark:text-white">{school.pincode}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Coordinates</label>
                        <p className="text-gray-900 dark:text-white">{school.latitude}, {school.longitude}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">District</label>
                        <p className="text-gray-900 dark:text-white">{school.district}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Information */}
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Phone className="w-5 h-5" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">School Phone</label>
                        <p className="text-gray-900 dark:text-white">{school.school_contact_number}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">School Email</label>
                        <p className="text-gray-900 dark:text-white">{school.school_email}</p>
                      </div>
                      {school.school_website && (
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Website</label>
                          <p className="text-gray-900 dark:text-white">{school.school_website}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar Information */}
              <div className="space-y-6">
                {/* Principal Information */}
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      Principal Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Name</label>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">{school.principal_name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Contact</label>
                      <p className="text-gray-900 dark:text-white">{school.principal_contact_number}</p>
                    </div>
                    {school.principal_email && (
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Email</label>
                        <p className="text-gray-900 dark:text-white">{school.principal_email}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Category & Type */}
                {(school.school_category || school.school_type) && (
                  <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <SchoolIcon className="w-5 h-5" />
                        School Category & Type
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {school.school_category && (
                        <>
                          <div>
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</label>
                            <p className="text-gray-900 dark:text-white">{school.school_category.broad_category}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category Code</label>
                            <p className="text-gray-900 dark:text-white">{school.school_category.category_code}</p>
                          </div>
                        </>
                      )}
                      {school.school_type && (
                        <div>
                          <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Type</label>
                          <p className="text-gray-900 dark:text-white">{school.school_type.name}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* System Information */}
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      System Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Created</label>
                      <p className="text-gray-900 dark:text-white">{new Date(school.created_at).toLocaleString()}</p>
                    </div>
                    {school.updated_at && (
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Last Updated</label>
                        <p className="text-gray-900 dark:text-white">{new Date(school.updated_at).toLocaleString()}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* School Profile Tab */}
          <TabsContent value="profile" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={profileViewMode} 
              setViewMode={setProfileViewMode} 
              title="School Profile" 
            />

            {/* Conditional Rendering based on view mode */}
            {profileViewMode === 'card' 
              ? renderDataSection("School Profile", school.school_profile, FileText, "school_profile")
              : renderDataTable("School Profile", school.school_profile, FileText)
            }
          </TabsContent>

          {/* Certification Tab */}
          <TabsContent value="certification" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={certificationViewMode} 
              setViewMode={setCertificationViewMode} 
              title="Certification & Recognition" 
            />

            {/* Conditional Rendering based on view mode */}
            {certificationViewMode === 'card' ? (
              <>
                {/* Certification Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Organization"
                    value={school.school_certification?.name_of_organization || 'N/A'}
                    icon={Award}
                    bgColor="bg-gradient-to-br from-amber-100 to-amber-200"
                    textColor="text-amber-900"
                    subtitle="Certifying body"
                  />

                  <KPICard 
                    title="Approval Type"
                    value={school.school_certification?.approval_type || 'Not Available'}
                    icon={CheckCircle}
                    bgColor="bg-gradient-to-br from-green-100 to-green-200"
                    textColor="text-green-900"
                    subtitle="Certification status"
                  />

                  <KPICard 
                    title="Resident Status"
                    value={school.school_certification?.resident_status || 'N/A'}
                    icon={User}
                    bgColor="bg-gradient-to-br from-purple-100 to-purple-200"
                    textColor="text-purple-900"
                    subtitle="Residency"
                  />

                  <KPICard 
                    title="Facility Type"
                    value={school.school_certification?.type_of_facility || 'N/A'}
                    icon={Shield}
                    bgColor="bg-gradient-to-br from-orange-100 to-orange-200"
                    textColor="text-orange-900"
                    subtitle="Facility classification"
                  />
                </div>

                {/* Certification Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Certificate Number"
                    value={school.school_certification?.registration_certificate_number || 'N/A'}
                    icon={Hash}
                    bgColor="bg-gradient-to-br from-blue-100 to-blue-200"
                    textColor="text-blue-900"
                    subtitle="Reference ID"
                  />

                  <KPICard 
                    title="Certificate Date"
                    value={formatDateString(school.school_certification?.registration_certificate_date)}
                    icon={Clock}
                    bgColor="bg-gradient-to-br from-cyan-100 to-cyan-200"
                    textColor="text-cyan-900"
                    subtitle="Issued on"
                  />

                  <KPICard 
                    title="Renewal From"
                    value={formatDateString(school.school_certification?.last_registration_renewal_from)}
                    icon={Calendar}
                    bgColor="bg-gradient-to-br from-rose-100 to-rose-200"
                    textColor="text-rose-900"
                    subtitle="Renewal start"
                  />

                  <KPICard 
                    title="Renewal Until"
                    value={formatDateString(school.school_certification?.last_registration_renewal_until)}
                    icon={Calendar}
                    bgColor="bg-gradient-to-br from-pink-100 to-pink-200"
                    textColor="text-pink-900"
                    subtitle="Valid till"
                  />
                </div>

                {/* Capacity Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Resident Capacity"
                    value={school.school_certification?.acceptable_students_resident ?? 'N/A'}
                    icon={Users}
                    bgColor="bg-gradient-to-br from-lime-100 to-lime-200"
                    textColor="text-lime-900"
                    subtitle="Students (resident)"
                  />

                  <KPICard 
                    title="Non-Resident Capacity"
                    value={school.school_certification?.acceptable_students_non_resident ?? 'N/A'}
                    icon={Users}
                    bgColor="bg-gradient-to-br from-teal-100 to-teal-200"
                    textColor="text-teal-900"
                    subtitle="Students (non-resident)"
                  />

                  <KPICard 
                    title="Total Certified"
                    value={school.school_certification?.acceptable_students_total ?? 'N/A'}
                    icon={TrendingUp}
                    bgColor="bg-gradient-to-br from-indigo-100 to-indigo-200"
                    textColor="text-indigo-900"
                    subtitle="Total capacity"
                  />

                  <KPICard 
                    title="Recognition Year"
                    value={school.school_recognition?.recognition_year || 'N/A'}
                    icon={Trophy}
                    bgColor="bg-gradient-to-br from-yellow-100 to-yellow-200"
                    textColor="text-yellow-900"
                    subtitle="Latest recognition"
                  />
                </div>

                {/* Detailed Data Cards */}
                {renderDataSection("School Certification", school.school_certification, Award, "school_certification")}
                {renderDataSection("School Recognition", school.school_recognition, CheckCircle, "school_recognition")}
              </>
            ) : (
              <>
                {renderDataTable("School Certification", school.school_certification, Award)}
                {renderDataTable("School Recognition", school.school_recognition, CheckCircle)}
              </>
            )}
          </TabsContent>

          {/* Physical Facilities Tab */}
          <TabsContent value="facilities" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={facilitiesViewMode} 
              setViewMode={setFacilitiesViewMode} 
              title="Physical Facilities" 
            />
            {school.school_physical_facilities && (
              <>
                {facilitiesViewMode === 'card' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Building Blocks"
                    value={school.school_physical_facilities.total_active_building_blocks || 0}
                    icon={Building}
                    bgColor="bg-gradient-to-br from-blue-100 to-blue-200"
                    textColor="text-blue-900"
                    subtitle="Active blocks"
                  />
                  
                  <KPICard 
                    title="Pucca Buildings"
                    value={school.school_physical_facilities.pucca_building_blocks || 0}
                    icon={Home}
                    bgColor="bg-gradient-to-br from-green-100 to-green-200"
                    textColor="text-green-900"
                    subtitle="Permanent structure"
                  />

                  <KPICard 
                    title="Lab Rooms"
                    value={school.school_physical_facilities.total_lab_rooms || 0}
                    icon={GraduationCap}
                    bgColor="bg-gradient-to-br from-purple-100 to-purple-200"
                    textColor="text-purple-900"
                    subtitle="Laboratory facilities"
                  />

                  <KPICard 
                    title="Other Rooms"
                    value={school.school_physical_facilities.total_other_rooms || 0}
                    icon={Building}
                    bgColor="bg-gradient-to-br from-orange-100 to-orange-200"
                    textColor="text-orange-900"
                    subtitle="Staff & activity rooms"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Boys Toilets"
                    value={school.school_physical_facilities.boys_toilet_seats_functional || 0}
                    icon={Home}
                    bgColor="bg-gradient-to-br from-cyan-100 to-cyan-200"
                    textColor="text-cyan-900"
                    subtitle={`Of ${school.school_physical_facilities.boys_toilet_seats_total || 0} total`}
                  />
                  
                  <KPICard 
                    title="Girls Toilets"
                    value={school.school_physical_facilities.girls_toilet_seats_functional || 0}
                    icon={Home}
                    bgColor="bg-gradient-to-br from-pink-100 to-pink-200"
                    textColor="text-pink-900"
                    subtitle={`Of ${school.school_physical_facilities.girls_toilet_seats_total || 0} total`}
                  />

                  <KPICard 
                    title="Total Books"
                    value={school.school_physical_facilities.total_books || 0}
                    icon={BookOpen}
                    bgColor="bg-gradient-to-br from-indigo-100 to-indigo-200"
                    textColor="text-indigo-900"
                    subtitle="Library collection"
                  />

                  <KPICard 
                    title="Playground"
                    value={school.school_physical_facilities.has_playground ? 'Yes' : 'No'}
                    icon={Users}
                    bgColor={school.school_physical_facilities.has_playground 
                      ? "bg-gradient-to-br from-green-100 to-green-200"
                      : "bg-gradient-to-br from-gray-100 to-gray-200"}
                    textColor={school.school_physical_facilities.has_playground 
                      ? "text-green-900"
                      : "text-gray-900"}
                    subtitle={school.school_physical_facilities.playground_area ? `${school.school_physical_facilities.playground_area} sq.ft` : 'Area not specified'}
                  />
                </div>

                    {/* Detailed Data Cards */}
                    {renderDataSection("Complete Facilities Details", school.school_physical_facilities, Home, "school_physical_facilities")}
                  </>
                )}

                {facilitiesViewMode === 'table' && (
                  renderDataTable("Complete Facilities Details", school.school_physical_facilities, Home)
                )}
              </>
            )}
          </TabsContent>

          {/* Digital Initiative Tab */}
          <TabsContent value="digital" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={digitalViewMode} 
              setViewMode={setDigitalViewMode} 
              title="Digital Initiative" 
            />
            {school.school_digital_initiative && (
              <>
                {digitalViewMode === 'card' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Desktops"
                    value={school.school_digital_initiative.desktops_total || 0}
                    icon={Computer}
                    bgColor="bg-gradient-to-br from-blue-100 to-blue-200"
                    textColor="text-blue-900"
                    subtitle={`${school.school_digital_initiative.desktops_pedagogical || 0} pedagogical`}
                  />
                  
                  <KPICard 
                    title="Laptops"
                    value={school.school_digital_initiative.laptops_total || 0}
                    icon={Computer}
                    bgColor="bg-gradient-to-br from-purple-100 to-purple-200"
                    textColor="text-purple-900"
                    subtitle={`${school.school_digital_initiative.laptops_pedagogical || 0} pedagogical`}
                  />

                  <KPICard 
                    title="Tablets"
                    value={school.school_digital_initiative.tablets_total || 0}
                    icon={Computer}
                    bgColor="bg-gradient-to-br from-green-100 to-green-200"
                    textColor="text-green-900"
                    subtitle={`${school.school_digital_initiative.tablets_pedagogical || 0} pedagogical`}
                  />

                  <KPICard 
                    title="Digital Boards"
                    value={school.school_digital_initiative.digital_boards_total || 0}
                    icon={Computer}
                    bgColor="bg-gradient-to-br from-orange-100 to-orange-200"
                    textColor="text-orange-900"
                    subtitle={`${school.school_digital_initiative.digital_boards_pedagogical || 0} pedagogical`}
                  />
                </div>
                
                    {/* Detailed Data Cards */}
                    {renderDataSection("Digital Initiative Details", school.school_digital_initiative, Computer, "school_digital_initiative")}
                  </>
                )}

                {digitalViewMode === 'table' && (
                  renderDataTable("Digital Initiative Details", school.school_digital_initiative, Computer)
                )}
              </>
            )}
          </TabsContent>

          {/* Financial Tab */}
          <TabsContent value="financial" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={financialViewMode} 
              setViewMode={setFinancialViewMode} 
              title="Financial Information" 
            />
            {school.school_receipts_expenditure && (
              <>
                {financialViewMode === 'card' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Library Grant"
                    value={formatCurrency(school.school_receipts_expenditure.library_grant_receipt || 0)}
                    icon={BookOpen}
                    bgColor="bg-gradient-to-br from-blue-100 to-blue-200"
                    textColor="text-blue-900"
                    subtitle={`Spent: ${formatCurrency(school.school_receipts_expenditure.library_grant_expenditure || 0)}`}
                  />
                  
                  <KPICard 
                    title="Sports Grant"
                    value={formatCurrency(school.school_receipts_expenditure.sports_grant_receipt || 0)}
                    icon={Users}
                    bgColor="bg-gradient-to-br from-green-100 to-green-200"
                    textColor="text-green-900"
                    subtitle={`Spent: ${formatCurrency(school.school_receipts_expenditure.sports_grant_expenditure || 0)}`}
                  />

                  <KPICard 
                    title="Composite Grant"
                    value={formatCurrency(school.school_receipts_expenditure.composite_school_grant_receipt || 0)}
                    icon={Building}
                    bgColor="bg-gradient-to-br from-purple-100 to-purple-200"
                    textColor="text-purple-900"
                    subtitle={`Spent: ${formatCurrency(school.school_receipts_expenditure.composite_school_grant_expenditure || 0)}`}
                  />

                  <KPICard 
                    title="Total Annual"
                    value={formatCurrency(school.school_receipts_expenditure.total_annual_expenditure || 0)}
                    icon={DollarSign}
                    bgColor="bg-gradient-to-br from-red-100 to-red-200"
                    textColor="text-red-900"
                    subtitle="Total expenditure"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {school.school_receipts_expenditure.ngo_assistance_received && (
                    <Card className="bg-gradient-to-br from-cyan-100 to-cyan-200 text-cyan-900 border-0 shadow-lg">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Award className="w-5 h-5" />
                          NGO Assistance
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{school.school_receipts_expenditure.ngo_name}</p>
                        <p className="text-lg mt-2">{formatCurrency(school.school_receipts_expenditure.ngo_amount || 0)}</p>
                      </CardContent>
                    </Card>
                  )}

                  {school.school_receipts_expenditure.psu_assistance_received && (
                    <Card className="bg-gradient-to-br from-amber-100 to-amber-200 text-amber-900 border-0 shadow-lg">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Award className="w-5 h-5" />
                          PSU Assistance
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{school.school_receipts_expenditure.psu_name}</p>
                        <p className="text-lg mt-2">{formatCurrency(school.school_receipts_expenditure.psu_amount || 0)}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>

                    {/* Detailed Data Cards */}
                    {renderDataSection("Complete Financial Details", school.school_receipts_expenditure, DollarSign, "school_receipts_expenditure")}
                  </>
                )}

                {financialViewMode === 'table' && (
                  renderDataTable("Complete Financial Details", school.school_receipts_expenditure, DollarSign)
                )}
              </>
            )}
          </TabsContent>

          {/* Safety Tab */}
          <TabsContent value="safety" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={safetyViewMode} 
              setViewMode={setSafetyViewMode} 
              title="Safety Parameters" 
            />
            {school.school_saftey_parameter && (
              <>
                {safetyViewMode === 'card' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="SDMP Developed"
                    value={formatToggle(school.school_saftey_parameter.sdmp_developed, 'Yes', 'No')}
                    icon={Shield}
                    {...getBooleanStyling(school.school_saftey_parameter.sdmp_developed, {
                      truthyBg: "bg-gradient-to-br from-green-100 to-green-200",
                      falsyBg: "bg-gradient-to-br from-red-100 to-red-200",
                      truthyText: "text-green-900",
                      falsyText: "text-red-900"
                    })}
                    subtitle="Safety plan"
                  />
                  
                  <KPICard 
                    title="CCTV Cameras"
                    value={formatToggle(school.school_saftey_parameter.cctv_cameras_available, 'Available', 'Not Available')}
                    icon={Shield}
                    {...getBooleanStyling(school.school_saftey_parameter.cctv_cameras_available, {
                      truthyBg: "bg-gradient-to-br from-green-100 to-green-200",
                      falsyBg: "bg-gradient-to-br from-gray-100 to-gray-200",
                      truthyText: "text-green-900",
                      falsyText: "text-gray-900"
                    })}
                    subtitle="Security monitoring"
                  />

                  <KPICard 
                    title="Fire Safety"
                    value={formatToggle(school.school_saftey_parameter.fire_extinguishers_installed, 'Installed', 'Not Installed')}
                    icon={Shield}
                    {...getBooleanStyling(school.school_saftey_parameter.fire_extinguishers_installed, {
                      truthyBg: "bg-gradient-to-br from-green-100 to-green-200",
                      falsyBg: "bg-gradient-to-br from-red-100 to-red-200",
                      truthyText: "text-green-900",
                      falsyText: "text-red-900"
                    })}
                    subtitle="Fire extinguishers"
                  />

                  <KPICard 
                    title="Safety Training"
                    value={formatToggle(school.school_saftey_parameter.regular_safety_training, 'Regular', 'Not Regular')}
                    icon={Shield}
                    {...getBooleanStyling(school.school_saftey_parameter.regular_safety_training, {
                      truthyBg: "bg-gradient-to-br from-green-100 to-green-200",
                      falsyBg: "bg-gradient-to-br from-orange-100 to-orange-200",
                      truthyText: "text-green-900",
                      falsyText: "text-orange-900"
                    })}
                    subtitle="Staff & students"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(() => {
                    const { bgColor, textColor } = getBooleanStyling(school.school_saftey_parameter.structural_safety_audit_conducted, {
                      truthyBg: 'bg-gradient-to-br from-green-100 to-green-200',
                      falsyBg: 'bg-gradient-to-br from-gray-100 to-gray-200',
                      truthyText: 'text-green-900',
                      falsyText: 'text-gray-900'
                    })
                    return (
                      <Card className={`${bgColor} ${textColor} border-0 shadow-lg`}>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Building className="w-5 h-5" />
                            Structural Safety Audit
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-3xl font-bold">{formatToggle(school.school_saftey_parameter.structural_safety_audit_conducted, 'Conducted', 'Not Conducted')}</p>
                        </CardContent>
                      </Card>
                    )
                  })()}

                  {(() => {
                    const { bgColor, textColor } = getBooleanStyling(school.school_saftey_parameter.non_structural_safety_audit_conducted, {
                      truthyBg: 'bg-gradient-to-br from-blue-100 to-blue-200',
                      falsyBg: 'bg-gradient-to-br from-gray-100 to-gray-200',
                      truthyText: 'text-blue-900',
                      falsyText: 'text-gray-900'
                    })
                    return (
                      <Card className={`${bgColor} ${textColor} border-0 shadow-lg`}>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            Non-Structural Safety Audit
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-3xl font-bold">{formatToggle(school.school_saftey_parameter.non_structural_safety_audit_conducted, 'Conducted', 'Not Conducted')}</p>
                        </CardContent>
                      </Card>
                    )
                  })()}
                </div>

                    {/* Detailed Data Cards */}
                    {renderDataSection("Complete Safety Details", school.school_saftey_parameter, Shield, "school_saftey_parameter")}
                  </>
                )}

                {safetyViewMode === 'table' && (
                  renderDataTable("Complete Safety Details", school.school_saftey_parameter, Shield)
                )}
              </>
            )}
          </TabsContent>

          {/* Vocational Education Tab */}
          <TabsContent value="vocational" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={vocationalViewMode} 
              setViewMode={setVocationalViewMode} 
              title="Vocational Education" 
            />
            {school.school_vocational_education && (
              <>
                {vocationalViewMode === 'card' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Class 10 Enrolled"
                    value={school.school_vocational_education.class10_enrolled_vocational || 0}
                    icon={Users}
                    bgColor="bg-gradient-to-br from-blue-100 to-blue-200"
                    textColor="text-blue-900"
                    subtitle="Vocational students"
                  />
                  
                  <KPICard 
                    title="Class 12 Enrolled"
                    value={school.school_vocational_education.class12_enrolled_vocational || 0}
                    icon={Users}
                    bgColor="bg-gradient-to-br from-purple-100 to-purple-200"
                    textColor="text-purple-900"
                    subtitle="Vocational students"
                  />

                  <KPICard 
                    title="Industry Linkages"
                    value={school.school_vocational_education.industry_linkages_count || 0}
                    icon={Building}
                    bgColor="bg-gradient-to-br from-green-100 to-green-200"
                    textColor="text-green-900"
                    subtitle="Partnerships"
                  />

                  <KPICard 
                    title="Industry Visits"
                    value={school.school_vocational_education.industry_visits_count || 0}
                    icon={Briefcase}
                    bgColor="bg-gradient-to-br from-orange-100 to-orange-200"
                    textColor="text-orange-900"
                    subtitle="Field visits"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <KPICard 
                    title="Class 10 Certified"
                    value={school.school_vocational_education.class10_passed_certified_vocational || 0}
                    icon={Award}
                    bgColor="bg-gradient-to-br from-cyan-100 to-cyan-200"
                    textColor="text-cyan-900"
                    subtitle="Certified graduates"
                  />
                  
                  <KPICard 
                    title="Class 12 Certified"
                    value={school.school_vocational_education.class12_passed_certified_vocational || 0}
                    icon={Award}
                    bgColor="bg-gradient-to-br from-indigo-100 to-indigo-200"
                    textColor="text-indigo-900"
                    subtitle="Certified graduates"
                  />

                  <KPICard 
                    title="Self Employed"
                    value={
                      (school.school_vocational_education.class10_self_employed || 0) +
                      (school.school_vocational_education.class12_self_employed || 0)
                    }
                    icon={Briefcase}
                    bgColor="bg-gradient-to-br from-emerald-100 to-emerald-200"
                    textColor="text-emerald-900"
                    subtitle="Total self-employed"
                  />

                  <KPICard 
                    title="Apprenticeships"
                    value={
                      (school.school_vocational_education.class10_placed_apprenticeship || 0) +
                      (school.school_vocational_education.class12_placed_apprenticeship || 0)
                    }
                    icon={GraduationCap}
                    bgColor="bg-gradient-to-br from-pink-100 to-pink-200"
                    textColor="text-pink-900"
                    subtitle="Total placements"
                  />
                </div>

                    {/* Detailed Data Cards */}
                    {renderDataSection("Complete Vocational Details", school.school_vocational_education, Briefcase, "school_vocational_education")}
                  </>
                )}

                {vocationalViewMode === 'table' && (
                  renderDataTable("Complete Vocational Details", school.school_vocational_education, Briefcase)
                )}
              </>
            )}
          </TabsContent>

          {/* Recognition Tab */}
          <TabsContent value="recognition" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={recognitionViewMode} 
              setViewMode={setRecognitionViewMode} 
              title="School Recognition" 
            />
            {school.school_recognition && (
              <>
                {recognitionViewMode === 'card' && (
              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    School Recognition
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</label>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {school.school_recognition.broad_category}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Recognized</label>
                        <p className="text-gray-900 dark:text-white">
                          {school.school_recognition.recognized ? 'Yes' : 'No'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Recognition Year</label>
                        <p className="text-gray-900 dark:text-white">
                          {school.school_recognition.recognition_year}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
                )}

                {recognitionViewMode === 'card' && (
                  renderDataSection("Complete Recognition Details", school.school_recognition, Award, "school_recognition")
                )}

                {recognitionViewMode === 'table' && (
                  renderDataTable("School Recognition", school.school_recognition, Award)
                )}
              </>
            )}
          </TabsContent>

          {/* Raw Data Tab */}
          <TabsContent value="raw" className="mt-6 space-y-6">
            <ViewToggle 
              viewMode={rawViewMode} 
              setViewMode={setRawViewMode} 
              title="Raw Data" 
            />

            {rawViewMode === 'card' && (
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle>Raw Data (JSON)</CardTitle>
                <CardDescription>Complete school data in JSON format</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-lg overflow-auto max-h-[600px] text-xs">
                  {JSON.stringify(school, null, 2)}
                </pre>
              </CardContent>
            </Card>
            )}

            {rawViewMode === 'card' && (
              renderDataSection("Complete School Data", school, FileText)
            )}

            {rawViewMode === 'table' && (
              renderDataTable("Complete School Data", school, FileText)
            )}
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="mt-6 space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Users className="w-6 h-6" />
                Students
              </h2>
              <div className="flex gap-2">
                <Button
                  onClick={fetchStudents}
                  variant="outline"
                  size="sm"
                  disabled={loadingStudents}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loadingStudents ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>

            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Student List</span>
                  <Badge className="bg-orange-100 text-[#fbac1b]">
                    Total: {students.length}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  List of all students enrolled in this school
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingStudents ? (
                  <div className="space-y-4">
                    {/* Table header skeleton */}
                    <div className="grid grid-cols-7 gap-4 p-4 border-b">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                    {/* Student rows skeleton */}
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="grid grid-cols-7 gap-4 p-4 border-b">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-20" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <div className="flex gap-2">
                          <Skeleton className="h-6 w-24" />
                          <Skeleton className="h-6 w-12" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      No Students Found
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      There are currently no students enrolled in this school.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Student
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Class
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Admission No.
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Roll No.
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {students.map((student, index) => (
                          <tr 
                            key={student.id || student.student_id || index} 
                            className="hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-[#fbac1b] dark:text-orange-300 font-semibold">
                                  {(student.first_name || student.name || 'S').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900 dark:text-white">
                                    {student.first_name || student.name || 'N/A'} {student.last_name || ''}
                                  </div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    ID: {student.student_id || student.id || 'N/A'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                Class {student.class || 'N/A'}-{student.section || ''}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {student.father_contact || student.mother_contact || student.emergency_contact || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {student.admission_number || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {student.roll_number || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge className={student.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                                {student.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => router.push(`/students/${student.id ?? student.student_id}?schoolId=${schoolId}`)}
                                  className="cursor-pointer text-[#fbac1b] hover:text-[#e89b0a] hover:bg-orange-50 px-3 py-1 rounded text-sm font-medium transition-colors inline-block"
                                >
                                  View Details →
                                </button>
                                <button
                                  type="button"
                                  onClick={() => router.push(`/students/${student.id ?? student.student_id}?schoolId=${schoolId}`)}
                                  className="cursor-pointer text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-1 rounded text-xs font-medium transition-colors inline-block"
                                >
                                  Link
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff" className="mt-6 space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <User className="w-6 h-6" />
                Staff
              </h2>
              <Button
                onClick={fetchStaff}
                variant="outline"
                size="sm"
                disabled={loadingStaff}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loadingStaff ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Staff List</span>
                  <Badge className="bg-orange-100 text-[#fbac1b]">
                    Total: {staff.length}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  List of all teaching and non-teaching staff members
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingStaff ? (
                  <div className="space-y-4">
                    {/* Table header skeleton */}
                    <div className="grid grid-cols-7 gap-4 p-4 border-b">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                    {/* Staff rows skeleton */}
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="grid grid-cols-7 gap-4 p-4 border-b">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <div className="flex gap-2">
                          <Skeleton className="h-6 w-24" />
                          <Skeleton className="h-6 w-12" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : staff.length === 0 ? (
                  <div className="text-center py-12">
                    <User className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      No Staff Found
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      There are currently no staff members registered for this school.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Staff Member
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Designation
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Department
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Employee ID
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {staff.map((member, index) => (
                          <tr 
                            key={member.id || member.staff_id || member.employee_id || index} 
                            className="hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center text-[#fbac1b] dark:text-orange-300 font-semibold">
                                  {(member.first_name || member.name || 'S').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900 dark:text-white">
                                    {member.first_name || member.name || 'N/A'} {member.last_name || ''}
                                  </div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    {member.email || member.staff_email || ''}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {member.designation || member.position || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {member.department || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {member.contact || member.phone || member.mobile || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 dark:text-white">
                                {member.employee_id || member.staff_id || member.id || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge className={member.is_active || member.status === 'Active' ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                                {member.is_active || member.status === 'Active' ? 'Active' : 'Inactive'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => router.push(`/staff/${member.staff_id || member.employee_id || member.id}`)}
                                  className="cursor-pointer text-[#fbac1b] hover:text-[#e89b0a] hover:bg-orange-50 px-3 py-1 rounded text-sm font-medium transition-colors inline-block"
                                >
                                  View Details →
                                </button>
                                <button
                                  type="button"
                                  onClick={() => router.push(`/staff/${member.staff_id || member.employee_id || member.id}`)}
                                  className="cursor-pointer text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-1 rounded text-xs font-medium transition-colors inline-block"
                                >
                                  Link
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
