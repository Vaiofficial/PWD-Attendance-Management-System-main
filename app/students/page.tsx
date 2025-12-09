"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Search,
  Download,
  Plus,
  Eye,
  Edit,
  Users,
  Heart,
  Fingerprint,
  MapPin,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
} from "lucide-react"

import { useStudents, type Student } from "@/hooks/useStudents"
import { useStudentStats } from "@/hooks/useStudentStats"
import { StudentsPageSkeleton } from "@/components/students/StudentsPageSkeleton"

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

export default function StudentsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedClass, setSelectedClass] = useState("all")
  const [selectedSection, setSelectedSection] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [selectedSchool, setSelectedSchool] = useState("all")
  const [currentView, setCurrentView] = useState("table")
  const debouncedSearch = useDebounce(searchQuery, 500)

  const { students, loading, error, meta, searchStudents, filterStudents, refresh, loadMore, hasMore } = useStudents()
  
  // Ensure students is always an array
  const safeStudents = Array.isArray(students) ? students : []
  const { 
    stats: globalStats, 
    loading: statsLoading, 
    error: statsError, 
    retryCount,
    lastUpdateTime,
    refresh: refreshStats,
    retry: retryStats
  } = useStudentStats()
  
  // Lookup data
  const [classes, setClasses] = useState<Array<{ id: number; name: string }>>([])
  const [sections, setSections] = useState<Array<{ id: number; name: string }>>([])
  const [schools, setSchools] = useState<Array<{ id: number; school_name: string }>>([])
  const [filteredSchools, setFilteredSchools] = useState<Array<{ id: number; school_name: string }>>([])
  const [schoolSearchQuery, setSchoolSearchQuery] = useState("")
  const debouncedSchoolSearch = useDebounce(schoolSearchQuery, 300)

  // Update search when debounced value changes
  useEffect(() => {
    if (debouncedSearch) {
      searchStudents(debouncedSearch)
    } else {
      // If search is cleared, apply current filters
      filterStudents({
        class: selectedClass !== 'all' ? selectedClass : undefined,
        section: selectedSection !== 'all' ? selectedSection : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        school: selectedSchool !== 'all' ? selectedSchool : undefined,
      })
    }
  }, [debouncedSearch, searchStudents, filterStudents, selectedClass, selectedSection, selectedStatus, selectedSchool])

  // Filter students when filters change (but not search)
  useEffect(() => {
    if (!debouncedSearch) {
      filterStudents({
        class: selectedClass !== 'all' ? selectedClass : undefined,
        section: selectedSection !== 'all' ? selectedSection : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        school: selectedSchool !== 'all' ? selectedSchool : undefined,
      })
    }
  }, [selectedClass, selectedSection, selectedStatus, selectedSchool, filterStudents, debouncedSearch])

  // Filter schools based on search query
  useEffect(() => {
    console.log('🔍 School search effect triggered:')
    console.log(`   - Search query: "${debouncedSchoolSearch}"`)
    console.log(`   - Total schools: ${schools.length}`)
    
    if (debouncedSchoolSearch) {
      const filtered = schools.filter(school => 
        school.school_name.toLowerCase().includes(debouncedSchoolSearch.toLowerCase())
      )
      console.log(`   - Filtered schools: ${filtered.length}`)
      console.log(`   - Sample filtered results:`, filtered.slice(0, 3))
      setFilteredSchools(filtered)
    } else {
      console.log('   - No search query, showing all schools')
      setFilteredSchools(schools)
    }
  }, [schools, debouncedSchoolSearch])

  // Fetch lookup data for filters using separate API endpoints
  const fetchLookupData = async () => {
    try {
      console.log('🔍 Fetching filter data from separate API endpoints...')
      
      // Fetch all filter data in parallel using separate endpoints
      const [classesRes, sectionsRes, schoolsRes] = await Promise.all([
        fetch('/api/filters/classes', { cache: "no-store" }),
        fetch('/api/filters/sections', { cache: "no-store" }),
        fetch('/api/filters/schools', { cache: "no-store" })
      ])
      
      console.log('📡 API Response Status:')
      console.log(`   - Classes: ${classesRes.status} ${classesRes.statusText}`)
      console.log(`   - Sections: ${sectionsRes.status} ${sectionsRes.statusText}`)
      console.log(`   - Schools: ${schoolsRes.status} ${schoolsRes.statusText}`)
      
      // Process responses
      const [classesData, sectionsData, schoolsData] = await Promise.all([
        classesRes.json().catch((err) => {
          console.error('❌ Classes JSON parse error:', err)
          return { success: false, data: [] }
        }),
        sectionsRes.json().catch((err) => {
          console.error('❌ Sections JSON parse error:', err)
          return { success: false, data: [] }
        }),
        schoolsRes.json().catch((err) => {
          console.error('❌ Schools JSON parse error:', err)
          return { success: false, data: [] }
        })
      ])
      
      console.log('📊 Filter API Responses:')
      console.log('   - Classes:', classesData)
      console.log('   - Sections:', sectionsData)
      console.log('   - Schools:', schoolsData)
      
      // Set filter data
      const classesList = classesData.success ? classesData.data : []
      const sectionsList = sectionsData.success ? sectionsData.data : []
      let schoolsList = schoolsData.success ? schoolsData.data : []
      
      // If schools API failed but we have student data, extract schools from students
      if (schoolsList.length === 0) {
        console.log('🔄 Schools API failed, trying to extract from student data...')
        try {
          // Fetch some student data to extract schools
          const studentResponse = await fetch('/api/students?limit=100')
          const studentResult = await studentResponse.json()
          
          if (studentResult.success && studentResult.data && studentResult.data.length > 0) {
            console.log('📊 Extracting schools from student data...')
            console.log('📋 Sample student data:', studentResult.data[0])
            console.log('🔍 Student keys:', Object.keys(studentResult.data[0]))
            
            // Check for different possible school field names
            const student = studentResult.data[0]
            console.log('🏫 School-related fields:')
            console.log('   - schoolname:', student.schoolname)
            console.log('   - school:', student.school)
            console.log('   - school_id:', student.school_id)
            console.log('   - school_name:', student.school_name)
            
            const uniqueSchools = new Map()
            studentResult.data.forEach((student: any) => {
              // Try different possible field structures
              if (student.schoolname && student.schoolname.id) {
                uniqueSchools.set(student.schoolname.id, {
                  id: student.schoolname.id,
                  school_name: student.schoolname.school_name
                })
              } else if (student.school && student.school.id) {
                uniqueSchools.set(student.school.id, {
                  id: student.school.id,
                  school_name: student.school.school_name || student.school.name
                })
              } else if (student.school_id) {
                uniqueSchools.set(student.school_id, {
                  id: student.school_id,
                  school_name: student.school_name || `School ${student.school_id}`
                })
              }
            })
            
            schoolsList = Array.from(uniqueSchools.values())
            console.log('✅ Extracted schools from student data:', schoolsList.length)
            if (schoolsList.length > 0) {
              console.log('📋 Sample extracted schools:', schoolsList.slice(0, 3))
            }
          }
        } catch (extractError) {
          console.error('❌ Failed to extract schools from student data:', extractError)
        }
      }
      
      setClasses(classesList)
      setSections(sectionsList)
      setSchools(schoolsList)
      setFilteredSchools(schoolsList)
      
      console.log('✅ Filter data loaded successfully:')
      console.log(`   - Classes: ${classesList.length}`)
      console.log(`   - Sections: ${sectionsList.length}`)
      console.log(`   - Schools: ${schoolsList.length}`)
      
      // Log sample data for debugging
      if (schoolsList.length > 0) {
        console.log('📊 Sample schools:', schoolsList.slice(0, 3))
      }
      
    } catch (err) {
      console.error('💥 Failed to fetch lookup data:', err)
      console.error('💥 Error details:', {
        message: err instanceof Error ? err.message : 'Unknown error',
        stack: err instanceof Error ? err.stack : 'No stack trace'
      })
    }
  }

  // Initial load
  useEffect(() => {
    fetchLookupData()
  }, [])

  // Scroll-based loading disabled - using button instead
  // useEffect(() => {
  //   let timeoutId: NodeJS.Timeout
  //   
  //   const handleScroll = () => {
  //     // Clear previous timeout
  //     if (timeoutId) {
  //       clearTimeout(timeoutId)
  //     }
  //     
  //     // Throttle scroll events
  //     timeoutId = setTimeout(() => {
  //       const scrollPosition = window.innerHeight + document.documentElement.scrollTop
  //       const documentHeight = document.documentElement.offsetHeight
  //       const threshold = 500 // Load more when 500px from bottom
  //       
  //       if (scrollPosition >= documentHeight - threshold) {
  //         if (hasMore && !loading) {
  //           console.log('🔄 Loading more students on scroll...', { 
  //             scrollPosition, 
  //             documentHeight, 
  //             threshold,
  //             hasMore,
  //             loading 
  //           })
  //           loadMore()
  //         }
  //       }
  //     }, 100) // Throttle to 100ms
  //   }

  //   window.addEventListener('scroll', handleScroll, { passive: true })
  //   return () => {
  //     window.removeEventListener('scroll', handleScroll)
  //     if (timeoutId) {
  //       clearTimeout(timeoutId)
  //     }
  //   }
  // }, [hasMore, loading, loadMore])

  // Use global stats for KPIs (don't change during search) and local stats for display info
  const displayStats = useMemo(() => {
    return {
      // Use global stats for KPIs (these don't change during search)
      total: globalStats.total,
      active: globalStats.active,
      pwd: globalStats.pwd,
      biometric: globalStats.biometric || 0,
      attendance: `${globalStats.attendance}%`,
      // Use local data for display information
      loaded: safeStudents.length,
      filtered: meta.filtered,
    }
  }, [globalStats, safeStudents, meta.filtered])

  if (loading && safeStudents.length === 0) {
    return <StudentsPageSkeleton />
  }

  // Helper functions
  const getStudentName = (student: Student) => `${student.first_name} ${student.last_name}`.trim()
  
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
  
  const getContactNumber = (student: Student) => {
    return student.father_contact || student.mother_contact || student.emergency_contact || "N/A"
  }
  
  const getAddress = (student: Student) => {
    return student.city ? `${student.city}, ${student.pincode}` : student.address || "N/A"
  }

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return <Badge className="bg-green-100 text-green-800">Active</Badge>
    } else {
      return <Badge className="bg-red-100 text-red-800">Inactive</Badge>
    }
  }

  const getAttendanceBadge = (percentage: number) => {
    if (percentage >= 90) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>
    if (percentage >= 75) return <Badge className="bg-blue-100 text-blue-800">Good</Badge>
    if (percentage >= 60) return <Badge className="bg-yellow-100 text-yellow-800">Average</Badge>
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>
  }

  // Loading component
  const LoadingCard = () => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-6 w-16" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8 w-full max-w-7xl pb-16">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">Students Management</h1>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mt-2">Manage student records, attendance, and information</p>
            </div>
            <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black text-sm sm:text-base">
              <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              <span className="hidden sm:inline">Add New Student</span>
              <span className="sm:hidden">Add Student</span>
            </Button>
          </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Error Alert */}
        {statsError && (
          <Alert className={`mb-6 ${statsError.isServiceUnavailable ? 'border-orange-200 bg-orange-50' : 'border-red-200 bg-red-50'}`}>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className={statsError.isServiceUnavailable ? 'text-orange-800' : 'text-red-800'}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{statsError.message}</p>
                  {lastUpdateTime && (
                    <p className="text-sm mt-1 opacity-75">
                      Last updated: {lastUpdateTime}
                    </p>
                  )}
                </div>
                {statsError.isRetryable && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={retryStats}
                    disabled={statsLoading}
                    className="ml-4"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${statsLoading ? 'animate-spin' : ''}`} />
                    {statsLoading ? 'Retrying...' : 'Retry'}
                  </Button>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      displayStats.total.toLocaleString()
                    )}
                  </div>
                </div>
                {statsLoading && (
                  <RefreshCw className="h-4 w-4 text-gray-400 animate-spin" />
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Students</p>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      displayStats.active.toLocaleString()
                    )}
                  </div>
                </div>
                {statsLoading && (
                  <RefreshCw className="h-4 w-4 text-gray-400 animate-spin" />
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
                  <Fingerprint className="h-6 w-6 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Biometric Enrolled</p>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      displayStats.biometric.toLocaleString()
                    )}
                  </div>
                </div>
                {statsLoading && (
                  <RefreshCw className="h-4 w-4 text-gray-400 animate-spin" />
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/20 rounded-lg">
                  <Calendar className="h-6 w-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Attendance</p>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      displayStats.attendance
                    )}
                  </div>
                </div>
                {statsLoading && (
                  <RefreshCw className="h-4 w-4 text-gray-400 animate-spin" />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by name, student ID, or Aadhaar number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <Select value={selectedSchool} onValueChange={setSelectedSchool}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="School" />
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2">
                    <Input
                      placeholder="Search schools..."
                      value={schoolSearchQuery}
                      onChange={(e) => setSchoolSearchQuery(e.target.value)}
                      className="h-8 mb-2"
                    />
                  </div>
                  <SelectItem value="all">All Schools</SelectItem>
                  {filteredSchools.length > 0 ? (
                    filteredSchools.map((school) => (
                      <SelectItem key={school.id} value={school.id.toString()}>
                        {school.school_name}
                      </SelectItem>
                    ))
                  ) : schoolSearchQuery ? (
                    <SelectItem value="no-results" disabled>
                      No schools found
                    </SelectItem>
                  ) : (
                    <SelectItem value="loading" disabled>
                      Loading schools...
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id.toString()}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedSection} onValueChange={setSelectedSection}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {sections.map((section) => (
                    <SelectItem key={section.id} value={section.id.toString()}>
                      {section.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => {
                console.log('🔄 Manual refresh triggered')
                fetchLookupData()
              }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Filters
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Students List */}
      <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <span>Students Directory</span>
              {loading && (
                <RefreshCw className="w-4 h-4 animate-spin text-[#fbac1b]" />
              )}
            </CardTitle>
            <Tabs value={currentView} onValueChange={setCurrentView}>
              <TabsList>
                <TabsTrigger value="grid">Grid View</TabsTrigger>
                <TabsTrigger value="table">Table View</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <CardDescription>
            Showing {safeStudents.length} of {displayStats.total} students
            {searchQuery && ` matching "${searchQuery}"`}
            {selectedClass !== "all" && ` in ${classes.find(c => c.id.toString() === selectedClass)?.name || selectedClass}`}
            {selectedSection !== "all" && ` section ${sections.find(s => s.id.toString() === selectedSection)?.name || selectedSection}`}
            {selectedSchool !== "all" && ` from ${schools.find(s => s.id.toString() === selectedSchool)?.school_name || selectedSchool}`}
            {hasMore && ` • Click "Load More" to see more students`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            currentView === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <LoadingCard key={i} />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium w-72">Student</th>
                      <th className="text-left p-4 font-medium w-32">Class</th>
                      <th className="text-left p-4 font-medium">Contact</th>
                      <th className="text-left p-4 font-medium w-80">School</th>
                      <th className="text-left p-4 font-medium w-32">Biometric</th>
                      <th className="text-left p-4 font-medium w-24">Status</th>
                      <th className="text-left p-4 font-medium w-24">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="space-y-2 flex-1">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-28" />
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-16" />
                            <Skeleton className="h-3 w-12" />
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-8" />
                            <Skeleton className="h-6 w-12" />
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <Skeleton className="h-4 w-4 rounded-full" />
                            <Skeleton className="h-3 w-16" />
                          </div>
                        </td>
                        <td className="p-4">
                          <Skeleton className="h-6 w-16 rounded-md" />
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : safeStudents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No students found matching your criteria</p>
            </div>
          ) : currentView === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {safeStudents.map((student) => (
                <Card key={student.student_id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={student.facial_data ? `/api/directus/assets/${student.facial_data}` : "/placeholder.svg"} alt={getStudentName(student)} />
                        <AvatarFallback>
                          {getStudentName(student)
                            .split(" ")
                            .map((n) => n[0])
                            .join("").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{getStudentName(student)}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {student.class?.name || 'N/A'} {student.section?.name ? `- ${student.section.name}` : ''} • Roll: {student.roll_number || 'N/A'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">ID: STU{student.student_id.toString().padStart(3, '0')}</p>
                      </div>
                      {getStatusBadge(student.is_active)}
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{getContactNumber(student)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{getAddress(student)}</span>
                      </div>
                      {hasDisability(student) && (
                        <div className="flex items-center gap-2 text-sm">
                          <Heart className="h-4 w-4 text-purple-500" />
                          <span className="text-purple-600 dark:text-purple-400">
                            {getStudentDisabilities(student).join(", ")}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <div className="text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">School: </span>
                        <span className="font-medium">{student.schoolname?.school_name || 'N/A'}</span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        School ID: {student.schoolname?.id || 'N/A'} • Student ID: {student.student_id}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {student.facial_data ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span className="text-xs">Biometric OK</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600">
                            <XCircle className="h-4 w-4" />
                            <span className="text-xs">Pending</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => router.push(`/students/${student.student_id}`)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => router.push(`/students/${student.student_id}/edit`)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium w-72">Student</th>
                    <th className="text-left p-4 font-medium w-32">Class</th>
                    <th className="text-left p-4 font-medium">Contact</th>
                    <th className="text-left p-4 font-medium w-80">School</th>
                    <th className="text-left p-4 font-medium w-32">Biometric</th>
                    <th className="text-left p-4 font-medium w-24">Status</th>
                    <th className="text-left p-4 font-medium w-24">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {safeStudents.map((student) => (
                    <tr key={student.student_id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={student.facial_data ? `/api/directus/assets/${student.facial_data}` : "/placeholder.svg"} alt={getStudentName(student)} />
                            <AvatarFallback className="text-xs">
                              {getStudentName(student)
                                .split(" ")
                                .map((n) => n[0])
                                .join("").toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white text-base">{getStudentName(student)}</p>
                            <p className="text-xs text-gray-500 font-mono">{student.udid_code || `UUID-${student.student_id.toString().padStart(6, '0')}`}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <div className="font-medium text-sm">
                            {student.class?.name || 'N/A'}{student.section?.name ? ` - ${student.section.name}` : ''}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">Roll: {student.roll_number || 'N/A'}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="text-sm">{getContactNumber(student)}</p>
                        <p className="text-xs text-gray-500">{getAddress(student)}</p>
                      </td>
                      <td className="p-4">
                        <div>
                          <div className="font-medium text-sm">{student.schoolname?.school_name || 'N/A'}</div>
                          {student.schoolname?.id && (
                            <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                              ID: {student.schoolname.id}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        {student.facial_data ? (
                          <div className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span className="text-sm">Enrolled</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600">
                            <XCircle className="h-4 w-4" />
                            <span className="text-sm">Pending</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4">{getStatusBadge(student.is_active)}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => router.push(`/students/${student.student_id}`)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => router.push(`/students/${student.student_id}/edit`)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Load More Button */}
          {hasMore && safeStudents.length > 0 && (
            <div className="flex justify-center py-6 mt-6">
              {loading ? (
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span className="font-medium">Loading more students...</span>
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <Button
                    onClick={loadMore}
                    disabled={loading || !hasMore}
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Load More Students
                  </Button>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-3">
                    {safeStudents.length} of {meta.total} loaded
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* End of results indicator */}
          {!hasMore && safeStudents.length > 0 && (
            <div className="flex justify-center py-4">
              <div className="text-gray-400 text-sm">
                You've reached the end of the results • {safeStudents.length} students loaded
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </div>
  )
}
