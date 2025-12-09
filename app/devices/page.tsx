"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Smartphone,
  Wifi,
  Battery,
  HardDrive,
  MapPin,
  Clock,
  Search,
  Plus,
  Settings,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  Zap,
  Signal,
  Eye,
  Edit,
} from "lucide-react"
import { useState, useMemo, useEffect, useCallback } from "react"
import { useDevices } from "@/hooks/useDevices"
import { Device } from "@/types/device"

// Helper function to format last sync time
const formatLastSync = (lastSync: string) => {
  if (!lastSync) return "Never"
  
  const syncTime = new Date(lastSync)
  const now = new Date()
  const diffMs = now.getTime() - syncTime.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "online":
      return "bg-green-100 text-green-800 border-green-200"
    case "warning":
      return "bg-yellow-100 text-yellow-800 border-yellow-200"
    case "offline":
      return "bg-red-100 text-red-800 border-red-200"
    default:
      return "bg-gray-100 text-gray-800 border-gray-200"
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "online":
      return <CheckCircle className="h-4 w-4" />
    case "warning":
      return <AlertTriangle className="h-4 w-4" />
    case "offline":
      return <XCircle className="h-4 w-4" />
    default:
      return <AlertTriangle className="h-4 w-4" />
  }
}

const getConnectivityIcon = (connectivity: string) => {
  switch (connectivity) {
    case "wifi":
      return <Wifi className="h-4 w-4" />
    case "ethernet":
      return <Activity className="h-4 w-4" />
    case "mobile":
      return <Signal className="h-4 w-4" />
    default:
      return <XCircle className="h-4 w-4" />
  }
}

