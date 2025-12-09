'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle, Smartphone, MapPin, Settings, Upload, User, Users, Heart, Camera, Shield, Fingerprint, ChevronRight } from "lucide-react"
import LookupCombobox from "@/components/forms/LookupCombobox"
import { toast } from "sonner"
import { Progress } from "@/components/ui/progress"


type ValidationErrors = {
  deviceName?: string
  serialNumber?: string
  installationDate?: string
  schoolId?: string
  serverIp?: string
  serverPort?: string
  ipAddress?: string
  devicePortNo?: string
}

function toIsoDateOrMidnight(dateValue: string): string {
  if (!dateValue) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return `${dateValue}T00:00:00`
  }
  const dt = new Date(dateValue)
  if (isNaN(dt.getTime())) return ''
  const yyyy = dt.getFullYear()
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}T00:00:00`
}


const steps = [
  { id: 1, name: "Device Information", icon: Smartphone },
  { id: 2, name: "Device Configuration", icon: Settings },
  { id: 3, name: "Installation Details", icon: MapPin },
  { id: 4, name: "Review & Register", icon: CheckCircle },
]

export default function DevicesOnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1)
  
  // Step 1: Device Information
  const [deviceName, setDeviceName] = useState<string>('')
  const [deviceModel, setDeviceModel] = useState<string>('Trinai 0578')
  const [manufacturer, setManufacturer] = useState<string>('Trinai')
  const [serialNumber, setSerialNumber] = useState<string>('')
  const [firmwareVersion, setFirmwareVersion] = useState<string>('')
  const [simNumber, setSimNumber] = useState<string>('')
  const [dataPackExpiryDate, setDataPackExpiryDate] = useState<string>('')
  const [lastSyncTime, setLastSyncTime] = useState<string>('')
  const [lastKnownLatitude, setLastKnownLatitude] = useState<string>('')
  const [lastKnownLongitude, setLastKnownLongitude] = useState<string>('')
  const [installedAt, setInstalledAt] = useState<string>('')
  const [status, setStatus] = useState<boolean>(true)
  const [cloudId, setCloudId] = useState<string>('')
  const [user, setUser] = useState<string>('')
  const [face, setFace] = useState<string>('')
  const [direction, setDirection] = useState<string>('in')
  const [isMaster, setIsMaster] = useState<boolean>(true)
  const [saveImage, setSaveImage] = useState<boolean>(true)
  const [lastConnected, setLastConnected] = useState<string>('')
  
  // School Assignment (always visible)
  const [selectedSchool, setSelectedSchool] = useState<any | null>(null)
  const [schoolLoading, setSchoolLoading] = useState(false)
  const [schoolId, setSchoolId] = useState<string>('')
  
  // Step 3: Installation Details
  const [installationDate, setInstallationDate] = useState<string>('')
  const [installationLocation, setInstallationLocation] = useState<string>('')
  const [adminContact, setAdminContact] = useState<string>('')
  const [installationNotes, setInstallationNotes] = useState<string>('')
  
  // Step 4: Configuration
  const [operatingMode, setOperatingMode] = useState<string>('online')
  const [syncInterval, setSyncInterval] = useState<string>('28')
  const [offlineCapacity, setOfflineCapacity] = useState<string>('500')
  const [backupFrequency, setBackupFrequency] = useState<string>('daily')
  const [displayLanguage, setDisplayLanguage] = useState<string>('English')
  const [faceRecognition, setFaceRecognition] = useState<string>('')
  const [timezone, setTimezone] = useState<string>('GMT+000')
  const [serverIp, setServerIp] = useState<string>('')
  const [serverPort, setServerPort] = useState<string>('')
  const [devicePortNo, setDevicePortNo] = useState<string>('')
  const [ipAddress, setIpAddress] = useState<string>('')
  const [subnetMask, setSubnetMask] = useState<string>('')
  const [gateway, setGateway] = useState<string>('')
  const [primaryDns, setPrimaryDns] = useState<string>('')
  const [secondaryDns, setSecondaryDns] = useState<string>('')
  const [connectionStatus, setConnectionStatus] = useState<string>('Active')
  const [networkType, setNetworkType] = useState<string>('Ethernet')

  const [submitting, setSubmitting] = useState<boolean>(false)
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [result, setResult] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [checkingSerial, setCheckingSerial] = useState<boolean>(false)
  const [serialCheckTimeout, setSerialCheckTimeout] = useState<NodeJS.Timeout | null>(null)


  function validate(): ValidationErrors {
    const next: ValidationErrors = {}
    if (!deviceName.trim()) next.deviceName = 'Device Name is required.'
    if (!serialNumber.trim()) next.serialNumber = 'Serial Number is required.'
    if (!installationDate.trim()) next.installationDate = 'Installation Date is required.'
    if (!schoolId) next.schoolId = 'School is required.'
    if (!serverIp.trim()) next.serverIp = 'Server IP is required.'
    if (!serverPort.trim()) next.serverPort = 'Server Port is required.'
    if (!ipAddress.trim()) next.ipAddress = 'IP Address is required.'
    if (!devicePortNo.trim()) next.devicePortNo = 'Device Port Number is required.'
    return next
  }

  async function checkSerialNumberExists(serial: string): Promise<boolean> {
    try {
      // Use the search parameter to find exact serial number matches
      const res = await fetch(`/api/devices?search=${encodeURIComponent(serial)}`)
      const data = await res.json()
      
      // Check if any device has the exact serial number
      if (data.data && Array.isArray(data.data)) {
        return data.data.some((device: any) => 
          device.serial_number === serial
        )
      }
      return false
    } catch (error) {
      console.error('Error checking serial number:', error)
      return false // If check fails, let server handle it
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setResult(null)
    setSubmitError(null)

    const v = validate()
    setErrors(v)
    if (Object.keys(v).length > 0) {
      setSubmitting(false)
      return
    }

    // Check if serial number already exists
    const serialExists = await checkSerialNumberExists(serialNumber.trim())
    if (serialExists) {
      setErrors({ serialNumber: 'A device with this serial number already exists. Please use a different serial number.' })
      setSubmitting(false)
      return
    }

    const installationDateIso = toIsoDateOrMidnight(installationDate)
    if (!installationDateIso) {
      setErrors((prev) => ({ ...prev, installationDate: 'Invalid date.' }))
      setSubmitting(false)
      return
    }

    const payload = {
      // Basic device info
      device_name: deviceName.trim(),
      device_model: deviceModel.trim(),
      manufacturer: manufacturer.trim(),
      serial_number: serialNumber.trim(),
      firmware_version: firmwareVersion.trim() || null,
      sim_number: simNumber.trim() || null,
      data_pack_expiry_date: dataPackExpiryDate || null,
      last_sync_time: lastSyncTime || null,
      last_known_latitude: lastKnownLatitude.trim() || null,
      last_known_longitude: lastKnownLongitude.trim() || null,
      installed_at: installedAt || null,
      status: status,
      cloud_id: cloudId.trim() || null,
      user: user ? parseInt(user) : null,
      face: face ? parseInt(face) : null,
      direction: direction,
      is_master: isMaster,
      save_image: saveImage,
      last_connected: lastConnected || null,
      
      // Installation details
      installation_date: installationDateIso,
      installation_location: installationLocation.trim() || null,
      admin_contact: adminContact.trim() || null,
      installation_notes: installationNotes,
      
      // Configuration
      operating_mode: operatingMode,
      sync_interval: syncInterval ? parseInt(syncInterval) : null,
      offline_capacity: offlineCapacity ? parseInt(offlineCapacity) : null,
      backup_frequency: backupFrequency,
      display_language: displayLanguage,
      face_recognition: faceRecognition.trim() || null,
      timezone: timezone,
      
      // Network configuration (mandatory fields)
      server_ip: serverIp.trim(),
      server_port: parseInt(serverPort),
      device_port_no: parseInt(devicePortNo),
      ip_address: ipAddress.trim(),
      subnet_mask: subnetMask.trim() || null,
      gateway: gateway.trim() || null,
      primary_dns: primaryDns.trim() || null,
      secondary_dns: secondaryDns.trim() || null,
      connection_status: connectionStatus,
      network_type: networkType,
      
      // School assignment
      School: parseInt(schoolId),
    }

    try {
      console.log('🚀 Submitting device with payload:', payload)
      
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      
      console.log('📡 Response status:', res.status, res.statusText)
      const data = await res.json()
      console.log('📄 Response data:', data)
      if (!res.ok) {
        // Handle specific Directus errors
        if (data.errors && Array.isArray(data.errors)) {
          const errorMessages = data.errors.map((error: any) => {
            // Handle unique constraint violations
            if (error.extensions?.code === 'RECORD_NOT_UNIQUE') {
              if (error.extensions?.field === 'serial_number') {
                return 'A device with this serial number already exists. Please use a different serial number.'
              }
              if (error.extensions?.field === 'device_name') {
                return 'A device with this name already exists. Please use a different device name.'
              }
              return `This ${error.extensions?.field || 'field'} value already exists. Please use a different value.`
            }
            // Handle other validation errors
            return error.message || 'Validation error occurred.'
          })
          setSubmitError(errorMessages.join('\n'))
        } else {
          setSubmitError(data.message || JSON.stringify(data, null, 2) || 'Failed to register device')
        }
        toast.error('Failed to register device')
      } else {
        setResult(JSON.stringify(data, null, 2))
        toast.success('Device registered successfully!')
      }
    } catch (err: any) {
      setSubmitError('Network error: ' + String(err?.message ?? err))
      toast.error('Network error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const selectedSchoolLabel = useMemo(() => {
    if (!selectedSchool) return ''
    const name = selectedSchool.school_name || selectedSchool.name
    const code = selectedSchool.school_code
    return code ? `${name} (${code})` : name
  }, [selectedSchool])

  const progress = (currentStep / steps.length) * 100

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (serialCheckTimeout) {
        clearTimeout(serialCheckTimeout)
      }
    }
  }, [serialCheckTimeout])

  const handleNext = () => {
    // Validate current step before moving to next
    const currentErrors = validateCurrentStep()
    if (Object.keys(currentErrors).length > 0) {
      setErrors(currentErrors)
      return
    }
    
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const validateCurrentStep = (): ValidationErrors => {
    const next: ValidationErrors = {}
    
    // Step 1: Device Information
    if (currentStep === 1) {
      if (!deviceName.trim()) next.deviceName = 'Device Name is required.'
      if (!serialNumber.trim()) next.serialNumber = 'Serial Number is required.'
      if (!schoolId) next.schoolId = 'School is required.'
    }
    
    // Step 2: Device Configuration
    if (currentStep === 2) {
      if (!schoolId) next.schoolId = 'School is required.'
    }
    
    // Step 3: Installation Details
    if (currentStep === 3) {
      if (!installationDate.trim()) next.installationDate = 'Installation Date is required.'
      if (!schoolId) next.schoolId = 'School is required.'
    }
    
    // Step 4: Review & Register (Network Configuration)
    if (currentStep === 4) {
      if (!serverIp.trim()) next.serverIp = 'Server IP is required.'
      if (!serverPort.trim()) next.serverPort = 'Server Port is required.'
      if (!ipAddress.trim()) next.ipAddress = 'IP Address is required.'
      if (!devicePortNo.trim()) next.devicePortNo = 'Device Port Number is required.'
      if (!schoolId) next.schoolId = 'School is required.'
    }
    
    return next
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      // Clear errors when going back
      setErrors({})
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl pb-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">Device Registration</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Register and configure biometric attendance devices for schools
          </p>
        </div>

        {/* School Selection Card (always visible) */}
        <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white">Select School</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Search and select a registered school to associate with this device
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-xl">
              <LookupCombobox
                collection="Schools"
                value={schoolId ? parseInt(schoolId) : null}
                onChange={async (id, option) => {
                  setSchoolId(id ? String(id) : "")
                  if (id) {
                    // Clear school error when school is selected
                    if (errors.schoolId) {
                      setErrors(prev => ({ ...prev, schoolId: undefined }))
                    }
                    // If we have full option from combobox, use it directly; else fetch
                    if (option) {
                      setSelectedSchool(option)
                    } else {
                      try {
                        setSchoolLoading(true)
                        const res = await fetch(`/api/directus/items/Schools/${id}`)
                        const json = await res.json()
                        setSelectedSchool(json?.data || null)
                      } finally {
                        setSchoolLoading(false)
                      }
                    }
                  } else {
                    setSelectedSchool(null)
                  }
                }}
                displayField="school_name"
                idField="school_id"
                query="?limit=-1&sort=school_name"
                placeholder="Type to search schools…"
                allowCreate={false}
                disabled={currentStep > 1}
                formatOption={(o) => {
                  const name = o.school_name || o.name
                  const code = o.school_code || o.code
                  const district = o.district || o.district_id
                  // Render like: "Government Primary School, Andheri — Code: GPS001 • Mumbai"
                  const left = name ? String(name) : ""
                  const right = [code, district].filter(Boolean).join(" • ")
                  return right ? `${left} — Code: ${right}` : left
                }}
              />
              {errors.schoolId && <p className="text-sm text-red-500 mt-2">{errors.schoolId}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Progress Bar */}
        <Card className="mb-6 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Step {currentStep} of {steps.length}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="mb-4" />
            <div className="flex justify-between">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-2 ${step.id <= currentStep ? "text-[#fbac1b]" : "text-gray-400"}`}
                >
                  <step.icon className="h-5 w-5" />
                  <span className="text-sm font-medium hidden sm:block">{step.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
            {steps[currentStep - 1].icon &&
              React.createElement(steps[currentStep - 1].icon, {
                className: "h-6 w-6 text-[#fbac1b]",
              })}
            {steps[currentStep - 1].name}
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-300">
              {currentStep === 1 && "Enter device specifications and basic information"}
              {currentStep === 2 && "Configure device settings and operational parameters"}
              {currentStep === 3 && "Set installation details and contact information"}
              {currentStep === 4 && "Review all information and register the device"}
          </CardDescription>
        </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} noValidate>
              {/* Step 1: Device Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="deviceName">Device Name *</Label>
                      <Input
                        id="deviceName"
                        value={deviceName}
                        onChange={(e) => {
                          setDeviceName(e.target.value)
                          if (errors.deviceName && e.target.value.trim()) {
                            setErrors(prev => ({ ...prev, deviceName: undefined }))
                          }
                        }}
                        placeholder="Enter device name"
                        className={errors.deviceName ? 'border-red-500' : ''}
                      />
                      {errors.deviceName && <p className="text-sm text-red-500">{errors.deviceName}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="serialNumber">Serial Number *</Label>
                      <Input
                        id="serialNumber"
                        value={serialNumber}
                        onChange={(e) => {
                          const value = e.target.value
                          setSerialNumber(value)
                          
                          // Clear existing errors
                          if (errors.serialNumber) {
                            setErrors(prev => ({ ...prev, serialNumber: undefined }))
                          }
                          
                          // Clear existing timeout
                          if (serialCheckTimeout) {
                            clearTimeout(serialCheckTimeout)
                          }
                          
                          // Check for duplicates if serial number is long enough and not empty
                          if (value.trim().length >= 5) {
                            const timeout = setTimeout(async () => {
                              setCheckingSerial(true)
                              try {
                                const exists = await checkSerialNumberExists(value.trim())
                                if (exists) {
                                  setErrors(prev => ({ 
                                    ...prev, 
                                    serialNumber: 'A device with this serial number already exists. Please use a different serial number.' 
                                  }))
                                } else {
                                  // Clear any existing serial number error if it doesn't exist
                                  setErrors(prev => ({ 
                                    ...prev, 
                                    serialNumber: undefined 
                                  }))
                                }
                              } catch (error) {
                                console.error('Error checking serial number:', error)
                                // Ignore check errors in real-time validation
                              } finally {
                                setCheckingSerial(false)
                              }
                            }, 500) // 500ms debounce
                            
                            setSerialCheckTimeout(timeout)
                          }
                        }}
                        placeholder="Enter serial number"
                        className={errors.serialNumber ? 'border-red-500' : ''}
                      />
                      {checkingSerial && (
                        <p className="text-sm text-blue-500">Checking if serial number is available...</p>
                      )}
                      {errors.serialNumber && <p className="text-sm text-red-500">{errors.serialNumber}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="deviceModel">Device Model</Label>
                      <Input
                        id="deviceModel"
                        value={deviceModel}
                        onChange={(e) => setDeviceModel(e.target.value)}
                        placeholder="Trinai 0578"
                      />
                      <p className="text-xs text-gray-500">Default: Trinai 0578</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="manufacturer">Manufacturer</Label>
                      <Input
                        id="manufacturer"
                        value={manufacturer}
                        onChange={(e) => setManufacturer(e.target.value)}
                        placeholder="Trinai"
                      />
                      <p className="text-xs text-gray-500">Default: Trinai</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="firmwareVersion">Firmware Version</Label>
                      <Input
                        id="firmwareVersion"
                        value={firmwareVersion}
                        onChange={(e) => setFirmwareVersion(e.target.value)}
                        placeholder="e.g., 2.0.5"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cloudId">Cloud ID</Label>
                      <Input
                        id="cloudId"
                        value={cloudId}
                        onChange={(e) => setCloudId(e.target.value)}
                        placeholder="e.g., MHbX4258247"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="simNumber">SIM Number</Label>
                      <Input
                        id="simNumber"
                        value={simNumber}
                        onChange={(e) => setSimNumber(e.target.value)}
                        placeholder="e.g., 8196217390"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dataPackExpiryDate">Data Pack Expiry Date</Label>
                      <Input
                        id="dataPackExpiryDate"
                        type="date"
                        value={dataPackExpiryDate}
                        onChange={(e) => setDataPackExpiryDate(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastSyncTime">Last Sync Time</Label>
                      <Input
                        id="lastSyncTime"
                        type="datetime-local"
                        value={lastSyncTime}
                        onChange={(e) => setLastSyncTime(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastConnected">Last Connected</Label>
                      <Input
                        id="lastConnected"
                        type="datetime-local"
                        value={lastConnected}
                        onChange={(e) => setLastConnected(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="installedAt">Installed At</Label>
                      <Input
                        id="installedAt"
                        type="datetime-local"
                        value={installedAt}
                        onChange={(e) => setInstalledAt(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="lastKnownLatitude">Last Known Latitude</Label>
                      <Input
                        id="lastKnownLatitude"
                        value={lastKnownLatitude}
                        onChange={(e) => setLastKnownLatitude(e.target.value)}
                        placeholder="e.g., 23.13026400"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastKnownLongitude">Last Known Longitude</Label>
                      <Input
                        id="lastKnownLongitude"
                        value={lastKnownLongitude}
                        onChange={(e) => setLastKnownLongitude(e.target.value)}
                        placeholder="e.g., 128.00549600"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="user">User ID</Label>
                      <Input
                        id="user"
                        type="number"
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                        placeholder="e.g., 2"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="face">Face ID</Label>
                      <Input
                        id="face"
                        type="number"
                        value={face}
                        onChange={(e) => setFace(e.target.value)}
                        placeholder="e.g., 1"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="direction">Direction</Label>
                      <Select
                        value={direction}
                        onValueChange={setDirection}
                      >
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

                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Input
                        id="timezone"
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        placeholder="e.g., GMT+000"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="status"
                        checked={status}
                        onChange={(e) => setStatus(e.target.checked)}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor="status">Device Status (Active)</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isMaster"
                        checked={isMaster}
                        onChange={(e) => setIsMaster(e.target.checked)}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor="isMaster">Is Master Device</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="saveImage"
                        checked={saveImage}
                        onChange={(e) => setSaveImage(e.target.checked)}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor="saveImage">Save Image</Label>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Device Configuration */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  {/* Device Configuration Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="direction">Access Direction</Label>
                      <Select value={direction} onValueChange={setDirection}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="in">Entry Only</SelectItem>
                          <SelectItem value="out">Exit Only</SelectItem>
                          <SelectItem value="both">Both Entry & Exit</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="isMaster">Device Role</Label>
                      <Select value={isMaster ? 'master' : 'slave'} onValueChange={(value) => setIsMaster(value === 'master')}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="master">Master Device</SelectItem>
                          <SelectItem value="slave">Slave Device</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="status">Device Status</Label>
                      <Select value={status ? 'active' : 'inactive'} onValueChange={(value) => setStatus(value === 'active')}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="saveImage">Save Face Images</Label>
                      <Select value={saveImage ? 'yes' : 'no'} onValueChange={(value) => setSaveImage(value === 'yes')}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes</SelectItem>
                          <SelectItem value="no">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* School Assignment Summary */}
                  {selectedSchool && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-3">Assigned School</h4>
                      <div className="text-sm">
                        <p className="text-blue-600 dark:text-blue-400">
                          <strong>{selectedSchool.school_name || selectedSchool.name || 'N/A'}</strong>
                          {selectedSchool.school_code && ` (Code: ${selectedSchool.school_code})`}
                        </p>
                        <p className="text-blue-600 dark:text-blue-400 mt-1">
                          {selectedSchool.district && `${selectedSchool.district}`}
                          {selectedSchool.address && ` • ${selectedSchool.address}`}
                        </p>
                      </div>
                    </div>
                  )}

                  {!selectedSchool && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                      <h4 className="font-medium text-yellow-900 dark:text-yellow-100 mb-2">⚠️ School Required</h4>
                      <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                        Please select a school from the dropdown above to continue with device registration.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Installation Details */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  {/* Device Summary */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Device Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">Device:</span>
                        <p className="text-gray-600 dark:text-gray-400">{deviceName || 'Not set'} - {deviceModel}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">Serial:</span>
                        <p className="text-gray-600 dark:text-gray-400">{serialNumber || 'Not set'}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">School:</span>
                        <p className="text-gray-600 dark:text-gray-400">{selectedSchool?.school_name || selectedSchool?.name || 'Not selected'}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700 dark:text-gray-300">Status:</span>
                        <p className="text-gray-600 dark:text-gray-400">{status ? 'Active' : 'Inactive'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="installationDate">Installation Date *</Label>
                      <Input
                        id="installationDate"
                        type="date"
                        value={installationDate}
                        onChange={(e) => {
                          setInstallationDate(e.target.value)
                          if (errors.installationDate && e.target.value.trim()) {
                            setErrors(prev => ({ ...prev, installationDate: undefined }))
                          }
                        }}
                        className={errors.installationDate ? 'border-red-500' : ''}
                      />
                      {errors.installationDate && <p className="text-sm text-red-500">{errors.installationDate}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="adminContact">Admin Contact</Label>
                      <Input
                        id="adminContact"
                        type="email"
                        value={adminContact}
                        onChange={(e) => setAdminContact(e.target.value)}
                        placeholder="e.g., spurohit@example.com"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="installationLocation">Installation Location</Label>
                      <Input
                        id="installationLocation"
                        value={installationLocation}
                        onChange={(e) => setInstallationLocation(e.target.value)}
                        placeholder="e.g., 17/266 Bera Road, Allahabad 226652"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="installationNotes">Installation Notes</Label>
                      <Textarea
                        id="installationNotes"
                        value={installationNotes}
                        onChange={(e) => setInstallationNotes(e.target.value)}
                        placeholder="Any special installation notes or requirements"
                        rows={3}
                        className="font-mono"
                      />
                    </div>
                  </div>

                  {/* Location Details */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Location Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="lastKnownLatitude">Last Known Latitude</Label>
                        <Input
                          id="lastKnownLatitude"
                          value={lastKnownLatitude}
                          onChange={(e) => setLastKnownLatitude(e.target.value)}
                          placeholder="e.g., 23.13026400"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastKnownLongitude">Last Known Longitude</Label>
                        <Input
                          id="lastKnownLongitude"
                          onChange={(e) => setLastKnownLongitude(e.target.value)}
                          placeholder="e.g., 128.00549600"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Configuration */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="operatingMode">Operating Mode</Label>
                      <Select
                        value={operatingMode}
                        onValueChange={setOperatingMode}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="online">Online</SelectItem>
                          <SelectItem value="offline">Offline</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="syncInterval">Sync Interval (minutes)</Label>
                      <Input
                        id="syncInterval"
                        type="number"
                        value={syncInterval}
                        onChange={(e) => setSyncInterval(e.target.value)}
                        placeholder="28"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="offlineCapacity">Offline Capacity</Label>
                      <Input
                        id="offlineCapacity"
                        type="number"
                        value={offlineCapacity}
                        onChange={(e) => setOfflineCapacity(e.target.value)}
                        placeholder="500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="backupFrequency">Backup Frequency</Label>
                      <Select
                        value={backupFrequency}
                        onValueChange={setBackupFrequency}
                      >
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

                    <div className="space-y-2">
                      <Label htmlFor="displayLanguage">Display Language</Label>
                      <Select
                        value={displayLanguage}
                        onValueChange={setDisplayLanguage}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="English">English</SelectItem>
                          <SelectItem value="Hindi">Hindi</SelectItem>
                          <SelectItem value="Marathi">Marathi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="faceRecognition">Face Recognition</Label>
                      <Input
                        id="faceRecognition"
                        value={faceRecognition}
                        onChange={(e) => setFaceRecognition(e.target.value)}
                        placeholder="Face recognition settings"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Network Configuration</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="serverIp">Server IP *</Label>
                        <Input
                          id="serverIp"
                          value={serverIp}
                          onChange={(e) => {
                            setServerIp(e.target.value)
                            if (errors.serverIp && e.target.value.trim()) {
                              setErrors(prev => ({ ...prev, serverIp: undefined }))
                            }
                          }}
                          placeholder="e.g., 85.58.102.192"
                          className={errors.serverIp ? 'border-red-500' : ''}
                        />
                        {errors.serverIp && <p className="text-sm text-red-500">{errors.serverIp}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="serverPort">Server Port *</Label>
                        <Input
                          id="serverPort"
                          type="number"
                          value={serverPort}
                          onChange={(e) => {
                            setServerPort(e.target.value)
                            if (errors.serverPort && e.target.value.trim()) {
                              setErrors(prev => ({ ...prev, serverPort: undefined }))
                            }
                          }}
                          placeholder="1037"
                          className={errors.serverPort ? 'border-red-500' : ''}
                        />
                        {errors.serverPort && <p className="text-sm text-red-500">{errors.serverPort}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="devicePortNo">Device Port No *</Label>
                        <Input
                          id="devicePortNo"
                          type="number"
                          value={devicePortNo}
                          onChange={(e) => {
                            setDevicePortNo(e.target.value)
                            if (errors.devicePortNo && e.target.value.trim()) {
                              setErrors(prev => ({ ...prev, devicePortNo: undefined }))
                            }
                          }}
                          placeholder="53716"
                          className={errors.devicePortNo ? 'border-red-500' : ''}
                        />
                        {errors.devicePortNo && <p className="text-sm text-red-500">{errors.devicePortNo}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ipAddress">IP Address *</Label>
                        <Input
                          id="ipAddress"
                          value={ipAddress}
                          onChange={(e) => {
                            setIpAddress(e.target.value)
                            if (errors.ipAddress && e.target.value.trim()) {
                              setErrors(prev => ({ ...prev, ipAddress: undefined }))
                            }
                          }}
                          placeholder="e.g., 83.77.207.118"
                          className={errors.ipAddress ? 'border-red-500' : ''}
                        />
                        {errors.ipAddress && <p className="text-sm text-red-500">{errors.ipAddress}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="subnetMask">Subnet Mask</Label>
                        <Input
                          id="subnetMask"
                          value={subnetMask}
                          onChange={(e) => setSubnetMask(e.target.value)}
                          placeholder="e.g., 255.255.255.0"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="gateway">Gateway</Label>
                        <Input
                          id="gateway"
                          value={gateway}
                          onChange={(e) => setGateway(e.target.value)}
                          placeholder="e.g., 36.136.255.29"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="primaryDns">Primary DNS</Label>
                        <Input
                          id="primaryDns"
                          value={primaryDns}
                          onChange={(e) => setPrimaryDns(e.target.value)}
                          placeholder="e.g., 130.202.174.228"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="secondaryDns">Secondary DNS</Label>
                        <Input
                          id="secondaryDns"
                          value={secondaryDns}
                          onChange={(e) => setSecondaryDns(e.target.value)}
                          placeholder="e.g., 97.243.47.10"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="connectionStatus">Connection Status</Label>
                        <Select
                          value={connectionStatus}
                          onValueChange={setConnectionStatus}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Inactive">Inactive</SelectItem>
                            <SelectItem value="Connecting">Connecting</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="networkType">Network Type</Label>
                        <Select
                          value={networkType}
                          onValueChange={setNetworkType}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Ethernet">Ethernet</SelectItem>
                            <SelectItem value="WiFi">WiFi</SelectItem>
                            <SelectItem value="Mobile">Mobile</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Configuration Summary */}
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Settings className="h-5 w-5 text-amber-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-amber-900 dark:text-amber-100">Configuration Summary</h4>
                        <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                          Review all settings before registering the device.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Complete Device Review */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Device Information</h3>
                        <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                          <div><span className="font-medium">Name:</span> {deviceName || 'Not set'}</div>
                          <div><span className="font-medium">Serial:</span> {serialNumber || 'Not set'}</div>
                          <div><span className="font-medium">Model:</span> {deviceModel}</div>
                          <div><span className="font-medium">Manufacturer:</span> {manufacturer}</div>
                          <div><span className="font-medium">Firmware:</span> {firmwareVersion || 'Not set'}</div>
                          <div><span className="font-medium">Cloud ID:</span> {cloudId || 'Not set'}</div>
                          <div><span className="font-medium">SIM Number:</span> {simNumber || 'Not set'}</div>
                          <div><span className="font-medium">Status:</span> {status ? 'Active' : 'Inactive'}</div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">School & Installation</h3>
                        <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                          <div><span className="font-medium">School:</span> {selectedSchool?.school_name || selectedSchool?.name || 'Not selected'}</div>
                          <div><span className="font-medium">Installation Date:</span> {installationDate || 'Not set'}</div>
                          <div><span className="font-medium">Location:</span> {installationLocation || 'Not set'}</div>
                          <div><span className="font-medium">Admin Contact:</span> {adminContact || 'Not set'}</div>
                          <div><span className="font-medium">Latitude:</span> {lastKnownLatitude || 'Not set'}</div>
                          <div><span className="font-medium">Longitude:</span> {lastKnownLongitude || 'Not set'}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Configuration</h3>
                        <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                          <div><span className="font-medium">Operating Mode:</span> {operatingMode}</div>
                          <div><span className="font-medium">Sync Interval:</span> {syncInterval} minutes</div>
                          <div><span className="font-medium">Offline Capacity:</span> {offlineCapacity} records</div>
                          <div><span className="font-medium">Backup Frequency:</span> {backupFrequency}</div>
                          <div><span className="font-medium">Language:</span> {displayLanguage}</div>
                          <div><span className="font-medium">Timezone:</span> {timezone}</div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h3 className="text-lg font-medium">Network Settings</h3>
                        <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                          <div><span className="font-medium">Server IP:</span> {serverIp || 'Not set'}</div>
                          <div><span className="font-medium">Server Port:</span> {serverPort || 'Not set'}</div>
                          <div><span className="font-medium">Device IP:</span> {ipAddress || 'Not set'}</div>
                          <div><span className="font-medium">Gateway:</span> {gateway || 'Not set'}</div>
                          <div><span className="font-medium">Network Type:</span> {networkType}</div>
                          <div><span className="font-medium">Connection Status:</span> {connectionStatus}</div>
                        </div>
                      </div>
                    </div>

                    {installationNotes && (
                      <div className="space-y-2">
                        <h3 className="text-lg font-medium">Installation Notes</h3>
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <p className="text-sm font-mono">{installationNotes}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t">
                <Button 
                  variant="outline" 
                  onClick={handlePrevious} 
                  disabled={currentStep === 1}
                >
                  Previous
                </Button>
                {currentStep < steps.length ? (
                  <Button 
                    onClick={handleNext} 
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                  >
                    Next Step
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Registering...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Register Device
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>

            {result && (
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <h3 className="font-medium text-green-900 dark:text-green-100 mb-2">Success</h3>
                <pre className="text-sm text-green-700 dark:text-green-300 overflow-auto">{result}</pre>
                </div>
              )}
            {submitError && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <h3 className="font-medium text-red-900 dark:text-red-100 mb-2">Error</h3>
                <pre className="text-sm text-red-700 dark:text-red-300 overflow-auto">{submitError}</pre>
            </div>
            )}
        </CardContent>
      </Card>
    </div>
    </div>
  )
}

