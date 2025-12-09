'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Shield, Search, Filter, Download, Eye, Clock, User, Database, Settings } from 'lucide-react'

export default function AuditPage() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('today')
  const [selectedAction, setSelectedAction] = useState('all')

  const auditLogs = [
    {
      id: "AUD-001",
      timestamp: "2025-01-08 14:30:25",
      userId: "admin@pwds.gov.in",
      userRole: "System Admin",
      action: "User Login",
      resource: "System Dashboard",
      ipAddress: "192.168.1.100",
      status: "Success",
      details: "Successful login from Mumbai office"
    },
    {
      id: "AUD-002", 
      timestamp: "2025-01-08 14:25:12",
      userId: "principal@mh-mu-001.edu.in",
      userRole: "Principal",
      action: "Attendance Export",
      resource: "Student Attendance Data",
      ipAddress: "203.123.45.67",
      status: "Success",
      details: "Exported monthly attendance report for December 2024"
    },
    {
      id: "AUD-003",
      timestamp: "2025-01-08 14:20:45",
      userId: "system@pwds.gov.in",
      userRole: "System",
      action: "Data Sync",
      resource: "Biometric Device DEV-MU-001",
      ipAddress: "10.0.0.15",
      status: "Success",
      details: "Synchronized 145 attendance records"
    },
    {
      id: "AUD-004",
      timestamp: "2025-01-08 14:15:33",
      userId: "teacher@mh-pu-045.edu.in",
      userRole: "Teacher",
      action: "Failed Login",
      resource: "School Portal",
      ipAddress: "203.98.76.54",
      status: "Failed",
      details: "Invalid password attempt - account locked after 3 attempts"
    },
    {
      id: "AUD-005",
      timestamp: "2025-01-08 14:10:18",
      userId: "admin@pwds.gov.in",
      userRole: "System Admin",
      action: "Configuration Change",
      resource: "System Settings",
      ipAddress: "192.168.1.100",
      status: "Success",
      details: "Updated attendance threshold from 75% to 80%"
    }
  ]

  const complianceMetrics = [
    {
      title: "Data Retention Compliance",
      status: "Compliant",
      value: "100%",
      description: "All data retained as per UIDAI guidelines"
    },
    {
      title: "Access Control",
      status: "Compliant", 
      value: "Active",
      description: "Role-based access control implemented"
    },
    {
      title: "Audit Log Integrity",
      status: "Verified",
      value: "100%",
      description: "All logs cryptographically signed"
    },
    {
      title: "Data Encryption",
      status: "Active",
      value: "AES-256",
      description: "End-to-end encryption for all sensitive data"
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'warning': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
                Audit Trail & Compliance
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                Complete audit trail for accountability and UIDAI compliance
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                <Download className="h-4 w-4 mr-2" />
                Export Logs
              </Button>
              <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                <Shield className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </div>
        </div>

        <Tabs defaultValue="logs" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="logs" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Audit Logs
            </TabsTrigger>
            <TabsTrigger value="compliance" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Compliance Status
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Audit Reports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="logs" className="space-y-6">
            {/* Filters */}
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search logs by user, action, or resource..."
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">Last 7 days</SelectItem>
                      <SelectItem value="month">Last 30 days</SelectItem>
                      <SelectItem value="quarter">Last 3 months</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedAction} onValueChange={setSelectedAction}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Actions</SelectItem>
                      <SelectItem value="login">Login/Logout</SelectItem>
                      <SelectItem value="data">Data Access</SelectItem>
                      <SelectItem value="config">Configuration</SelectItem>
                      <SelectItem value="export">Data Export</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Audit Logs */}
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Database className="h-5 w-5 text-[#fbac1b]" />
                  System Audit Logs
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Comprehensive log of all system activities and user actions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {auditLogs.map((log) => (
                    <Card key={log.id} className="hover:shadow-md transition-all duration-300">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <Badge className={getStatusColor(log.status)}>
                                {log.status}
                              </Badge>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                {log.action}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {log.id}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <User className="h-3 w-3 text-gray-400" />
                                  <span className="text-gray-600 dark:text-gray-300">
                                    {log.userId} ({log.userRole})
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mb-1">
                                  <Clock className="h-3 w-3 text-gray-400" />
                                  <span className="text-gray-600 dark:text-gray-300">
                                    {log.timestamp}
                                  </span>
                                </div>
                              </div>
                              <div>
                                <p className="text-gray-600 dark:text-gray-300 mb-1">
                                  <strong>Resource:</strong> {log.resource}
                                </p>
                                <p className="text-gray-600 dark:text-gray-300">
                                  <strong>IP:</strong> {log.ipAddress}
                                </p>
                              </div>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
                              {log.details}
                            </p>
                          </div>
                          <Button size="sm" variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="compliance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {complianceMetrics.map((metric, index) => (
                <Card key={index} className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {metric.title}
                      </h3>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {metric.status}
                      </Badge>
                    </div>
                    <div className="text-2xl font-bold text-[#fbac1b] mb-2">
                      {metric.value}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {metric.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Audit Reports</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Generate comprehensive audit reports for compliance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Shield className="h-16 w-16 text-[#fbac1b] mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Audit Report Generation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Generate detailed audit reports for compliance and review
                  </p>
                  <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                    Generate Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
