"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ArrowLeft,
  Edit,
  Download,
  Smartphone,
  MapPin,
  Calendar,
  Activity,
  CheckCircle,
  XCircle,
  Wifi,
  Battery,
  HardDrive,
  Signal,
  Server,
  Settings,
  Network,
  Clock,
  AlertTriangle,
} from "lucide-react"

// Types
interface Device {
  device_id: number
  serial_number: string
  firmware_version: string
  sim_number: string
  data_pack_expiry_date: string
  last_sync_time: string
  last_known_latitude: string
  last_known_longitude: string
  installed_at: string
  status: boolean
  cloud_id: string
  device_name: string
  user: number
  face: number
  direction: string
  is_master: boolean
  save_image: boolean
  last_connected: string
  server_ip: string
  server_port: number
  device_port_no: number
  timezone: string
  device_model: string
  manufacturer: string
  installation_date: string
  installation_location: string
  admin_contact: string
  installation_notes: string
  operating_mode: string
  sync_interval: number
  offline_capacity: number
  backup_frequency: string
  display_language: string
  face_recognition: any
  ip_address: string
  subnet_mask: string
  gateway: string
  primary_dns: string
  secondary_dns: string
  connection_status: string
  network_type: string
  School: {
    school_name: string
    district: {
      district_name: string
    }
  } | number
}

// Helper function to format dates
const formatDate = (dateString: string) => {
  if (!dateString) return "N/A"
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Helper function to get status color
const getStatusColor = (status: boolean) => {
  return status ? "bg-green-100 text-green-800 border-green-200" : "bg-red-100 text-red-800 border-red-200"
}

// Helper function to get status icon
const getStatusIcon = (status: boolean) => {
  return status ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />
}

export default function DeviceDetailPage() {
  const params = useParams()
  const deviceId = params.id as string
  const [device, setDevice] = useState<Device | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDevice = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔍 Fetching device with ID:', deviceId)
        
        const response = await fetch(`/api/devices/${deviceId}`)
        const data = await response.json()
        
        console.log('📡 API Response:', data)
        console.log('📊 Response status:', response.status)

        if (!response.ok) {
          console.error('❌ API Error:', data)
          throw new Error(data.message || data.error || 'Failed to fetch device')
        }

        if (data.success) {
          console.log('✅ Device data received:', data.data)
          setDevice(data.data)
        } else {
          console.error('❌ API returned success: false:', data)
          throw new Error(data.message || data.error || 'Failed to fetch device')
        }
      } catch (err) {
        console.error('💥 Error fetching device:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch device')
      } finally {
        setLoading(false)
      }
    }

    if (deviceId) {
      fetchDevice()
    }
  }, [deviceId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
          <div className="space-y-6">
            <Skeleton className="h-8 w-64" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Skeleton className="h-96" />
              <Skeleton className="h-96" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !device) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {error || 'Device not found'}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  const schoolName = typeof device.School === 'object' ? device.School.school_name : 'Unknown School'
  const districtName = typeof device.School === 'object' ? device.School.district.district_name : 'Unknown District'

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button 
              onClick={() => window.location.href = '/devices'}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Devices
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Device Profile</h1>
              <p className="text-gray-600 dark:text-gray-400">Detailed information for {device.device_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button 
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
              onClick={() => window.location.href = `/devices/${deviceId}/edit`}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Device
            </Button>
          </div>
        </div>

        {/* Device Header Card */}
        <Card className="mb-8 border-2 border-[#fbac1b]/20 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-[#fbac1b]/10 to-transparent">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#fbac1b]/20 rounded-full flex items-center justify-center">
                  <Smartphone className="w-8 h-8 text-[#fbac1b]" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-gray-900 dark:text-white">
                    {device.device_name}
                  </CardTitle>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">
                    {device.device_model} - {device.manufacturer}
                  </p>
                  <p className="text-sm text-gray-500">ID: {device.cloud_id}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge className={`${getStatusColor(device.status)} border text-sm px-3 py-1`}>
                  {getStatusIcon(device.status)}
                  <span className="ml-1">{device.status ? 'Online' : 'Offline'}</span>
                </Badge>
                <p className="text-sm text-gray-500">Serial: {device.serial_number}</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="network">Network</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="h-5 w-5" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Device Name</p>
                      <p className="font-medium">{device.device_name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Model</p>
                      <p className="font-medium">{device.device_model}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Manufacturer</p>
                      <p className="font-medium">{device.manufacturer}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Firmware</p>
                      <p className="font-medium">{device.firmware_version}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Serial Number</p>
                      <p className="font-medium">{device.serial_number}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Cloud ID</p>
                      <p className="font-medium">{device.cloud_id}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Location Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Location Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">School</p>
                    <p className="font-medium">{schoolName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">District</p>
                    <p className="font-medium">{districtName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Installation Location</p>
                    <p className="font-medium">{device.installation_location}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Latitude</p>
                      <p className="font-medium">{device.last_known_latitude}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Longitude</p>
                      <p className="font-medium">{device.last_known_longitude}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Status Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Status Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="font-medium">{device.status ? 'Online' : 'Offline'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Connection Status</p>
                      <p className="font-medium">{device.connection_status}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Operating Mode</p>
                      <p className="font-medium capitalize">{device.operating_mode}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Is Master</p>
                      <p className="font-medium">{device.is_master ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Last Connected</p>
                      <p className="font-medium">{formatDate(device.last_connected)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Last Sync</p>
                      <p className="font-medium">{formatDate(device.last_sync_time)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sync Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Sync Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Sync Interval</p>
                      <p className="font-medium">{device.sync_interval} minutes</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Backup Frequency</p>
                      <p className="font-medium capitalize">{device.backup_frequency}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Offline Capacity</p>
                      <p className="font-medium">{device.offline_capacity} users</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Save Image</p>
                      <p className="font-medium">{device.save_image ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="network" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Network Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Network className="h-5 w-5" />
                    Network Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Network Type</p>
                      <p className="font-medium">{device.network_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">IP Address</p>
                      <p className="font-medium">{device.ip_address}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Subnet Mask</p>
                      <p className="font-medium">{device.subnet_mask}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Gateway</p>
                      <p className="font-medium">{device.gateway}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Primary DNS</p>
                      <p className="font-medium">{device.primary_dns}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Secondary DNS</p>
                      <p className="font-medium">{device.secondary_dns}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Server Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Server className="h-5 w-5" />
                    Server Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Server IP</p>
                      <p className="font-medium">{device.server_ip}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Server Port</p>
                      <p className="font-medium">{device.server_port}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Device Port</p>
                      <p className="font-medium">{device.device_port_no}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">SIM Number</p>
                      <p className="font-medium">{device.sim_number}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Device Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Device Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Timezone</p>
                      <p className="font-medium">{device.timezone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Display Language</p>
                      <p className="font-medium">{device.display_language}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Direction</p>
                      <p className="font-medium capitalize">{device.direction}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">User Count</p>
                      <p className="font-medium">{device.user}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Face Count</p>
                      <p className="font-medium">{device.face}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Data Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Data Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Data Pack Expiry</p>
                    <p className="font-medium">{formatDate(device.data_pack_expiry_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Face Recognition</p>
                    <p className="font-medium">{device.face_recognition ? 'Enabled' : 'Disabled'}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Installation Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Installation Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500">Installation Date</p>
                    <p className="font-medium">{formatDate(device.installation_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Installed At</p>
                    <p className="font-medium">{formatDate(device.installed_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Admin Contact</p>
                    <p className="font-medium">{device.admin_contact}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Installation Notes</p>
                    <p className="font-medium">{device.installation_notes || 'No notes'}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
