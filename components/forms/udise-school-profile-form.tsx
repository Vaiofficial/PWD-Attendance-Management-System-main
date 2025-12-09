'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

interface SchoolProfileFormData {
  // Section 1A: Basic Information
  udiseCode: string
  schoolName: string
  districtName: string
  blockName: string
  locationType: '1' | '2' // 1=Rural, 2=Urban
  
  // Rural details
  revenueBlock?: string
  villageName?: string
  gramPanchayat?: string
  
  // Urban details
  urbanLocalBody?: string
  wardName?: string
  
  // Address
  schoolAddress: string
  pinCode: string
  crcName: string
  
  // Constituency
  assemblyConstituency: string
  parliamentaryConstituency: string
  
  // Geographical location
  latitude: string
  longitude: string
  
  // School Category
  schoolCategory: string // 1-10
  schoolManagement: string // 1-8
  
  // Establishment details
  yearOfEstablishment: string
  recognitionYear: string
  
  // Classes offered
  lowestClass: string
  highestClass: string
  
  // School type
  schoolType: string // 1-4 (Boys/Girls/Co-ed)
  
  // Section 1B: Safety & Security
  boundaryWall: 'yes' | 'no'
  cctvInstalled: 'yes' | 'no'
  cctvFunctional?: 'yes' | 'no'
  fireExtinguishers: 'yes' | 'no'
  fireExtinguishersCount?: number
  
  // Section 1C: Financial
  compositeGrant?: number
  libraryGrant?: number
  tlmGrant?: number
  
  // Section 1D: Vocational Education
  vocationalSectors?: string[]
  vocationalStudentsClass9?: number
  vocationalStudentsClass10?: number
  vocationalStudentsClass11?: number
  vocationalStudentsClass12?: number
}

