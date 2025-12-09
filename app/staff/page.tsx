"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Search,
  Filter,
  Eye,
  Edit,
  MoreVertical,
  Plus,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  RefreshCw,
  Users,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useStaff } from "@/hooks/useStaff"
import { useStaffStats } from "@/hooks/useStaffStats"
import { StaffPageSkeleton } from "@/components/staff/StaffPageSkeleton"
import type { Staff } from "@/hooks/useStaff"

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

export default function StaffPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSchool, setSelectedSchool] = useState("all")
  const debouncedSearch = useDebounce(searchQuery, 500)

  const { staff, loading, error, meta, searchStaff, filterStaff, refresh, loadMore, hasMore } = useStaff()
  const { stats: globalStats, loading: statsLoading, refresh: refreshStats } = useStaffStats()
  
  // Lookup data for filters
  const [schools, setSchools] = useState<Array<{ id: number; school_name: string }>>([])
  const [filteredSchools, setFilteredSchools] = useState<Array<{ id: number; school_name: string }>>([])
  const [schoolSearchQuery, setSchoolSearchQuery] = useState("")
  const debouncedSchoolSearch = useDebounce(schoolSearchQuery, 300)

  // Update search when debounced value changes
  useEffect(() => {
    if (debouncedSearch) {
      searchStaff(debouncedSearch)
    } else {
      // If search is cleared, apply current filters
      filterStaff({
        school_id: selectedSchool !== 'all' ? selectedSchool : undefined,
      })
    }
  }, [debouncedSearch, searchStaff, filterStaff, selectedSchool])

  // Filter staff when school filter changes (but not search)
  useEffect(() => {
    if (!debouncedSearch) {
      filterStaff({
        school_id: selectedSchool !== 'all' ? selectedSchool : undefined,
      })
    }
  }, [selectedSchool, filterStaff, debouncedSearch])

  // Filter schools based on search query
  useEffect(() => {
    if (debouncedSchoolSearch) {
      const filtered = schools.filter(school => 
        school.school_name.toLowerCase().includes(debouncedSchoolSearch.toLowerCase())
      )
      setFilteredSchools(filtered)
    } else {
      setFilteredSchools(schools)
    }
  }, [schools, debouncedSchoolSearch])

  // Fetch lookup data for filters
  const fetchLookupData = async () => {
    try {
      console.log('🔍 Fetching schools data for staff filters...')
      
      // Fetch schools data
      const schoolsRes = await fetch('/api/filters/schools', { cache: "no-store" })
      
      if (schoolsRes.ok) {
        const schoolsData = await schoolsRes.json()
        const schoolsList = schoolsData.success ? schoolsData.data : []
        setSchools(schoolsList)
        setFilteredSchools(schoolsList)
        console.log('✅ Schools data loaded:', schoolsList.length)
      }
    } catch (err) {
      console.error('💥 Failed to fetch schools data:', err)
    }
  }

  // Initial load
  useEffect(() => {
    fetchLookupData()
  }, [])

  // Scroll-based loading
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + document.documentElement.scrollTop
      const documentHeight = document.documentElement.offsetHeight
      const threshold = 500
      
      console.log('📜 Scroll event:', {
        scrollPosition,
        documentHeight,
        threshold,
        hasMore,
        loading,
        shouldLoad: scrollPosition >= documentHeight - threshold && hasMore && !loading
      })
      
      if (scrollPosition >= documentHeight - threshold) {
        if (hasMore && !loading) {
          console.log('🔄 Loading more staff on scroll...')
          loadMore()
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [hasMore, loading, loadMore])

  // Use global stats for KPIs (don't change during search) and local stats for display info
  const displayStats = useMemo(() => {
    console.log('📊 Staff page meta state:', {
      staffLength: staff.length,
      meta,
      hasMore,
      total: globalStats.total
    })
    return {
      // Use global stats for KPIs (these don't change during search)
      total: globalStats.total,
      active: globalStats.active,
      inactive: globalStats.inactive,
      departments: globalStats.departments,
      // Use local data for display information
      loaded: staff.length,
      filtered: meta.filtered,
    }
  }, [globalStats, staff, meta, hasMore])

  if (loading && staff.length === 0) {
    return <StaffPageSkeleton />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <div className="text-red-500 mb-4">
              <Users className="w-16 h-16 mx-auto" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Error Loading Staff
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <Button onClick={refresh} className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    )
  }

