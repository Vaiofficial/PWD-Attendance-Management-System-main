'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Clock, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Play, 
  Pause, 
  RefreshCw, 
  Download,
  Activity,
  TrendingUp,
  Database,
  Settings
} from 'lucide-react'

interface SyncStatus {
  isActive: boolean
  lastSync: string | null
  isRunning: boolean
  errorCount: number
  lastError: string | null
}

interface PerformanceMetrics {
  averageProcessingTime: number
  recordsPerSecond: number
  errorRate: number
  lastSyncTime: string | null
}

interface AttendanceStats {
  totalStudents: number
  presentToday: number
  absentToday: number
  attendancePercentage: number
  lastUpdated: string
}

export default function TimeWatchAttendancePage() {
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null)
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null)
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)

  // Load initial data
  useEffect(() => {
    loadSyncStatus()
    loadPerformanceMetrics()
    loadAttendanceStats()
  }, [])

  const loadSyncStatus = async () => {
    try {
      const response = await fetch('/api/timewatch/scheduler')
      const data = await response.json()
      if (data.success) {
        setSyncStatus(data.status)
      }
    } catch (error) {
      console.error('Error loading sync status:', error)
    }
  }

  const loadPerformanceMetrics = async () => {
    try {
      const response = await fetch('/api/timewatch/bulk-sync')
      const data = await response.json()
      if (data.success) {
        setPerformanceMetrics(data.metrics)
      }
    } catch (error) {
      console.error('Error loading performance metrics:', error)
    }
  }

  const loadAttendanceStats = async () => {
    try {
      const response = await fetch('/api/attendance/calculate')
      const data = await response.json()
      if (data.success) {
        // Mock attendance stats - replace with actual API call
        setAttendanceStats({
          totalStudents: 38651,
          presentToday: 34520,
          absentToday: 4131,
          attendancePercentage: 89.3,
          lastUpdated: new Date().toISOString(),
        })
      }
    } catch (error) {
      console.error('Error loading attendance stats:', error)
    }
  }

  const handleSyncAction = async (action: string) => {
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/timewatch/scheduler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })

      const data = await response.json()
      
      if (data.success) {
        setMessage({ type: 'success', text: data.message })
        setSyncStatus(data.status)
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to perform sync action' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleManualSync = async () => {
    setIsLoading(true)
    setMessage(null)

    try {
      const response = await fetch('/api/timewatch/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceSync: true }),
      })

      const data = await response.json()
      
      if (data.success) {
        setMessage({ type: 'success', text: `Manual sync completed: ${data.syncedCount} records synced` })
        loadSyncStatus()
        loadAttendanceStats()
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to perform manual sync' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBulkSync = async () => {
    setIsLoading(true)
    setMessage(null)

    try {
      const today = new Date().toISOString().split('T')[0]
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

      const response = await fetch('/api/timewatch/bulk-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromDate: yesterday,
          toDate: today,
          batchSize: 1000,
          maxConcurrentBatches: 5,
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        setMessage({ type: 'success', text: `Bulk sync completed: ${data.result.totalProcessed} records processed` })
        loadPerformanceMetrics()
        loadAttendanceStats()
      } else {
        setMessage({ type: 'error', text: data.message })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to perform bulk sync' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent mb-2">
            TimeWatch Integration
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Real-time attendance sync from TimeWatch devices with bulk processing capabilities
          </p>
        </div>

        {message && (
          <Alert className={`mb-6 ${message.type === 'error' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className={message.type === 'error' ? 'text-red-800' : 'text-green-800'}>
              {message.text}
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Overview
            </TabsTrigger>
            <TabsTrigger value="sync" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Sync Management
            </TabsTrigger>
            <TabsTrigger value="performance" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Performance
            </TabsTrigger>
            <TabsTrigger value="attendance" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Attendance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Sync Status</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {syncStatus?.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                    <Activity className={`h-8 w-8 ${syncStatus?.isActive ? 'text-green-500' : 'text-gray-400'}`} />
                  </div>
                  <Badge className={`mt-2 ${syncStatus?.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {syncStatus?.isActive ? 'Running' : 'Stopped'}
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Last Sync</p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {syncStatus?.lastSync 
                          ? new Date(syncStatus.lastSync).toLocaleString()
                          : 'Never'
                        }
                      </p>
                    </div>
                    <Clock className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Error Count</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {syncStatus?.errorCount || 0}
                      </p>
                    </div>
                    <AlertCircle className={`h-8 w-8 ${(syncStatus?.errorCount || 0) > 0 ? 'text-red-500' : 'text-green-500'}`} />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Processing Rate</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {performanceMetrics?.recordsPerSecond?.toFixed(1) || '0'} /s
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Database className="h-5 w-5 text-[#fbac1b]" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Auto Sync</span>
                      <Badge variant={syncStatus?.isActive ? 'default' : 'secondary'}>
                        {syncStatus?.isActive ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Sync Interval</span>
                      <span className="text-sm font-medium">60 seconds</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Batch Size</span>
                      <span className="text-sm font-medium">1000 records</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Max Concurrent</span>
                      <span className="text-sm font-medium">5 batches</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Users className="h-5 w-5 text-[#fbac1b]" />
                    Attendance Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Total Students</span>
                      <span className="text-sm font-medium">{attendanceStats?.totalStudents?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Present Today</span>
                      <span className="text-sm font-medium text-green-600">{attendanceStats?.presentToday?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Absent Today</span>
                      <span className="text-sm font-medium text-red-600">{attendanceStats?.absentToday?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 dark:text-gray-300">Attendance %</span>
                      <span className="text-sm font-medium text-blue-600">{attendanceStats?.attendancePercentage?.toFixed(1) || '0'}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sync" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Settings className="h-5 w-5 text-[#fbac1b]" />
                  Sync Controls
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Manage TimeWatch data synchronization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Button
                    onClick={() => handleSyncAction('start')}
                    disabled={isLoading || syncStatus?.isActive}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <Play className="h-4 w-4" />
                    Start Sync
                  </Button>

                  <Button
                    onClick={() => handleSyncAction('stop')}
                    disabled={isLoading || !syncStatus?.isActive}
                    variant="destructive"
                    className="flex items-center gap-2"
                  >
                    <Pause className="h-4 w-4" />
                    Stop Sync
                  </Button>

                  <Button
                    onClick={handleManualSync}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Manual Sync
                  </Button>

                  <Button
                    onClick={handleBulkSync}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700"
                  >
                    <Database className="h-4 w-4" />
                    Bulk Sync
                  </Button>
                </div>

                <div className="mt-6">
                  <Button
                    onClick={() => handleSyncAction('reset-errors')}
                    disabled={isLoading}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <AlertCircle className="h-4 w-4" />
                    Reset Error Count
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <TrendingUp className="h-5 w-5 text-[#fbac1b]" />
                  Performance Metrics
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  System performance and processing statistics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {performanceMetrics?.recordsPerSecond?.toFixed(1) || '0'}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Records/Second</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {performanceMetrics?.averageProcessingTime?.toFixed(0) || '0'}ms
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Avg Processing Time</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {((performanceMetrics?.errorRate || 0) * 100).toFixed(2)}%
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Error Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <CheckCircle className="h-5 w-5 text-[#fbac1b]" />
                  Attendance Management
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Calculate and manage attendance records
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button
                    onClick={() => {
                      fetch('/api/attendance/calculate', { method: 'POST' })
                        .then(res => res.json())
                        .then(data => {
                          if (data.success) {
                            setMessage({ type: 'success', text: `Attendance calculated: ${data.attendanceRecords} records` })
                            loadAttendanceStats()
                          } else {
                            setMessage({ type: 'error', text: data.message })
                          }
                        })
                        .catch(() => setMessage({ type: 'error', text: 'Failed to calculate attendance' }))
                    }}
                    disabled={isLoading}
                    className="flex items-center gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Calculate Today's Attendance
                  </Button>

                  <Button
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Export Attendance Report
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