export function UDISESchoolProfileForm() {
  const [locationType, setLocationType] = useState<'1' | '2'>('1')
  const [showVocational, setShowVocational] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue
  } = useForm<SchoolProfileFormData>({
    defaultValues: {
      locationType: '1'
    }
  })

  const onSubmit = async (data: SchoolProfileFormData) => {
    try {
      console.log('UDISE School Profile Data:', data)
      
      // API call to save data
      // await fetch('/api/schools/udise-profile', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data),
      // })
      
      toast.success('School profile saved successfully!')
    } catch (error) {
      toast.error('Failed to save school profile')
      console.error(error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">UDISE+</h1>
            <p className="text-blue-100">School Profile & Details</p>
          </div>
          <div className="text-right">
            <p className="text-sm">Academic Year 2025-26</p>
            <p className="text-sm">Section 1: School Profile</p>
          </div>
        </div>
      </div>

      <Alert>
        <AlertDescription>
          <strong>Note:</strong> Questions 1.1 to 1.30 must be updated from Block/District/State MIS/ADMIN level on request in prescribed format.
        </AlertDescription>
      </Alert>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* UDISE Code */}
        <Card>
          <CardHeader>
            <CardTitle>UDISE Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="udiseCode">
                UDISE Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="udiseCode"
                {...register('udiseCode', { required: 'UDISE Code is required' })}
                placeholder="Enter 11-digit UDISE code"
                readOnly
                className="bg-gray-50"
              />
              <p className="text-sm text-gray-500">This field is non-editable</p>
              {errors.udiseCode && (
                <p className="text-red-500 text-sm">{errors.udiseCode.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Section 1A: School Profile Details */}
        <Card>
          <CardHeader>
            <CardTitle>Section 1A: School Profile Details</CardTitle>
            <CardDescription>Basic school information and location details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* School Name */}
            <div className="space-y-2">
              <Label htmlFor="schoolName">
                1.1 School Name (In capital letters) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="schoolName"
                {...register('schoolName', { required: 'School name is required' })}
                style={{ textTransform: 'uppercase' }}
                readOnly
                className="bg-gray-50"
              />
              <p className="text-sm text-gray-500">Non-editable - Update from admin level</p>
            </div>

            {/* District */}
            <div className="space-y-2">
              <Label htmlFor="districtName">
                1.2 Name of the District <span className="text-red-500">*</span>
              </Label>
              <Input
                id="districtName"
                {...register('districtName', { required: 'District name is required' })}
                readOnly
                className="bg-gray-50"
              />
            </div>

            {/* Block */}
            <div className="space-y-2">
              <Label htmlFor="blockName">
                1.3 Name of the UDISE+ Block <span className="text-red-500">*</span>
              </Label>
              <Input
                id="blockName"
                {...register('blockName', { required: 'Block name is required' })}
                readOnly
                className="bg-gray-50"
              />
            </div>

            <Separator />

            {/* Location Type */}
            <div className="space-y-2">
              <Label>1.4 School Location Type <span className="text-red-500">*</span></Label>
              <RadioGroup
                value={locationType}
                onValueChange={(value) => {
                  setLocationType(value as '1' | '2')
                  setValue('locationType', value as '1' | '2')
                }}
                disabled
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1" id="rural" />
                  <Label htmlFor="rural">1 - RURAL</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2" id="urban" />
                  <Label htmlFor="urban">2 - URBAN</Label>
                </div>
              </RadioGroup>
              <p className="text-sm text-gray-500">Non-editable - Update from admin level</p>
            </div>

            {/* Rural Location Details */}
            {locationType === '1' && (
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-900">Rural Location Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="revenueBlock">Revenue Block / CD Block (As Per LGD)</Label>
                    <Input id="revenueBlock" {...register('revenueBlock')} readOnly className="bg-gray-50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="villageName">Village Name (As Per LGD)</Label>
                    <Input id="villageName" {...register('villageName')} readOnly className="bg-gray-50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gramPanchayat">Name of Gram Panchayat (As Per LGD)</Label>
                  <Input id="gramPanchayat" {...register('gramPanchayat')} readOnly className="bg-gray-50" />
                </div>
              </div>
            )}

            {/* Urban Location Details */}
            {locationType === '2' && (
              <div className="space-y-4 p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-900">Urban Location Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="urbanLocalBody">Urban Local Bodies (As per LGD)</Label>
                    <Input id="urbanLocalBody" {...register('urbanLocalBody')} readOnly className="bg-gray-50" />
                    <p className="text-xs text-gray-500">Municipalities/Nagar Panchayat etc.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wardName">Ward Name (As Per LGD)</Label>
                    <Input id="wardName" {...register('wardName')} readOnly className="bg-gray-50" />
                  </div>
                </div>
              </div>
            )}

            <Separator />

            {/* School Address */}
            <div className="space-y-2">
              <Label htmlFor="schoolAddress">
                1.5 School Address <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="schoolAddress"
                {...register('schoolAddress', { required: 'Address is required' })}
                rows={3}
                readOnly
                className="bg-gray-50"
              />
            </div>

            {/* Pin Code */}
            <div className="space-y-2">
              <Label htmlFor="pinCode">
                1.6 Pin Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pinCode"
                {...register('pinCode', {
                  required: 'Pin code is required',
                  pattern: { value: /^[0-9]{6}$/, message: 'Must be 6 digits' }
                })}
                maxLength={6}
                readOnly
                className="bg-gray-50"
              />
            </div>

            {/* CRC Name */}
            <div className="space-y-2">
              <Label htmlFor="crcName">
                1.7 Name of the Cluster Resource Centre (CRC) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="crcName"
                {...register('crcName', { required: 'CRC name is required' })}
                readOnly
                className="bg-gray-50"
              />
            </div>

            <Separator />

            {/* Constituency Details */}
            <h4 className="font-semibold text-gray-900">1.8 Constituency Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="assemblyConstituency">
                  (a) Name of the Assembly Constituency <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="assemblyConstituency"
                  {...register('assemblyConstituency', { required: true })}
                  readOnly
                  className="bg-gray-50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parliamentaryConstituency">
                  (b) Name of the Parliamentary Constituency <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="parliamentaryConstituency"
                  {...register('parliamentaryConstituency', { required: true })}
                  readOnly
                  className="bg-gray-50"
                />
              </div>
            </div>

            <Separator />

            {/* Geographical Location */}
            <h4 className="font-semibold text-gray-900">1.9 Geographical Location</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">
                  (a) Latitude (In Degree and Decimal) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="latitude"
                  {...register('latitude', { required: true })}
                  placeholder="e.g., 78.962883"
                  readOnly
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500">Format: Degree and Decimal (e.g., 78.962883)</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude">
                  (b) Longitude (In Degree and Decimal) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="longitude"
                  {...register('longitude', { required: true })}
                  placeholder="e.g., 78.962883"
                  readOnly
                  className="bg-gray-50"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 1B: School Safety and Security */}
        <Card>
          <CardHeader>
            <CardTitle>Section 1B: School Safety and Security</CardTitle>
            <CardDescription>Safety parameters and infrastructure</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Boundary Wall */}
              <div className="space-y-2">
                <Label>Boundary Wall Available?</Label>
                <RadioGroup {...register('boundaryWall')}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="wallYes" />
                    <Label htmlFor="wallYes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="wallNo" />
                    <Label htmlFor="wallNo">No</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* CCTV */}
              <div className="space-y-2">
                <Label>CCTV Installed?</Label>
                <RadioGroup {...register('cctvInstalled')}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="cctvYes" />
                    <Label htmlFor="cctvYes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="cctvNo" />
                    <Label htmlFor="cctvNo">No</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Fire Extinguishers */}
              <div className="space-y-2">
                <Label>Fire Extinguishers Available?</Label>
                <RadioGroup {...register('fireExtinguishers')}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="fireYes" />
                    <Label htmlFor="fireYes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="fireNo" />
                    <Label htmlFor="fireNo">No</Label>
                  </div>
                </RadioGroup>
              </div>

              {watch('fireExtinguishers') === 'yes' && (
                <div className="space-y-2">
                  <Label htmlFor="fireExtinguishersCount">Number of Fire Extinguishers</Label>
                  <Input
                    id="fireExtinguishersCount"
                    type="number"
                    min="0"
                    {...register('fireExtinguishersCount', { valueAsNumber: true })}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Section 1C: Receipts and Expenditure */}
        <Card>
          <CardHeader>
            <CardTitle>Section 1C: Receipts and Expenditure</CardTitle>
            <CardDescription>Financial details (Previous Financial Year)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="compositeGrant">Composite School Grant (₹)</Label>
                <Input
                  id="compositeGrant"
                  type="number"
                  min="0"
                  {...register('compositeGrant', { valueAsNumber: true })}
                  placeholder="Amount in Rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="libraryGrant">Library Grant (₹)</Label>
                <Input
                  id="libraryGrant"
                  type="number"
                  min="0"
                  {...register('libraryGrant', { valueAsNumber: true })}
                  placeholder="Amount in Rupees"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tlmGrant">TLM Grant (₹)</Label>
                <Input
                  id="tlmGrant"
                  type="number"
                  min="0"
                  {...register('tlmGrant', { valueAsNumber: true })}
                  placeholder="Amount in Rupees"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 1D: Vocational Education */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Section 1D: Vocational Education Details</CardTitle>
                <CardDescription>Only for schools providing vocational courses under NSQF</CardDescription>
              </div>
              <Badge variant={showVocational ? "default" : "secondary"}>
                {showVocational ? "Vocational School" : "Non-Vocational"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasVocational"
                checked={showVocational}
                onChange={(e) => setShowVocational(e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="hasVocational">School offers vocational education</Label>
            </div>

            {showVocational && (
              <div className="space-y-4 p-4 bg-indigo-50 rounded-lg">
                <h4 className="font-semibold text-indigo-900">Vocational Students Enrollment</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vocClass9">Class 9</Label>
                    <Input
                      id="vocClass9"
                      type="number"
                      min="0"
                      {...register('vocationalStudentsClass9', { valueAsNumber: true })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vocClass10">Class 10</Label>
                    <Input
                      id="vocClass10"
                      type="number"
                      min="0"
                      {...register('vocationalStudentsClass10', { valueAsNumber: true })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vocClass11">Class 11</Label>
                    <Input
                      id="vocClass11"
                      type="number"
                      min="0"
                      {...register('vocationalStudentsClass11', { valueAsNumber: true })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vocClass12">Class 12</Label>
                    <Input
                      id="vocClass12"
                      type="number"
                      min="0"
                      {...register('vocationalStudentsClass12', { valueAsNumber: true })}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-between items-center">
          <Button type="button" variant="outline" onClick={() => window.history.back()}>
            Cancel
          </Button>
          <div className="space-x-2">
            <Button type="button" variant="outline" onClick={() => window.print()}>
              Print Form
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
              {isSubmitting ? 'Saving...' : 'Save and Continue'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

