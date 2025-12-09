"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  MapPin,
  School,
  Users,
  Smartphone,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Activity,
  BarChart3,
  FileText,
  Building2,
} from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

// Thane District Dummy Data
const THANE_DISTRICT_DATA = {
  name: "Thane",
  state: "Maharashtra",
  division: "Konkan",
  headquarters: "Thane",
  is_active: true,
  schools_count: 45,
  students_count: 12500,
  devices_count: 180,
  active_devices: 165,
  attendance_rate: 87.5,
  enrollment_rate: 92.3,
  device_uptime: 94.8,
  compliance_rate: 89.2,
  alerts_count: 7,
  male_population: 6500,
  female_population: 6000,
  population: 12500,
  disability_coordinator_name: "Dr. Rajesh Kumar",
  disability_coordinator_contact: "+91 98765 43210",
  lastSync: "2 hours ago",
  created_at: "2024-01-15",
  updated_at: "2024-10-03"
}

export default function DistrictDashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#fbac1b] mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading Thane District Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
              Thane District Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Comprehensive overview of Thane district's schools and attendance
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Reports
            </Button>
            <Button className="gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90">
              <Calendar className="h-4 w-4" />
              View Calendar
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Schools</p>
                  <p className="text-3xl font-bold mt-2">{THANE_DISTRICT_DATA.schools_count.toLocaleString()}</p>
                  <div className="flex items-center mt-2 text-sm text-green-600">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    <span>5% from last month</span>
                  </div>
                </div>
                <School className="h-12 w-12 text-[#fbac1b]" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
                  <p className="text-3xl font-bold mt-2">{THANE_DISTRICT_DATA.students_count.toLocaleString()}</p>
                  <div className="flex items-center mt-2 text-sm text-green-600">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    <span>3% from last month</span>
                  </div>
                </div>
                <Users className="h-12 w-12 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Attendance Rate</p>
                  <p className="text-3xl font-bold mt-2">{THANE_DISTRICT_DATA.attendance_rate}%</p>
                  <div className="flex items-center mt-2 text-sm text-red-600">
                    <TrendingDown className="h-4 w-4 mr-1" />
                    <span>2% from last week</span>
                  </div>
                </div>
                <Activity className="h-12 w-12 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Devices</p>
                  <p className="text-3xl font-bold mt-2">{THANE_DISTRICT_DATA.active_devices}/{THANE_DISTRICT_DATA.devices_count}</p>
                  <div className="flex items-center mt-2 text-sm text-green-600">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span>{THANE_DISTRICT_DATA.device_uptime}% uptime</span>
                  </div>
                </div>
                <Smartphone className="h-12 w-12 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schools">Schools</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="alerts">
              Alerts {THANE_DISTRICT_DATA.alerts_count > 0 && (
                <Badge className="ml-2 bg-red-500">{THANE_DISTRICT_DATA.alerts_count}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Key performance indicators for Thane district</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Attendance Rate</span>
                      <span className="font-medium">{THANE_DISTRICT_DATA.attendance_rate}%</span>
                    </div>
                    <Progress value={THANE_DISTRICT_DATA.attendance_rate} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Enrollment Rate</span>
                      <span className="font-medium">{THANE_DISTRICT_DATA.enrollment_rate}%</span>
                    </div>
                    <Progress value={THANE_DISTRICT_DATA.enrollment_rate} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Device Uptime</span>
                      <span className="font-medium">{THANE_DISTRICT_DATA.device_uptime}%</span>
                    </div>
                    <Progress value={THANE_DISTRICT_DATA.device_uptime} className="h-3" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>UIDAI Compliance</span>
                      <span className="font-medium">{THANE_DISTRICT_DATA.compliance_rate}%</span>
                    </div>
                    <Progress value={THANE_DISTRICT_DATA.compliance_rate} className="h-3" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest updates from Thane district</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { icon: CheckCircle, text: "5 schools completed daily attendance", time: "2 hours ago", color: "text-green-600" },
                      { icon: AlertTriangle, text: "Device maintenance needed in 3 schools", time: "4 hours ago", color: "text-yellow-600" },
                      { icon: School, text: "New school added to district", time: "1 day ago", color: "text-blue-600" },
                      { icon: Users, text: "350 new students enrolled", time: "2 days ago", color: "text-purple-600" },
                    ].map((activity, idx) => (
                      <div key={idx} className="flex items-start gap-3 pb-3 border-b last:border-0">
                        <activity.icon className={`h-5 w-5 ${activity.color} mt-0.5`} />
                        <div className="flex-1">
                          <p className="text-sm">{activity.text}</p>
                          <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* District Information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>District Information</CardTitle>
                  <CardDescription>Basic details about Thane district</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">State:</span>
                    <span className="font-medium">{THANE_DISTRICT_DATA.state}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Division:</span>
                    <span className="font-medium">{THANE_DISTRICT_DATA.division}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Headquarters:</span>
                    <span className="font-medium">{THANE_DISTRICT_DATA.headquarters}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status:</span>
                    <Badge className={THANE_DISTRICT_DATA.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {THANE_DISTRICT_DATA.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Disability Coordinator</CardTitle>
                  <CardDescription>Contact information for district coordinator</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Name:</span>
                    <span className="font-medium">{THANE_DISTRICT_DATA.disability_coordinator_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Contact:</span>
                    <span className="font-medium">{THANE_DISTRICT_DATA.disability_coordinator_contact}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Last Updated:</span>
                    <span className="font-medium">{THANE_DISTRICT_DATA.lastSync}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and operations for Thane district</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-24 flex flex-col gap-2" onClick={() => router.push('/schools')}>
                    <School className="h-8 w-8 text-[#fbac1b]" />
                    <span>View Schools</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2" onClick={() => router.push('/students')}>
                    <Users className="h-8 w-8 text-blue-600" />
                    <span>Manage Students</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2" onClick={() => router.push('/devices')}>
                    <Smartphone className="h-8 w-8 text-purple-600" />
                    <span>Device Status</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2" onClick={() => router.push('/analytics')}>
                    <BarChart3 className="h-8 w-8 text-green-600" />
                    <span>Analytics</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schools">
            <Card>
              <CardHeader>
                <CardTitle>Schools in Thane District</CardTitle>
                <CardDescription>List of all 45 schools under Thane district</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 text-[#fbac1b] mx-auto mb-4" />
                  <p className="text-gray-500">Schools list will be displayed here...</p>
                  <p className="text-sm text-gray-400 mt-2">Total: {THANE_DISTRICT_DATA.schools_count} schools</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance">
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>Detailed performance metrics and trends for Thane district</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-[#fbac1b] mx-auto mb-4" />
                  <p className="text-gray-500">Performance charts and analytics will be displayed here...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts">
            <Card>
              <CardHeader>
                <CardTitle>Active Alerts</CardTitle>
                <CardDescription>Notifications and alerts requiring attention in Thane district</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {THANE_DISTRICT_DATA.alerts_count > 0 ? (
                    Array.from({ length: THANE_DISTRICT_DATA.alerts_count }).map((_, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">Alert #{idx + 1}</p>
                          <p className="text-xs text-gray-600">Requires immediate attention</p>
                        </div>
                        <Button size="sm" variant="outline">View</Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
                      <p className="text-gray-600">No active alerts</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
