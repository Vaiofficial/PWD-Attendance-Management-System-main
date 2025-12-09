"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  ArrowLeft,
  Save,
  RefreshCw,
  Smartphone,
  MapPin,
  Network,
  Settings,
  Server,
  Calendar,
} from "lucide-react"
import { toast } from "@/lib/toast"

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

export default function DeviceEditPage() {
  const params = useParams()
  const router = useRouter()
  const deviceId = params.id as string
  const [device, setDevice] = useState<Device | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    device_name: '',
    device_model: '',
    manufacturer: '',
    serial_number: '',
    firmware_version: '',
    sim_number: '',
    installation_location: '',
    admin_contact: '',
    installation_notes: '',
    status: true,
    is_master: false,
    save_image: true,
    operating_mode: 'online',
    sync_interval: 30,
    offline_capacity: 500,
    backup_frequency: 'daily',
    display_language: 'English',
    timezone: 'GMT+000',
    direction: 'in',
    server_ip: '',
    server_port: 1037,
    device_port_no: 0,
    ip_address: '',
    subnet_mask: '255.255.255.0',
    gateway: '',
    primary_dns: '',
    secondary_dns: '',
    network_type: 'Ethernet',
    data_pack_expiry_date: '',
    last_known_latitude: '',
    last_known_longitude: '',
  })

  useEffect(() => {
    const fetchDevice = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔍 Fetching device for edit, ID:', deviceId)
        
        const response = await fetch(`/api/devices/${deviceId}`)
        const data = await response.json()
        
        console.log('📡 API Response:', data)

        if (!response.ok) {
          throw new Error(data.message || data.error || 'Failed to fetch device')
        }

        if (data.success && data.data) {
          console.log('✅ Device data loaded successfully:', data.data)
          setDevice(data.data)
          // Populate form with device data
          setFormData({
            device_name: data.data.device_name || '',
            device_model: data.data.device_model || '',
            manufacturer: data.data.manufacturer || '',
            serial_number: data.data.serial_number || '',
            firmware_version: data.data.firmware_version || '',
            sim_number: data.data.sim_number || '',
            installation_location: data.data.installation_location || '',
            admin_contact: data.data.admin_contact || '',
            installation_notes: data.data.installation_notes || '',
            status: data.data.status || false,
            is_master: data.data.is_master || false,
            save_image: data.data.save_image || true,
            operating_mode: data.data.operating_mode || 'online',
            sync_interval: data.data.sync_interval || 30,
            offline_capacity: data.data.offline_capacity || 500,
            backup_frequency: data.data.backup_frequency || 'daily',
            display_language: data.data.display_language || 'English',
            timezone: data.data.timezone || 'GMT+000',
            direction: data.data.direction || 'in',
            server_ip: data.data.server_ip || '',
            server_port: data.data.server_port || 1037,
            device_port_no: data.data.device_port_no || 0,
            ip_address: data.data.ip_address || '',
            subnet_mask: data.data.subnet_mask || '255.255.255.0',
            gateway: data.data.gateway || '',
            primary_dns: data.data.primary_dns || '',
            secondary_dns: data.data.secondary_dns || '',
            network_type: data.data.network_type || 'Ethernet',
            data_pack_expiry_date: data.data.data_pack_expiry_date ? data.data.data_pack_expiry_date.split('T')[0] : '',
            last_known_latitude: data.data.last_known_latitude || '',
            last_known_longitude: data.data.last_known_longitude || '',
          })
          
          toast.success("Device Loaded", `Loaded data for ${data.data.device_name || 'device'}`)
        } else {
          console.error('❌ Failed to fetch device:', data)
          setError(data.message || data.error || 'Device not found')
          toast.error("Error", data.message || data.error || 'Failed to fetch device details')
        }
      } catch (err) {
        console.error('💥 Error fetching device:', err)
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch device'
        setError(errorMessage)
        toast.error("Network Error", 'Failed to fetch device details. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    if (deviceId) {
      fetchDevice()
    }
  }, [deviceId])

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    if (!device) {
      console.error('❌ No device data available for saving')
      toast.error("Error", 'No device data available to save')
      return
    }
    
    try {
      setSaving(true)
      setError(null)
      
      console.log('💾 Saving device data:', formData)
      console.log('📱 Original device data:', device)
      
      // Show saving toast
      const savingToast = toast.loading("Saving...", 'Updating device information')

      const response = await fetch(`/api/devices/${deviceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()
      
      console.log('📡 Save response:', data)
      console.log('📊 Response status:', response.status)

      if (response.ok && data.success) {
        console.log('✅ Device updated successfully:', data)
        
        // Dismiss loading toast and show success
        toast.dismiss(savingToast)
        toast.success("Success!", 'Device information updated successfully')
        
        // Wait a moment then navigate back to view page
        setTimeout(() => {
          router.push(`/devices/${deviceId}`)
        }, 1500)
      } else {
        console.error('❌ Failed to save device:', data)
        setError(data.message || data.error || 'Failed to update device')
        
        toast.dismiss(savingToast)
        toast.error("Save Failed", data.message || data.error || 'Failed to update device')
      }
    } catch (err) {
      console.error('💥 Error updating device:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to update device'
      setError(errorMessage)
      
      toast.error("Network Error", errorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    router.push(`/devices/${deviceId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
          <div className="space-y-6">
            <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error && !device) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button 
              onClick={() => router.push('/devices')}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Devices
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Edit Device</h1>
              <p className="text-gray-600 dark:text-gray-400">Edit information for {formData.device_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleCancel}
              variant="outline"
              disabled={saving}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
              disabled={saving}
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                  <Label htmlFor="device_name">Device Name</Label>
                  <Input
                    id="device_name"
                    value={formData.device_name}
                    onChange={(e) => handleInputChange('device_name', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="device_model">Model</Label>
                  <Input
                    id="device_model"
                    value={formData.device_model}
                    onChange={(e) => handleInputChange('device_model', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="manufacturer">Manufacturer</Label>
                  <Input
                    id="manufacturer"
                    value={formData.manufacturer}
                    onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="firmware_version">Firmware Version</Label>
                  <Input
                    id="firmware_version"
                    value={formData.firmware_version}
                    onChange={(e) => handleInputChange('firmware_version', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="serial_number">Serial Number</Label>
                  <Input
                    id="serial_number"
                    value={formData.serial_number}
                    onChange={(e) => handleInputChange('serial_number', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="sim_number">SIM Number</Label>
                  <Input
                    id="sim_number"
                    value={formData.sim_number}
                    onChange={(e) => handleInputChange('sim_number', e.target.value)}
                  />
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
                <Label htmlFor="installation_location">Installation Location</Label>
                <Textarea
                  id="installation_location"
                  value={formData.installation_location}
                  onChange={(e) => handleInputChange('installation_location', e.target.value)}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="last_known_latitude">Latitude</Label>
                  <Input
                    id="last_known_latitude"
                    value={formData.last_known_latitude}
                    onChange={(e) => handleInputChange('last_known_latitude', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="last_known_longitude">Longitude</Label>
                  <Input
                    id="last_known_longitude"
                    value={formData.last_known_longitude}
                    onChange={(e) => handleInputChange('last_known_longitude', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="admin_contact">Admin Contact</Label>
                <Input
                  id="admin_contact"
                  value={formData.admin_contact}
                  onChange={(e) => handleInputChange('admin_contact', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="installation_notes">Installation Notes</Label>
                <Textarea
                  id="installation_notes"
                  value={formData.installation_notes}
                  onChange={(e) => handleInputChange('installation_notes', e.target.value)}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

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
                  <Label htmlFor="network_type">Network Type</Label>
                  <Select value={formData.network_type} onValueChange={(value) => handleInputChange('network_type', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Ethernet">Ethernet</SelectItem>
                      <SelectItem value="WiFi">WiFi</SelectItem>
                      <SelectItem value="Cellular">Cellular</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="ip_address">IP Address</Label>
                  <Input
                    id="ip_address"
                    value={formData.ip_address}
                    onChange={(e) => handleInputChange('ip_address', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="subnet_mask">Subnet Mask</Label>
                  <Input
                    id="subnet_mask"
                    value={formData.subnet_mask}
                    onChange={(e) => handleInputChange('subnet_mask', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="gateway">Gateway</Label>
                  <Input
                    id="gateway"
                    value={formData.gateway}
                    onChange={(e) => handleInputChange('gateway', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="primary_dns">Primary DNS</Label>
                  <Input
                    id="primary_dns"
                    value={formData.primary_dns}
                    onChange={(e) => handleInputChange('primary_dns', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="secondary_dns">Secondary DNS</Label>
                  <Input
                    id="secondary_dns"
                    value={formData.secondary_dns}
                    onChange={(e) => handleInputChange('secondary_dns', e.target.value)}
                  />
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
                  <Label htmlFor="server_ip">Server IP</Label>
                  <Input
                    id="server_ip"
                    value={formData.server_ip}
                    onChange={(e) => handleInputChange('server_ip', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="server_port">Server Port</Label>
                  <Input
                    id="server_port"
                    type="number"
                    value={formData.server_port}
                    onChange={(e) => handleInputChange('server_port', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="device_port_no">Device Port</Label>
                  <Input
                    id="device_port_no"
                    type="number"
                    value={formData.device_port_no}
                    onChange={(e) => handleInputChange('device_port_no', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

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
                  <Label htmlFor="operating_mode">Operating Mode</Label>
                  <Select value={formData.operating_mode} onValueChange={(value) => handleInputChange('operating_mode', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="offline">Offline</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="direction">Direction</Label>
                  <Select value={formData.direction} onValueChange={(value) => handleInputChange('direction', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in">In</SelectItem>
                      <SelectItem value="out">Out</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="sync_interval">Sync Interval (minutes)</Label>
                  <Input
                    id="sync_interval"
                    type="number"
                    value={formData.sync_interval}
                    onChange={(e) => handleInputChange('sync_interval', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="offline_capacity">Offline Capacity</Label>
                  <Input
                    id="offline_capacity"
                    type="number"
                    value={formData.offline_capacity}
                    onChange={(e) => handleInputChange('offline_capacity', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="backup_frequency">Backup Frequency</Label>
                  <Select value={formData.backup_frequency} onValueChange={(value) => handleInputChange('backup_frequency', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="display_language">Display Language</Label>
                  <Select value={formData.display_language} onValueChange={(value) => handleInputChange('display_language', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Tamil">Tamil</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="status"
                    checked={formData.status}
                    onCheckedChange={(checked) => handleInputChange('status', checked)}
                  />
                  <Label htmlFor="status">Device Status (Online/Offline)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_master"
                    checked={formData.is_master}
                    onCheckedChange={(checked) => handleInputChange('is_master', checked)}
                  />
                  <Label htmlFor="is_master">Is Master Device</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="save_image"
                    checked={formData.save_image}
                    onCheckedChange={(checked) => handleInputChange('save_image', checked)}
                  />
                  <Label htmlFor="save_image">Save Images</Label>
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="data_pack_expiry_date">Data Pack Expiry Date</Label>
                  <Input
                    id="data_pack_expiry_date"
                    type="date"
                    value={formData.data_pack_expiry_date}
                    onChange={(e) => handleInputChange('data_pack_expiry_date', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="timezone">Timezone</Label>
                  <Input
                    id="timezone"
                    value={formData.timezone}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
