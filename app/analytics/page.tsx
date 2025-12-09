"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DateRangeFilter, DateRange, DateRangePreset } from "@/components/ui/date-range-filter"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  Users,
  School,
  Clock,
  Award,
  AlertTriangle,
  CheckCircle,
  Download,
  Filter,
} from "lucide-react"

const attendanceData = [
  { month: "Jan", attendance: 85, target: 90 },
  { month: "Feb", attendance: 88, target: 90 },
  { month: "Mar", attendance: 92, target: 90 },
  { month: "Apr", attendance: 87, target: 90 },
  { month: "May", attendance: 91, target: 90 },
  { month: "Jun", attendance: 89, target: 90 },
]

const schoolPerformanceData = [
  { name: "Excellent (>95%)", value: 25, color: "#22c55e" },
  { name: "Good (85-95%)", value: 45, color: "#fbac1b" },
  { name: "Average (75-85%)", value: 20, color: "#f59e0b" },
  { name: "Below Average (<75%)", value: 10, color: "#ef4444" },
]

const districtComparisonData = [
  { district: "Mumbai", attendance: 92, enrollment: 98, devices: 95 },
  { district: "Pune", attendance: 89, enrollment: 96, devices: 92 },
  { district: "Nashik", attendance: 87, enrollment: 94, devices: 88 },
  { district: "Nagpur", attendance: 85, enrollment: 92, devices: 85 },
  { district: "Aurangabad", attendance: 83, enrollment: 90, devices: 82 },
]