export default function DevicesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("")
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)
  const [filterStatus, setFilterStatus] = useState("all")

  // Debounce search term to prevent excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  // Memoize the options object to prevent unnecessary re-renders
  const devicesOptions = useMemo(() => ({
    search: debouncedSearchTerm,
    status: filterStatus === "all" ? undefined : filterStatus,
    limit: 50
  }), [debouncedSearchTerm, filterStatus])

  // Use the useDevices hook to fetch data from backend
  const { devices, loading, error, stats, refreshDevices } = useDevices(devicesOptions)

  // Debug logging
  console.log('🔍 Devices page - Search term:', searchTerm)
  console.log('🔍 Devices page - Debounced search term:', debouncedSearchTerm)
  console.log('🔍 Devices page - Filter status:', filterStatus)
  console.log('📊 Devices page - Devices count:', devices?.length || 0)
  console.log('📊 Devices page - Loading:', loading)
  console.log('📊 Devices page - Error:', error)

  // Handle search with debouncing
  const handleSearch = useCallback((value: string) => {
    setSearchTerm(value)
  }, [])

  // Handle status filter
  const handleStatusFilter = (status: string) => {
    setFilterStatus(status)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8 w-full max-w-7xl space-y-4 sm:space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Device Management</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2">
            Monitor and manage biometric devices across all locations
          </p>
        </div>
        <div className="flex gap-2 sm:gap-3 flex-wrap">
          <Button 
            variant="outline" 
            className="gap-2 bg-transparent text-xs sm:text-sm"
            onClick={refreshDevices}
            disabled={loading}
          >
            <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{loading ? 'Syncing...' : 'Sync All'}</span>
            <span className="sm:hidden">{loading ? 'Sync...' : 'Sync'}</span>
          </Button>
          <Button className="gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-xs sm:text-sm">
            <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Add Device</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Devices</p>
                <p className="text-2xl font-bold">{loading ? '...' : stats.total}</p>
              </div>
              <Smartphone className="h-8 w-8 text-[#fbac1b]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Online</p>
                <p className="text-2xl font-bold text-green-600">{loading ? '...' : stats.online}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Warning</p>
                <p className="text-2xl font-bold text-yellow-600">{loading ? '...' : stats.warning}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Offline</p>
                <p className="text-2xl font-bold text-red-600">{loading ? '...' : stats.offline}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Uptime</p>
                <p className="text-2xl font-bold">{loading ? '...' : `${stats.avgUptime.toFixed(1)}%`}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Battery</p>
                <p className="text-2xl font-bold">{loading ? '...' : `${stats.avgBattery.toFixed(0)}%`}</p>
              </div>
              <Battery className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search devices by name, ID, or location..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant={filterStatus === "all" ? "default" : "outline"}
            onClick={() => handleStatusFilter("all")}
            size="sm"
          >
            All
          </Button>
          <Button
            variant={filterStatus === "online" ? "default" : "outline"}
            onClick={() => handleStatusFilter("online")}
            size="sm"
            className="text-green-600"
          >
            Online
          </Button>
          <Button
            variant={filterStatus === "warning" ? "default" : "outline"}
            onClick={() => handleStatusFilter("warning")}
            size="sm"
            className="text-yellow-600"
          >
            Warning
          </Button>
          <Button
            variant={filterStatus === "offline" ? "default" : "outline"}
            onClick={() => handleStatusFilter("offline")}
            size="sm"
            className="text-red-600"
          >
            Offline
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Card className="border-red-200 bg-red-50 dark:bg-red-900/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-800 dark:text-red-200">Error Loading Devices</h3>
                <p className="text-red-600 dark:text-red-300">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Devices Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {devices.length === 0 ? (
            <div className="col-span-full">
              <Card className="border-dashed border-2 border-gray-300 dark:border-gray-600">
                <CardContent className="p-12 text-center">
                  <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-400 mb-2">No Devices Found</h3>
                  <p className="text-gray-500 dark:text-gray-500">
                    {searchTerm || filterStatus !== "all" 
                      ? "Try adjusting your search or filter criteria." 
                      : "No devices have been configured yet."}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            devices.map((device) => (
          <Card key={device.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="space-y-2">
              {/* First line: Device Name (left) - Status (right) */}
              <div className="flex justify-between items-center w-full">
                <CardTitle className="text-lg font-semibold">{device.name}</CardTitle>
                <Badge className={`${getStatusColor(device.status)} border`}>
                  {getStatusIcon(device.status)}
                  <span className="ml-1 capitalize">{device.status}</span>
                </Badge>
              </div>
              
              {/* Second line: School Name */}
              {device.schoolName && (
                <div className="w-full">
                  <p className="text-sm text-gray-600 font-medium">{device.schoolName}</p>
                </div>
              )}
              
              {/* Third line: Address */}
              <div className="w-full">
                <CardDescription className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {device.location}
                </CardDescription>
              </div>
              
              {/* Fourth line: ID */}
              <div className="w-full">
                <p className="text-sm text-gray-500">ID: {device.id}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Device Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Model</p>
                  <p className="font-medium">{device.model}</p>
                </div>
                <div>
                  <p className="text-gray-500">District</p>
                  <p className="font-medium">{device.district}</p>
                </div>
              </div>

              {/* Status Indicators */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Battery className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Battery</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={device.battery} className="w-20 h-2" />
                    <span className="text-sm font-medium">{device.battery}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">Storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={device.storage} className="w-20 h-2" />
                    <span className="text-sm font-medium">{device.storage}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getConnectivityIcon(device.connectivity)}
                    <span className="text-sm">Connectivity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={device.signalStrength} className="w-20 h-2" />
                    <span className="text-sm font-medium">{device.signalStrength}%</span>
                  </div>
                </div>
              </div>


              {/* Last Sync */}
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Last sync: {formatLastSync(device.lastSync)}
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  {device.uptime}% uptime
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => window.location.href = `/devices/${device.deviceId}`}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-transparent"
                  onClick={() => window.location.href = `/devices/${device.deviceId}/edit`}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              </div>
            </CardContent>
          </Card>
            ))
          )}
        </div>
      )}

      {/* Device Detail Modal */}
      {selectedDevice && (
        <Card className="fixed inset-4 z-50 overflow-auto bg-white dark:bg-gray-900 shadow-2xl">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-2xl">{selectedDevice.name}</CardTitle>
              <Button variant="ghost" onClick={() => setSelectedDevice(null)}>
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
                <TabsTrigger value="logs">Activity Logs</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Smartphone className="h-8 w-8 text-[#fbac1b] mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDevice.id}</p>
                      <p className="text-sm text-gray-500">Device ID</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDevice.uptime}%</p>
                      <p className="text-sm text-gray-500">Uptime</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Battery className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDevice.battery}%</p>
                      <p className="text-sm text-gray-500">Battery Level</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <HardDrive className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedDevice.storage}%</p>
                      <p className="text-sm text-gray-500">Storage Used</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Device Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Model:</span>
                        <span className="font-medium">{selectedDevice.model}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Firmware:</span>
                        <span className="font-medium">{selectedDevice.firmware}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Install Date:</span>
                        <span className="font-medium">{selectedDevice.installDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Temperature:</span>
                        <span className="font-medium">{selectedDevice.temperature}°C</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Device Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Last Sync:</span>
                        <span className="font-medium">{selectedDevice.lastSync}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Connectivity:</span>
                        <span className="font-medium capitalize">{selectedDevice.connectivity}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="performance">
                <p className="text-gray-500">Performance metrics would be loaded here...</p>
              </TabsContent>

              <TabsContent value="maintenance">
                <p className="text-gray-500">Maintenance history would be loaded here...</p>
              </TabsContent>

              <TabsContent value="logs">
                <p className="text-gray-500">Activity logs would be loaded here...</p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
      </div>
    </div>
  )
}