const safeTrim = (value?: string | null) => value?.trim?.() ?? ""

const getInitials = (member: {
  first_name?: string | null
  last_name?: string | null
  name?: string | null
}) => {
  const cleanedName = safeTrim(member.name)
  const [firstNameFromName = "", lastNameFromName = ""] = cleanedName.split(" ")

  const firstInitial = safeTrim(member.first_name)[0] ?? firstNameFromName[0] ?? "?"

  const lastInitial = safeTrim(member.last_name)[0] ?? lastNameFromName[0] ?? ""

  return `${firstInitial}${lastInitial}`.toUpperCase()
}

const formatDate = (value?: string | null) => {
  if (!value) return "N/A"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return date.toLocaleDateString()
}

const resolvePhoneNumber = (member: Staff) => {
  const phone = safeTrim(member.phone_number)
  if (phone) return phone
  const mobile = safeTrim(member.mobile_number)
  if (mobile) return mobile
  return "Not provided"
}

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl pb-16">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">Staff Management</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">Manage staff members and their information</p>
            </div>
            <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
              <Plus className="h-4 w-4 mr-2" />
              Add Staff
            </Button>
          </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Staff</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {displayStats.total.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                  <User className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Staff</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {displayStats.active.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                  <User className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Inactive Staff</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {displayStats.inactive.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/20 rounded-lg">
                  <Building className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Departments</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {displayStats.departments.toLocaleString()}
                  </p>
                </div>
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
                  placeholder="Search staff by name, role, or email..."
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
              <Button variant="outline" onClick={() => {
                console.log('🔄 Manual refresh triggered')
                fetchLookupData()
              }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Filters
              </Button>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Staff List */}
      <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <span>Staff Directory</span>
              {loading && (
                <RefreshCw className="w-4 h-4 animate-spin text-[#fbac1b]" />
              )}
            </CardTitle>
          </div>
          <CardDescription>
            Showing {staff.length} of {displayStats.total} staff members
            {searchQuery && ` matching "${searchQuery}"`}
            {selectedSchool !== "all" && ` from ${schools.find(s => s.id.toString() === selectedSchool)?.school_name || selectedSchool}`}
            {hasMore && ` • Scroll to load more`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {staff.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No staff members found matching your criteria</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {staff.map((member) => (
                <Card key={member.staff_id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="h-12 w-12 bg-gradient-to-br from-[#fbac1b] to-amber-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {getInitials(member)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{member.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {member.role} • ID: STF{member.staff_id.toString().padStart(3, '0')}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          School ID: {member.school_id ?? "N/A"}
                        </p>
                      </div>
                      <Badge
                        className={
                          member.is_active 
                            ? "bg-green-100 text-green-800" 
                            : "bg-red-100 text-red-800"
                        }
                      >
                        {member.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400 truncate">
                          {member.email || "Not provided"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{resolvePhoneNumber(member)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{member.city || "City not specified"}</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="text-sm mb-1">
                        <span className="text-gray-600 dark:text-gray-400">Qualification: </span>
                        <span className="font-medium">{member.qualification || "Not specified"}</span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        DOB: {formatDate(member.date_of_birth)}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => router.push(`/staff/${member.staff_id}`)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => router.push(`/staff/${member.staff_id}/edit`)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          
          {/* Loading indicator for scroll-based loading */}
          {staff.length > 0 && (
            <div className="flex flex-col items-center py-4 mt-6 gap-4">
              {loading ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Loading more staff members...</span>
                </div>
              ) : hasMore ? (
                <div className="text-center">
                  <div className="text-gray-400 text-sm mb-2">
                    Scroll down to load more staff • {staff.length} of {meta.total} loaded
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      console.log('🔄 Manual load more triggered')
                      loadMore()
                    }}
                    disabled={loading}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Load More Staff
                  </Button>
                </div>
              ) : (
                <div className="text-gray-400 text-sm">
                  You've reached the end of the results • {staff.length} staff members loaded
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  )
}