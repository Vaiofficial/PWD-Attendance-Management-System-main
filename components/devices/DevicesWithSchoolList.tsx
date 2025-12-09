"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Search,
  Filter,
  MapPin,
  School,
  Smartphone,
  Wifi,
  Battery,
  HardDrive,
  Thermometer,
  Users,
  Activity,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react"
import { useDevicesWithSchool, DeviceWithSchool } from "@/hooks/useDevicesWithSchool"
import { useState } from "react"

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
      return <XCircle className="h-4 w-4" />
  }
}

export function DevicesWithSchoolList() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [districtFilter, setDistrictFilter] = useState("all")
  
  const { 
    devices, 
    loading, 
    error, 
    meta, 
    searchDevices, 
    filterByStatus, 
    filterByDistrict,
    refresh 
  } = useDevicesWithSchool()

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    searchDevices(value)
  }

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value)
    filterByStatus(value)
  }

  const handleDistrictFilter = (value: string) => {
    setDistrictFilter(value)
    filterByDistrict(value)
  }

  if (loading && devices.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="text-center p-8">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Error Loading Devices</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={refresh}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Devices with School Information</h2>
          <p className="text-gray-600">View devices with their associated school details</p>
        </div>
        <Button onClick={refresh} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search devices..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <Select value={statusFilter} onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                </SelectContent>
              </Select>
              <Select value={districtFilter} onValueChange={handleDistrictFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="District" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Districts</SelectItem>
                  <SelectItem value="1">Mumbai</SelectItem>
                  <SelectItem value="2">Thane</SelectItem>
                  <SelectItem value="3">Pune</SelectItem>
                  <SelectItem value="4">Nashik</SelectItem>
                  <SelectItem value="5">Nagpur</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Devices</p>
                <p className="text-2xl font-bold">{meta.total}</p>
              </div>
              <Smartphone className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Online</p>
                <p className="text-2xl font-bold text-green-600">
                  {devices.filter(d => d.status === 'online').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Warning</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {devices.filter(d => d.status === 'warning').length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Offline</p>
                <p className="text-2xl font-bold text-red-600">
                  {devices.filter(d => d.status === 'offline').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices.map((device) => (
          <Card key={device.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-blue-600" />
                    {device.name}
                  </CardTitle>
                  <CardDescription>{device.model}</CardDescription>
                </div>
                <Badge className={`${getStatusColor(device.status)} border`}>
                  {getStatusIcon(device.status)}
                  <span className="ml-1 capitalize">{device.status}</span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* School and District Information */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <School className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-medium">{device.school.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{device.location}</span>
                </div>
              </div>

              {/* District Information - Prominently displayed */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">District</span>
                </div>
                <div className="mt-1">
                  <span className="text-lg font-semibold text-blue-600">{device.district}</span>
                </div>
              </div>

              {/* Device Metrics */}
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Battery className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">{device.battery}%</span>
                  </div>
                  <p className="text-xs text-gray-500">Battery</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <HardDrive className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">{device.storage}%</span>
                  </div>
                  <p className="text-xs text-gray-500">Storage</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Activity className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">{device.uptime}%</span>
                  </div>
                  <p className="text-xs text-gray-500">Uptime</p>
                </div>
                <div>
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Users className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium">{device.enrolledUsers}</span>
                  </div>
                  <p className="text-xs text-gray-500">Users</p>
                </div>
              </div>

              {/* Device Details */}
              <div className="pt-3 border-t space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Serial:</span>
                  <span className="font-mono text-xs">{device.serialNumber}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Firmware:</span>
                  <span className="text-xs">{device.firmware}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Last Sync:</span>
                  <span className="text-xs">{new Date(device.lastSync).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Load More */}
      {meta.hasMore && (
        <div className="text-center">
          <Button onClick={() => {}} variant="outline" disabled={loading}>
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
