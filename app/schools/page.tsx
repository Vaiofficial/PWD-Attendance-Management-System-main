"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Filter,
  Plus,
  MapPin,
  Users,
  Calendar,
  Phone,
  ExternalLink,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useSchools } from "@/hooks/useSchools"
import { useSchoolStats } from "@/hooks/useSchoolStats"
import { SchoolsPageSkeleton } from "@/components/skeletons/SchoolCardSkeleton"
import { useTranslations } from "next-intl"

// Custom debounce hook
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

export default function SchoolsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState("all")
  const debouncedSearch = useDebounce(searchQuery, 500)
  const t = useTranslations("Schools")

  const { schools, loading, error, meta, searchSchools, refresh, loadMore, hasMore } = useSchools()
  const { stats: globalStats, loading: statsLoading, refresh: refreshStats } = useSchoolStats()

  // Update search when debounced value changes (only if there's a search query)
  useEffect(() => {
    if (debouncedSearch) {
      searchSchools(debouncedSearch)
    }
  }, [debouncedSearch, searchSchools])

  // Filter schools by district (client-side filter for district)
  const filteredSchools = useMemo(() => {
    if (selectedDistrict === "all") {
      return schools
    }
    return schools.filter(school => school.district === selectedDistrict)
  }, [schools, selectedDistrict])

  // Get unique districts for filter dropdown
  const districts = useMemo(() => {
    const uniqueDistricts = [...new Set(schools.map(school => school.district))]
    return uniqueDistricts.filter(Boolean).sort()
  }, [schools])

  // Use global stats for KPIs (don't change during search) and local stats for display info
  const displayStats = useMemo(() => {
    const avgAttendance = schools.length > 0 
      ? (schools.reduce((sum, s) => sum + s.attendanceRate, 0) / schools.length).toFixed(1)
      : '0'
    
    return {
      // Use global stats for KPIs (these don't change during search)
      total: globalStats.total,
      active: globalStats.active,
      online: globalStats.online,
      attendance: `${globalStats.attendance}%`,
      // Use local data for display information
      loaded: schools.length,
      filtered: meta.filtered,
      currentAvgAttendance: `${avgAttendance}%`
    }
  }, [globalStats, schools, meta.filtered])

  if (loading && schools.length === 0) {
    return <SchoolsPageSkeleton />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t("title")}</h1>
            <p className="text-gray-600 dark:text-gray-400">{t("subtitle")}</p>
            {error && (
              <p className="text-red-600 dark:text-red-400 text-sm mt-2">
                {t("errorLoading")}: {error}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                refresh()
                refreshStats()
              }}
              disabled={loading || statsLoading}
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${(loading || statsLoading) ? 'animate-spin' : ''}`} />
              {t("refresh")}
            </Button>
            <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
              <Plus className="w-4 h-4 mr-2" />
              {t("addNewSchool")}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t("totalSchools")}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{displayStats.total}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-[#fbac1b] dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t("activeSchools")}</p>
                  <p className="text-2xl font-bold text-green-600">{displayStats.active}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t("devicesOnline")}</p>
                  <p className="text-2xl font-bold text-[#fbac1b]">{displayStats.online}</p>
                </div>
                <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/20 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[#fbac1b]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{t("avgAttendance")}</p>
                  <p className="text-2xl font-bold text-purple-600">{displayStats.attendance}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t("searchPlaceholder")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  <option value="all">{t("allDistricts")}</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black bg-transparent"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  {t("filter")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schools List */}
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{t("schoolsDirectory")}</span>
              {loading && (
                <RefreshCw className="w-4 h-4 animate-spin text-[#fbac1b]" />
              )}
            </CardTitle>
            <CardDescription>
              {t("showingSchools", { 
                loaded: filteredSchools.length, 
                total: displayStats.filtered 
              })}
              {searchQuery && ` matching "${searchQuery}"`}
              {selectedDistrict !== "all" && ` in ${selectedDistrict}`}
              {displayStats.total > 0 && ` (Total: ${displayStats.total} in database)`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredSchools.length === 0 && !loading ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">
                  {searchQuery || selectedDistrict !== "all" 
                    ? t("noSchoolsFound") 
                    : t("noSchoolsFound")}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSchools.map((school) => (
                <div
                  key={school.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{school.name}</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Code: {school.code} • {school.taluka}
                            {school.establishment_year && ` • Est. ${school.establishment_year}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={school.status === "Active" ? "default" : "secondary"}
                            className={
                              school.status === "Active" ? "bg-green-100 text-green-800 hover:bg-green-100" : ""
                            }
                          >
                            {school.status === "Active" ? t("active") : t("inactive")}
                          </Badge>
                          <Badge
                            variant={school.deviceStatus === "Online" ? "default" : "destructive"}
                            className={
                              school.deviceStatus === "Online" ? "bg-orange-100 text-[#fbac1b] hover:bg-orange-100" : ""
                            }
                          >
                            {school.deviceStatus === "Online" ? t("online") : t("offline")}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate">{school.address}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Users className="w-4 h-4" />
                          <span>{school.capacity || 'N/A'} {t("capacity")}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Phone className="w-4 h-4" />
                          <span className="truncate">{school.school_contact_number}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Calendar className="w-4 h-4" />
                          <span>{school.attendanceRate}% {t("attendance")}</span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>{t("principal")}: {school.principal_name}</span>
                        {school.principal_contact_number && (
                          <>
                            <span className="hidden sm:inline">•</span>
                            <span>{t("contact")}: {school.principal_contact_number}</span>
                          </>
                        )}
                        <span className="hidden sm:inline">•</span>
                        <span>{t("pincode")}: {school.pincode}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/schools/${school.school_id}`)
                        }}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        {t("view")}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/schools/${school.school_id}/edit`)
                        }}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        {t("edit")}
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            onClick={(e) => {
                              e.stopPropagation()
                              router.push(`/schools/${school.school_id}`)
                            }}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            {t("viewDetails")}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Users className="w-4 h-4 mr-2" />
                            {t("manageStudents")}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Calendar className="w-4 h-4 mr-2" />
                            {t("attendanceReport")}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            {t("deactivate")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
                ))}
              </div>
            )}
            
            {/* Pagination Controls */}
            {hasMore && (
              <div className="flex justify-center mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <Button 
                  onClick={loadMore}
                  disabled={loading}
                  variant="outline"
                  className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      {t("loading")}
                    </>
                  ) : (
                    t("loadMore", { loaded: displayStats.loaded, filtered: displayStats.filtered })
                  )}
                </Button>
              </div>
            )}
            
            {!hasMore && schools.length > 0 && (
              <div className="text-center mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  All {displayStats.filtered} schools loaded
                  {displayStats.total !== displayStats.filtered && ` (${displayStats.total} total in database)`}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
