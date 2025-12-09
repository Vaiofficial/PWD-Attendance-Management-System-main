"use client"

import { useMemo, useState } from "react"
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
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"

export interface SchoolUI {
  id: string | number
  name?: string
  code?: string
  district?: string
  address?: string
  principal?: string
  phone?: string
  email?: string
  students?: number
  staff?: number
  status?: string
  lastSync?: string
  deviceStatus?: string
  attendanceRate?: number
}

export function SchoolsClient({ schools }: { schools: SchoolUI[] }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState("all")

  const filteredSchools = useMemo(() => {
    const query = searchQuery.toLowerCase()
    return schools.filter((school) => {
      const matchesSearch =
        (school.name || "").toLowerCase().includes(query) ||
        (school.code || "").toLowerCase().includes(query)
      const matchesDistrict = selectedDistrict === "all" || school.district === selectedDistrict
      return matchesSearch && matchesDistrict
    })
  }, [schools, searchQuery, selectedDistrict])

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Schools Management</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage and monitor all registered schools</p>
          </div>
          <Link href="/schools/new">
            <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
              <Plus className="w-4 h-4 mr-2" />
              Add New School
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Schools</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{schools.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Schools</p>
                  <p className="text-2xl font-bold text-green-600">{schools.length}</p>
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
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Devices Online</p>
                  <p className="text-2xl font-bold text-[#fbac1b]">—</p>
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
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Attendance</p>
                  <p className="text-2xl font-bold text-purple-600">—</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search schools by name or code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black bg-transparent"
                  onClick={() => setSelectedDistrict("all")}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle>Schools Directory</CardTitle>
            <CardDescription>
              Showing {filteredSchools.length} of {schools.length} schools
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredSchools.map((school) => {
                const status = school.status || "Active"
                const deviceStatus = school.deviceStatus || "Online"
                return (
                  <div
                    key={school.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{school.name || '-'}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Code: {school.code || '-'} • {school.district || '-'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={status === "Active" ? "default" : "secondary"}
                              className={status === "Active" ? "bg-green-100 text-green-800 hover:bg-green-100" : ""}
                            >
                              {status}
                            </Badge>
                            <Badge
                              variant={deviceStatus === "Online" ? "default" : "destructive"}
                              className={deviceStatus === "Online" ? "bg-blue-100 text-blue-800 hover:bg-blue-100" : ""}
                            >
                              {deviceStatus}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <MapPin className="w-4 h-4" />
                            <span>{school.address || '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Users className="w-4 h-4" />
                            <span>{school.students != null ? `${school.students} Students` : '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Phone className="w-4 h-4" />
                            <span>{school.phone || '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Calendar className="w-4 h-4" />
                            <span>{school.attendanceRate != null ? `${school.attendanceRate}% Attendance` : '-'}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>Principal: {school.principal || '-'}</span>
                          <span>•</span>
                          <span>Last Sync: {school.lastSync || '-'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/schools/${school.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                        </Link>
                        <Link href={`/schools/${school.id}/edit`}>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </Button>
                        </Link>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/schools/${school.id}`}>
                                <span className="flex items-center">
                                  <ExternalLink className="w-4 h-4 mr-2" />
                                  View Details
                                </span>
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Users className="w-4 h-4 mr-2" />
                              Manage Students
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Calendar className="w-4 h-4 mr-2" />
                              Attendance Report
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="w-4 h-4 mr-2" />
                              Deactivate
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default SchoolsClient