const realTimeData = [
  { time: "09:00", active: 1200, present: 1150 },
  { time: "10:00", active: 1250, present: 1200 },
  { time: "11:00", active: 1300, present: 1280 },
  { time: "12:00", active: 1280, present: 1250 },
  { time: "13:00", active: 1200, present: 1180 },
  { time: "14:00", active: 1150, present: 1120 },
]

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState("attendance")
  
  // Separate date ranges for each tab - will be set by the filter components
  const [attendanceDateRange, setAttendanceDateRange] = useState<DateRange>({ 
    from: undefined, 
    to: undefined 
  })
  const [performanceDateRange, setPerformanceDateRange] = useState<DateRange>({ 
    from: undefined, 
    to: undefined 
  })
  const [districtDateRange, setDistrictDateRange] = useState<DateRange>({ 
    from: undefined, 
    to: undefined 
  })
  const [realtimeDateRange, setRealtimeDateRange] = useState<DateRange>({ 
    from: undefined, 
    to: undefined 
  })

  const [attendancePreset, setAttendancePreset] = useState<DateRangePreset>("thisMonth")
  const [performancePreset, setPerformancePreset] = useState<DateRangePreset>("thisWeek")
  const [districtPreset, setDistrictPreset] = useState<DateRangePreset>("thisQuarter")
  const [realtimePreset, setRealtimePreset] = useState<DateRangePreset>("today")

  const handleAttendanceDateRangeChange = (range: DateRange, preset: DateRangePreset) => {
    setAttendanceDateRange(range)
    setAttendancePreset(preset)
  }

  const handlePerformanceDateRangeChange = (range: DateRange, preset: DateRangePreset) => {
    setPerformanceDateRange(range)
    setPerformancePreset(preset)
  }

  const handleDistrictDateRangeChange = (range: DateRange, preset: DateRangePreset) => {
    setDistrictDateRange(range)
    setDistrictPreset(preset)
  }

  const handleRealtimeDateRangeChange = (range: DateRange, preset: DateRangePreset) => {
    setRealtimeDateRange(range)
    setRealtimePreset(preset)
  }

  // Filter data based on respective date ranges
  const filteredAttendanceData = useMemo(() => {
    // In a real app, you would filter the data based on the date range
    // For demo purposes, we'll return the same data
    return attendanceData
  }, [attendanceDateRange])

  const filteredSchoolPerformanceData = useMemo(() => {
    return schoolPerformanceData
  }, [performanceDateRange])

  const filteredDistrictComparisonData = useMemo(() => {
    return districtComparisonData
  }, [districtDateRange])

  const filteredRealTimeData = useMemo(() => {
    return realTimeData
  }, [realtimeDateRange])

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex gap-3">
          <Button className="gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
            <Users className="h-4 w-4 text-[#fbac1b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89.2%</div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +2.1% from last month
            </div>
            <Progress value={89.2} className="mt-3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Schools</CardTitle>
            <School className="h-4 w-4 text-[#fbac1b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +15 new schools
            </div>
            <div className="text-xs text-gray-500 mt-1">98.5% operational</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Device Uptime</CardTitle>
            <CheckCircle className="h-4 w-4 text-[#fbac1b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">96.8%</div>
            <div className="flex items-center text-xs text-red-600 mt-1">
              <TrendingDown className="h-3 w-3 mr-1" />
              -0.5% from last week
            </div>
            <div className="text-xs text-gray-500 mt-1">2,456 devices online</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Award className="h-4 w-4 text-[#fbac1b]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.5%</div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +1.2% improvement
            </div>
            <Badge variant="secondary" className="mt-2 text-xs">
              UIDAI Compliant
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Tabs defaultValue="attendance" className="space-y-6" onValueChange={setActiveTab}>
        <div className="flex justify-between items-center">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl">
            <TabsTrigger value="attendance">Attendance Trends</TabsTrigger>
            <TabsTrigger value="performance">School Performance</TabsTrigger>
            <TabsTrigger value="districts">District Comparison</TabsTrigger>
            <TabsTrigger value="realtime">Real-time Data</TabsTrigger>
          </TabsList>
          
          {/* Tab-specific Date Range Filter */}
          <div className="ml-4">
            {activeTab === "attendance" && (
              <DateRangeFilter 
                onDateRangeChange={handleAttendanceDateRangeChange}
                className="w-64"
              />
            )}
            {activeTab === "performance" && (
              <DateRangeFilter 
                onDateRangeChange={handlePerformanceDateRangeChange}
                className="w-64"
              />
            )}
            {activeTab === "districts" && (
              <DateRangeFilter 
                onDateRangeChange={handleDistrictDateRangeChange}
                className="w-64"
              />
            )}
            {activeTab === "realtime" && (
              <DateRangeFilter 
                onDateRangeChange={handleRealtimeDateRangeChange}
                className="w-64"
              />
            )}
          </div>
        </div>

        <TabsContent value="attendance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Attendance vs Target</CardTitle>
              <CardDescription>
                Tracking attendance performance against set targets
                {attendancePreset !== "thisMonth" && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    • Filtered by {attendancePreset === "custom" ? "custom range" : attendancePreset}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={filteredAttendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="attendance" stroke="#fbac1b" strokeWidth={3} />
                  <Line type="monotone" dataKey="target" stroke="#ef4444" strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>School Performance Distribution</CardTitle>
                <CardDescription>
                  Schools categorized by attendance performance
                  {performancePreset !== "thisWeek" && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      • Filtered by {performancePreset === "custom" ? "custom range" : performancePreset}
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={filteredSchoolPerformanceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {filteredSchoolPerformanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>
                  Key performance indicators breakdown
                  {performancePreset !== "thisWeek" && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      • Filtered by {performancePreset === "custom" ? "custom range" : performancePreset}
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Biometric Enrollment</span>
                    <span className="font-medium">92.3%</span>
                  </div>
                  <Progress value={92.3} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Data Accuracy</span>
                    <span className="font-medium">97.8%</span>
                  </div>
                  <Progress value={97.8} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>System Reliability</span>
                    <span className="font-medium">95.1%</span>
                  </div>
                  <Progress value={95.1} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>User Satisfaction</span>
                    <span className="font-medium">88.7%</span>
                  </div>
                  <Progress value={88.7} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="districts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>District-wise Performance Comparison</CardTitle>
              <CardDescription>
                Comparing key metrics across different districts
                {districtPreset !== "thisQuarter" && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    • Filtered by {districtPreset === "custom" ? "custom range" : districtPreset}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={filteredDistrictComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="district" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="attendance" fill="#fbac1b" name="Attendance %" />
                  <Bar dataKey="enrollment" fill="#22c55e" name="Enrollment %" />
                  <Bar dataKey="devices" fill="#3b82f6" name="Device Uptime %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="realtime" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Real-time Activity</CardTitle>
              <CardDescription>
                Live tracking of system activity throughout the day
                {realtimePreset !== "today" && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    • Filtered by {realtimePreset === "custom" ? "custom range" : realtimePreset}
                  </span>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={filteredRealTimeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="active"
                    stackId="1"
                    stroke="#fbac1b"
                    fill="#fbac1b"
                    fillOpacity={0.6}
                    name="Active Users"
                  />
                  <Area
                    type="monotone"
                    dataKey="present"
                    stackId="2"
                    stroke="#22c55e"
                    fill="#22c55e"
                    fillOpacity={0.6}
                    name="Present Students"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alerts and Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            System Alerts & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-800 dark:text-red-200">Critical: Device Offline</h4>
                <p className="text-sm text-red-600 dark:text-red-300">
                  15 biometric devices in Nashik district are offline for more than 2 hours
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
              <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-800 dark:text-amber-200">Warning: Low Attendance</h4>
                <p className="text-sm text-amber-600 dark:text-amber-300">
                  3 schools have attendance below 75% for the past week
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-800 dark:text-green-200">Success: Target Achieved</h4>
                <p className="text-sm text-green-600 dark:text-green-300">
                  Mumbai district has exceeded 95% attendance target for 3 consecutive months
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  )
}
