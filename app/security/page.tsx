"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Shield,
  Lock,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Key,
  UserCheck,
  FileText,
  Clock,
  Activity,
  Zap,
  Download,
  RefreshCw,
  Settings,
} from "lucide-react"

const securityMetrics = {
  overallScore: 94.5,
  uidaiCompliance: 98.2,
  dataEncryption: 100,
  accessControl: 92.1,
  auditCompliance: 96.8,
  threatDetection: 89.3,
}

const securityAlerts = [
  {
    id: 1,
    type: "critical",
    title: "Unauthorized Access Attempt",
    description: "Multiple failed login attempts detected from IP 192.168.1.100",
    timestamp: "2 hours ago",
    status: "investigating",
    location: "Mumbai Central School",
  },
  {
    id: 2,
    type: "warning",
    title: "Device Certificate Expiring",
    description: "5 biometric devices have certificates expiring within 30 days",
    timestamp: "4 hours ago",
    status: "pending",
    location: "Multiple Locations",
  },
  {
    id: 3,
    type: "info",
    title: "Security Patch Available",
    description: "New firmware security update available for BiometricPro X1 devices",
    timestamp: "1 day ago",
    status: "scheduled",
    location: "All Devices",
  },
]

const auditLogs = [
  {
    id: 1,
    action: "User Login",
    user: "admin@education.gov.in",
    timestamp: "2024-03-15 14:30:25",
    ip: "192.168.1.50",
    status: "success",
    details: "Successful admin login",
  },
  {
    id: 2,
    action: "Data Export",
    user: "coordinator@mumbai.edu",
    timestamp: "2024-03-15 14:25:10",
    ip: "192.168.1.75",
    status: "success",
    details: "Exported attendance report for March 2024",
  },
  {
    id: 3,
    action: "Device Configuration",
    user: "tech@pune.edu",
    timestamp: "2024-03-15 14:20:45",
    ip: "192.168.1.80",
    status: "success",
    details: "Updated biometric device DEV002 settings",
  },
  {
    id: 4,
    action: "Failed Login",
    user: "unknown",
    timestamp: "2024-03-15 14:15:30",
    ip: "192.168.1.100",
    status: "failed",
    details: "Multiple failed login attempts",
  },
]

const complianceChecks = [
  {
    category: "UIDAI Compliance",
    checks: [
      { name: "Aadhaar Data Encryption", status: "passed", score: 100 },
      { name: "Biometric Template Security", status: "passed", score: 98 },
      { name: "Authentication Logs", status: "passed", score: 96 },
      { name: "Data Retention Policy", status: "warning", score: 85 },
    ],
  },
  {
    category: "Data Protection",
    checks: [
      { name: "End-to-End Encryption", status: "passed", score: 100 },
      { name: "Database Security", status: "passed", score: 95 },
      { name: "Backup Encryption", status: "passed", score: 92 },
      { name: "Access Control", status: "passed", score: 88 },
    ],
  },
  {
    category: "System Security",
    checks: [
      { name: "Firewall Configuration", status: "passed", score: 94 },
      { name: "Intrusion Detection", status: "passed", score: 91 },
      { name: "Vulnerability Scanning", status: "warning", score: 78 },
      { name: "Security Updates", status: "passed", score: 89 },
    ],
  },
]

const getAlertColor = (type: string) => {
  switch (type) {
    case "critical":
      return "bg-red-100 text-red-800 border-red-200"
    case "warning":
      return "bg-yellow-100 text-yellow-800 border-yellow-200"
    case "info":
      return "bg-blue-100 text-blue-800 border-blue-200"
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

const getAlertIcon = (type: string) => {
  switch (type) {
    case "critical":
      return <XCircle className="h-4 w-4" />
    case "warning":
      return <AlertTriangle className="h-4 w-4" />
    case "info":
      return <CheckCircle className="h-4 w-4" />
    default:
      return <AlertTriangle className="h-4 w-4" />
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "passed":
      return "text-green-600"
    case "warning":
      return "text-yellow-600"
    case "failed":
      return "text-red-600"
    default:
      return "text-gray-600"
  }
}

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Security Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Monitor security status, compliance, and threat detection
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 bg-transparent">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            Security Report
          </Button>
          <Button className="gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90">
            <Settings className="h-4 w-4" />
            Security Settings
          </Button>
        </div>
      </div>

      {/* Security Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Shield className="h-6 w-6 text-[#fbac1b]" />
              Overall Security Score
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-[#fbac1b] mb-2">{securityMetrics.overallScore}%</div>
            <Progress value={securityMetrics.overallScore} className="mb-2" />
            <Badge className="bg-green-100 text-green-800 border-green-200">
              <CheckCircle className="h-3 w-3 mr-1" />
              Excellent
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">UIDAI Compliance</p>
                <p className="text-2xl font-bold">{securityMetrics.uidaiCompliance}%</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Data Encryption</p>
                <p className="text-2xl font-bold">{securityMetrics.dataEncryption}%</p>
              </div>
              <Lock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Access Control</p>
                <p className="text-2xl font-bold">{securityMetrics.accessControl}%</p>
              </div>
              <Key className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Threat Detection</p>
                <p className="text-2xl font-bold">{securityMetrics.threatDetection}%</p>
              </div>
              <Eye className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="alerts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="alerts">Security Alerts</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Active Security Alerts</CardTitle>
                  <CardDescription>Recent security events requiring attention</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {securityAlerts.map((alert) => (
                    <div key={alert.id} className={`p-4 rounded-lg border ${getAlertColor(alert.type)}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getAlertIcon(alert.type)}
                          <div>
                            <h4 className="font-medium">{alert.title}</h4>
                            <p className="text-sm mt-1">{alert.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-xs">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {alert.timestamp}
                              </span>
                              <span>{alert.location}</span>
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline" className="capitalize">
                          {alert.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Threat Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Critical Alerts</span>
                    <Badge variant="destructive">1</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Warning Alerts</span>
                    <Badge className="bg-yellow-100 text-yellow-800">1</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Info Alerts</span>
                    <Badge variant="secondary">1</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Resolved Today</span>
                    <Badge className="bg-green-100 text-green-800">5</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Shield className="h-4 w-4 mr-2" />
                    Run Security Scan
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Lock className="h-4 w-4 mr-2" />
                    Update Certificates
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Eye className="h-4 w-4 mr-2" />
                    View Threat Intel
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {complianceChecks.map((category, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{category.category}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {category.checks.map((check, checkIndex) => (
                    <div key={checkIndex} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">{check.name}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-medium ${getStatusColor(check.status)}`}>{check.score}%</span>
                          {check.status === "passed" ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          )}
                        </div>
                      </div>
                      <Progress value={check.score} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Audit Trail</CardTitle>
              <CardDescription>Complete log of system activities and user actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-2 h-2 rounded-full ${log.status === "success" ? "bg-green-500" : "bg-red-500"}`}
                      />
                      <div>
                        <p className="font-medium">{log.action}</p>
                        <p className="text-sm text-gray-500">{log.details}</p>
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      <p>{log.user}</p>
                      <p>{log.timestamp}</p>
                      <p>{log.ip}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Activity className="h-8 w-8 text-[#fbac1b] mx-auto mb-2" />
                <p className="text-2xl font-bold">99.8%</p>
                <p className="text-sm text-gray-500">System Uptime</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Zap className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold">1,247</p>
                <p className="text-sm text-gray-500">Active Sessions</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold">0</p>
                <p className="text-sm text-gray-500">Security Breaches</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <FileText className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold">15,678</p>
                <p className="text-sm text-gray-500">Audit Entries</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}
