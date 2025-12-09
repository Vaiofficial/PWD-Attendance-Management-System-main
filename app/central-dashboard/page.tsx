import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Shield, Users, School, MapPin, Activity, AlertTriangle, CheckCircle, TrendingUp, Download, Settings, Eye, Smartphone, Database, Globe, Lock } from 'lucide-react'

export default function CentralDashboardPage() {
  const systemStats = [
    {
      title: "Total Schools",
      value: "928",
      change: "All Connected",
      trend: "up",
      icon: School,
      color: "from-[#fbac1b] to-amber-500"
    },
    {
      title: "Total Students", 
      value: "45,475",
      change: "+156 this month",
      trend: "up",
      icon: Users,
      color: "from-blue-400 to-blue-600"
    },
    {
      title: "System Uptime",
      value: "99.9%",
      change: "Last 30 days",
      trend: "up", 
      icon: Activity,
      color: "from-green-400 to-green-600"
    },
    {
      title: "Data Accuracy",
      value: "98.7%",
      change: "UIDAI Compliant",
      trend: "up",
      icon: Shield,
      color: "from-purple-400 to-purple-600"
    }
  ]

  const districtData = [
    { name: "Mumbai Suburban", schools: 26, students: 3007, attendance: 92.1, devices: 26, online: 26 },
    { name: "Pune", schools: 65, students: 3404, attendance: 88.7, devices: 65, online: 64 },
    { name: "Nagpur", schools: 70, students: 3647, attendance: 91.3, devices: 70, online: 69 },
    { name: "Latur", schools: 72, students: 2519, attendance: 87.9, devices: 72, online: 71 },
    { name: "Nanded", schools: 80, students: 2655, attendance: 89.5, devices: 80, online: 79 }
  ]

  const systemAlerts = [
    {
      id: 1,
      type: "warning",
      title: "Low Battery Alert",
      message: "Device DEV-PU-045 battery at 23%",
      school: "Pune Deaf & Dumb School",
      time: "15m ago",
      severity: "medium"
    },
    {
      id: 2,
      type: "error", 
      title: "Device Offline",
      message: "Device DEV-LT-012 not responding",
      school: "Latur Special School",
      time: "1h ago",
      severity: "high"
    },
    {
      id: 3,
      type: "info",
      title: "Firmware Update Available",
      message: "Version 2.1.1 available for 45 devices",
      school: "System Wide",
      time: "2h ago",
      severity: "low"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
                Central Command Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                Maharashtra PwDs Welfare Department - System Administration
              </p>
            </div>
            <div className="flex gap-3">
              <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                <Download className="h-4 w-4 mr-2" />
                System Report
              </Button>
              <Button variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </div>
          </div>
        </div>

        {/* Modern KPI Cards */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-full px-6 py-4 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-200 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#fbac1b] to-amber-500 flex items-center justify-center">
              <School className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Schools:</span>
              <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white">928</span>
              <p className="text-xs text-green-600 mt-1">All Connected</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-full px-6 py-4 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-200 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Students:</span>
              <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white">38,651</span>
              <p className="text-xs text-green-600 mt-1">+156 this month</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-full px-6 py-4 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-200 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">System Uptime:</span>
              <span className="ml-2 text-xl font-bold text-green-600 dark:text-green-400">99.9%</span>
              <p className="text-xs text-green-600 mt-1">Last 30 days</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-full px-6 py-4 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-200 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Data Accuracy:</span>
              <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white">98.7%</span>
              <p className="text-xs text-green-600 mt-1">UIDAI Compliant</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              System Overview
            </TabsTrigger>
            <TabsTrigger value="districts" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              District Management
            </TabsTrigger>
            <TabsTrigger value="security" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Security & Compliance
            </TabsTrigger>
            <TabsTrigger value="integration" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              System Integration
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* System Health */}
              <div className="xl:col-span-2">
                <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Activity className="h-5 w-5 text-[#fbac1b]" />
                      System Health Monitor
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Database Performance</span>
                          <span className="text-sm font-medium text-green-600">Excellent</span>
                        </div>
                        <Progress value={98} className="h-2" />
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">API Response Time</span>
                          <span className="text-sm font-medium text-green-600">145ms avg</span>
                        </div>
                        <Progress value={92} className="h-2" />
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Device Connectivity</span>
                          <span className="text-sm font-medium text-green-600">99.6%</span>
                        </div>
                        <Progress value={99.6} className="h-2" />
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Data Sync Status</span>
                          <span className="text-sm font-medium text-green-600">Real-time</span>
                        </div>
                        <Progress value={100} className="h-2" />
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Storage Usage</span>
                          <span className="text-sm font-medium text-yellow-600">67%</span>
                        </div>
                        <Progress value={67} className="h-2" />
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Backup Status</span>
                          <span className="text-sm font-medium text-green-600">Up to date</span>
                        </div>
                        <Progress value={100} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* System Alerts */}
              <div>
                <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <AlertTriangle className="h-5 w-5 text-[#fbac1b]" />
                      System Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {systemAlerts.map((alert) => (
                        <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            alert.severity === 'high' ? 'bg-red-500' :
                            alert.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {alert.title}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-300">
                              {alert.message}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              {alert.school} • {alert.time}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="districts" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <MapPin className="h-5 w-5 text-[#fbac1b]" />
                  District-wise Performance
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Real-time monitoring of all districts across Maharashtra
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {districtData.map((district, index) => (
                    <Card key={index} className="hover:shadow-md transition-all duration-300 border border-gray-200 dark:border-gray-700">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#fbac1b] to-amber-500 rounded-lg flex items-center justify-center">
                              <MapPin className="h-6 w-6 text-black" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {district.name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-300">
                                {district.schools} schools • {district.students.toLocaleString()} students
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-lg font-bold text-[#fbac1b]">
                                {district.attendance}%
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Attendance</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-green-600">
                                {district.online}/{district.devices}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Devices Online</p>
                            </div>
                            <Button size="sm" variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Shield className="h-5 w-5 text-[#fbac1b]" />
                    UIDAI Compliance Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">RD Service Compliance</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Compliant
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">L0 Device Certification</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Data Encryption</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <Lock className="h-3 w-3 mr-1" />
                        AES-256
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Audit Trail</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <Database className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Lock className="h-5 w-5 text-[#fbac1b]" />
                    Security Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Failed Login Attempts</span>
                      <span className="text-sm font-medium text-green-600">0 (24h)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Data Breach Incidents</span>
                      <span className="text-sm font-medium text-green-600">0 (All time)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">SSL Certificate</span>
                      <span className="text-sm font-medium text-green-600">Valid (90 days)</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Firewall Status</span>
                      <span className="text-sm font-medium text-green-600">Active</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="integration" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Globe className="h-5 w-5 text-[#fbac1b]" />
                  System Integration Status
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Integration with external systems and portals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 dark:text-white">Active Integrations</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                        <span className="text-sm text-gray-900 dark:text-white">Samaj Sevarth Portal</span>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          Connected
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                        <span className="text-sm text-gray-900 dark:text-white">UIDAI Authentication</span>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          Active
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                        <span className="text-sm text-gray-900 dark:text-white">MahaIT Services</span>
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          Synced
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 dark:text-white">API Performance</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Total API Calls (24h)</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">1,24,567</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Success Rate</span>
                        <span className="text-sm font-medium text-green-600">99.8%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Average Response Time</span>
                        <span className="text-sm font-medium text-green-600">145ms</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-300">Rate Limit Status</span>
                        <span className="text-sm font-medium text-green-600">Normal</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
