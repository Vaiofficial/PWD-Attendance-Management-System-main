"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  MapPin,
  School,
  Users,
  Smartphone,
  Search,
  Filter,
  Plus,
  Eye,
  Settings,
  AlertTriangle,
  CheckCircle,
  Loader2,
} from "lucide-react"
import { useState, useEffect} from "react"
import { useSearchParams } from "next/navigation"
import { useDistricts, District } from "@/hooks/useDistricts"
import { DistrictsPageSkeleton } from "@/components/districts/DistrictsPageSkeleton"

// Mock data for demo purposes - only for performance metrics that aren't available in APIs yet
const getMockStats = (district: District) => ({
  attendance: Math.floor(Math.random() * 20) + 80,
  enrollment: Math.floor(Math.random() * 15) + 85,
  deviceUptime: Math.floor(Math.random() * 15) + 85,
  alerts: Math.floor(Math.random() * 10),
  compliance: Math.floor(Math.random() * 15) + 85,
})


export default function DistrictsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null)
  const searchParams = useSearchParams()
  const districtIdParam = searchParams?.get('district_id')
  const districtId = districtIdParam ? parseInt(districtIdParam) : undefined
  const { districts, loading, error, searchDistricts, meta } = useDistricts({ districtId })

  // Handle search
  useEffect(() => {
    if (searchTerm) {
      const debounceTimer = setTimeout(() => {
        searchDistricts(searchTerm)
      }, 300)
      return () => clearTimeout(debounceTimer)
    } else {
      searchDistricts('')
    }
  }, [searchTerm, searchDistricts])


  if (loading && districts.length === 0) {
    return <DistrictsPageSkeleton />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8 w-full max-w-7xl">
          <Card className="text-center p-8">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Error Loading Districts</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">District Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Monitor and manage districts across the state</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button className="gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90">
            <Plus className="h-4 w-4" />
            Add District
          </Button>
        </div>
      </div>

      {/* Search and Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search districts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Districts</p>
                  <p className="text-2xl font-bold">{(districtId ? 1 : (meta?.total ?? districts.length)).toLocaleString()}</p>
                </div>
                <MapPin className="h-8 w-8 text-[#fbac1b]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Schools</p>
                  <p className="text-2xl font-bold">{
                    (meta?.totals?.schools ?? districts.reduce((sum, d) => sum + d.schools_count, 0)).toLocaleString()
                  }</p>
                </div>
                <School className="h-8 w-8 text-[#fbac1b]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
                  <p className="text-2xl font-bold">{
                    (meta?.totals?.students ?? districts.reduce((sum, d) => sum + d.students_count, 0)).toLocaleString()
                  }</p>
                </div>
                <Users className="h-8 w-8 text-[#fbac1b]" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Districts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {districts.map((district) => {
          const stats = getMockStats(district)
          return (
            <Card key={district.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-[#fbac1b]" />
                      {district.name}
                    </CardTitle>
                    <CardDescription>
                      {district.state} • {district.division}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={district.is_active ? "bg-green-100 text-green-800 border-green-200" : "bg-red-100 text-red-800 border-red-200"}>
                      {district.is_active ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                      <span className="ml-1">{district.is_active ? 'Active' : 'Inactive'}</span>
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-[#fbac1b]">{district.schools_count.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Schools</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {district.students_count.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">Students</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{district.devices_count.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Devices</p>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Attendance Rate</span>
                      <span className="font-medium">{stats.attendance}%</span>
                    </div>
                    <Progress value={stats.attendance} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Enrollment Rate</span>
                      <span className="font-medium">{stats.enrollment}%</span>
                    </div>
                    <Progress value={stats.enrollment} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Device Uptime</span>
                      <span className="font-medium">{stats.deviceUptime}%</span>
                    </div>
                    <Progress value={stats.deviceUptime} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>UIDAI Compliance</span>
                      <span className="font-medium">{stats.compliance}%</span>
                    </div>
                    <Progress value={stats.compliance} className="h-2" />
                  </div>
                </div>

                {/* Coordinator Info */}
                <div className="pt-3 border-t">
                  <p className="text-sm font-medium">
                    {district.disability_coordinator_name || 'No Coordinator Assigned'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {district.disability_coordinator_contact || 'No Contact Available'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Updated {district.lastSync}</p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => setSelectedDistrict(district)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* District Detail Modal/Panel would go here */}
      {selectedDistrict && (
        <Card className="fixed inset-4 z-50 overflow-auto bg-white dark:bg-gray-900 shadow-2xl">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl">{selectedDistrict.name} District Details</CardTitle>
              <Button variant="ghost" onClick={() => setSelectedDistrict(null)}>
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="demographics">Demographics</TabsTrigger>
                <TabsTrigger value="coordinator">Coordinator</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <MapPin className="h-8 w-8 text-[#fbac1b] mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDistrict.state}</p>
                      <p className="text-sm text-gray-500">State</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <School className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold">
                        {selectedDistrict.schools_count.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">Total Schools</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDistrict.students_count.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">Total Students</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Smartphone className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDistrict.devices_count.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">Total Devices</p>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <Card>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">District Information</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Division:</span>
                          <span>{selectedDistrict.division}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Headquarters:</span>
                          <span>{selectedDistrict.headquarters || 'Not specified'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Status:</span>
                          <Badge className={selectedDistrict.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {selectedDistrict.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2">Last Updated</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Created:</span>
                          <span>{new Date(selectedDistrict.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Updated:</span>
                          <span>{new Date(selectedDistrict.updated_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="demographics">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-4">Population Breakdown</h3>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Male Population</span>
                            <span>{selectedDistrict.male_population.toLocaleString()}</span>
                          </div>
                          <Progress 
                            value={selectedDistrict.population ? (selectedDistrict.male_population / selectedDistrict.population) * 100 : 0} 
                            className="h-2" 
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Female Population</span>
                            <span>{selectedDistrict.female_population.toLocaleString()}</span>
                          </div>
                          <Progress 
                            value={selectedDistrict.population ? (selectedDistrict.female_population / selectedDistrict.population) * 100 : 0} 
                            className="h-2" 
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="coordinator">
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-4">Disability Coordinator</h3>
                    {selectedDistrict.disability_coordinator_name ? (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Name:</span>
                          <span>{selectedDistrict.disability_coordinator_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Contact:</span>
                          <span>{selectedDistrict.disability_coordinator_contact || 'Not available'}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500">No disability coordinator assigned to this district.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="performance">
                <p className="text-gray-500">Performance analytics would be loaded here...</p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  )
}
