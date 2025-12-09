'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

// PWD School Profile Schema
const pwdSchoolProfileSchema = z.object({
  // Basic Information
  udiseCode: z.string().min(11, 'UDISE code must be 11 characters'),
  schoolName: z.string().min(3, 'School name is required'),
  districtName: z.string().min(2, 'District name is required'),
  
  // PWD School Category (Multiple selection)
  pwdCategory: z.array(z.string()).min(1, 'Select at least one disability category'),
  
  // Student Enrollment by Disability Type
  hearingImpairedBoys: z.number().min(0).default(0),
  hearingImpairedGirls: z.number().min(0).default(0),
  visuallyImpairedBoys: z.number().min(0).default(0),
  visuallyImpairedGirls: z.number().min(0).default(0),
  locomotorDisabledBoys: z.number().min(0).default(0),
  locomotorDisabledGirls: z.number().min(0).default(0),
  learningDisabilityBoys: z.number().min(0).default(0),
  learningDisabilityGirls: z.number().min(0).default(0),
  autismBoys: z.number().min(0).default(0),
  autismGirls: z.number().min(0).default(0),
  cerebralPalsyBoys: z.number().min(0).default(0),
  cerebralPalsyGirls: z.number().min(0).default(0),
  speechImpairedBoys: z.number().min(0).default(0),
  speechImpairedGirls: z.number().min(0).default(0),
  multipleDisabilitiesBoys: z.number().min(0).default(0),
  multipleDisabilitiesGirls: z.number().min(0).default(0),
  
  // AEBAS Integration
  aebasInstalled: z.enum(['yes', 'no']),
  aebasDeviceModel: z.string().optional(),
  aebasSerialNumber: z.string().optional(),
  aebasInstallDate: z.string().optional(),
  rdCompliance: z.enum(['compliant', 'non-compliant']),
  rdRenewalDate: z.string().optional(),
  aebasConnectivity: z.enum(['broadband', '4g', '5g', 'wifi', 'leased-line', 'none']),
  syncStatus: z.enum(['active', 'failed']),
  
  // Field Engineer Assignment
  fieldEngineerName: z.string().min(3, 'Field Engineer name is required'),
  fieldEngineerContact: z.string().regex(/^[0-9]{10}$/, 'Contact number must be 10 digits'),
  fieldEngineerEmail: z.string().email('Invalid email address').optional(),
  fieldEngineerCoverage: z.number().min(1).max(100),
  
  // PWD Infrastructure
  rampsAvailable: z.enum(['yes', 'no']),
  rampsQuantity: z.number().min(0).default(0),
  cwsnToiletsAvailable: z.enum(['yes', 'no']),
  cwsnToiletsQuantity: z.number().min(0).default(0),
  brailleAvailable: z.enum(['yes', 'no', 'na']),
  hearingLoopAvailable: z.enum(['yes', 'no', 'na']),
  visualAlertAvailable: z.enum(['yes', 'no', 'na']),
  wideDoorwaysAvailable: z.enum(['yes', 'no', 'na']),
  resourceRoomAvailable: z.enum(['yes', 'no']),
  
  // Assistive Devices
  wheelchairsCount: z.number().min(0).default(0),
  hearingAidsCount: z.number().min(0).default(0),
  brailleBooksCount: z.number().min(0).default(0),
  whiteCanesCount: z.number().min(0).default(0),
  assistiveTechCount: z.number().min(0).default(0),
  specialFurnitureCount: z.number().min(0).default(0),
  
  // Safety & Compliance
  structuralAudit: z.enum(['yes', 'no']),
  lastAuditDate: z.string().optional(),
  sdmpPlan: z.enum(['yes', 'no']),
  fireDrillsCount: z.number().min(0).default(0),
})

type PWDSchoolProfileFormData = z.infer<typeof pwdSchoolProfileSchema>

export function PWDSchoolProfileForm() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = useForm<PWDSchoolProfileFormData>({
    resolver: zodResolver(pwdSchoolProfileSchema),
  })

  const pwdCategories = [
    { id: 'deaf', label: 'Deaf / Hearing Impaired School' },
    { id: 'blind', label: 'Blind / Visually Impaired School' },
    { id: 'orthopedic', label: 'Orthopedically Handicapped School' },
    { id: 'mental', label: 'Mentally Impaired / Learning Disability School' },
    { id: 'autism', label: 'Autism Spectrum Disorder School' },
    { id: 'cerebral', label: 'Cerebral Palsy School' },
    { id: 'multiple', label: 'Multiple Disabilities School' },
    { id: 'inclusive', label: 'Inclusive Education (Mixed)' },
  ]

  const onSubmit = async (data: PWDSchoolProfileFormData) => {
    try {
      // Here you would typically send data to your API
      console.log('PWD School Profile Data:', data)
      
      // Example API call:
      // const response = await fetch('/api/schools/pwd-profile', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data),
      // })
      
      toast.success('PWD School Profile saved successfully!')
    } catch (error) {
      toast.error('Failed to save school profile')
      console.error(error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card className="border-2 border-blue-200">
        <CardHeader>
          <CardTitle>Basic School Information</CardTitle>
          <CardDescription>Core identification details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="udiseCode">UDISE Code <span className="text-red-500">*</span></Label>
              <Input
                id="udiseCode"
                {...register('udiseCode')}
                placeholder="e.g., 27251234567"
              />
              {errors.udiseCode && (
                <p className="text-red-500 text-sm">{errors.udiseCode.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="schoolName">School Name <span className="text-red-500">*</span></Label>
              <Input
                id="schoolName"
                {...register('schoolName')}
                placeholder="Enter school name"
              />
              {errors.schoolName && (
                <p className="text-red-500 text-sm">{errors.schoolName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="districtName">District <span className="text-red-500">*</span></Label>
              <Input
                id="districtName"
                {...register('districtName')}
                placeholder="e.g., Pune, Mumbai, Nagpur"
              />
              {errors.districtName && (
                <p className="text-red-500 text-sm">{errors.districtName.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* PWD School Category */}
      <Card className="border-2 border-purple-200 bg-purple-50/30">
        <CardHeader>
          <CardTitle>🏫 PWD School Category</CardTitle>
          <CardDescription>Select all disability categories served by this school</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pwdCategories.map((category) => (
              <div key={category.id} className="flex items-center space-x-2">
                <Checkbox
                  id={category.id}
                  checked={selectedCategories.includes(category.id)}
                  onCheckedChange={(checked) => {
                    const updated = checked
                      ? [...selectedCategories, category.id]
                      : selectedCategories.filter((c) => c !== category.id)
                    setSelectedCategories(updated)
                    setValue('pwdCategory', updated)
                  }}
                />
                <Label htmlFor={category.id} className="cursor-pointer">
                  {category.label}
                </Label>
              </div>
            ))}
          </div>
          {errors.pwdCategory && (
            <p className="text-red-500 text-sm mt-2">{errors.pwdCategory.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Student Enrollment by Disability Type */}
      <Card className="border-2 border-green-200">
        <CardHeader>
          <CardTitle>👨‍👩‍👧‍👦 Student Enrollment by Disability Type</CardTitle>
          <CardDescription>Enter current enrollment numbers by disability and gender</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2 text-left">Disability Type</th>
                  <th className="border p-2 text-center">Boys</th>
                  <th className="border p-2 text-center">Girls</th>
                  <th className="border p-2 text-center">Total</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { key: 'hearingImpaired', label: 'Hearing Impaired' },
                  { key: 'visuallyImpaired', label: 'Visually Impaired' },
                  { key: 'locomotorDisabled', label: 'Locomotor Disability' },
                  { key: 'learningDisability', label: 'Learning Disability' },
                  { key: 'autism', label: 'Autism Spectrum' },
                  { key: 'cerebralPalsy', label: 'Cerebral Palsy' },
                  { key: 'speechImpaired', label: 'Speech Impairment' },
                  { key: 'multipleDisabilities', label: 'Multiple Disabilities' },
                ].map(({ key, label }) => {
                  const boysKey = `${key}Boys` as keyof PWDSchoolProfileFormData
                  const girlsKey = `${key}Girls` as keyof PWDSchoolProfileFormData
                  const boysValue = watch(boysKey) as number || 0
                  const girlsValue = watch(girlsKey) as number || 0
                  const total = boysValue + girlsValue

                  return (
                    <tr key={key}>
                      <td className="border p-2 font-medium">{label}</td>
                      <td className="border p-2">
                        <Input
                          type="number"
                          min="0"
                          {...register(boysKey, { valueAsNumber: true })}
                          className="text-center"
                        />
                      </td>
                      <td className="border p-2">
                        <Input
                          type="number"
                          min="0"
                          {...register(girlsKey, { valueAsNumber: true })}
                          className="text-center"
                        />
                      </td>
                      <td className="border p-2 text-center font-bold">
                        {total}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* AEBAS Integration */}
      <Card className="border-2 border-orange-200 bg-orange-50/30">
        <CardHeader>
          <CardTitle>📱 AEBAS (Aadhaar Enabled Biometric Attendance System) Integration</CardTitle>
          <CardDescription>
            <Badge variant="destructive">Critical for salary/fund disbursement</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>AEBAS Device Installed <span className="text-red-500">*</span></Label>
              <RadioGroup {...register('aebasInstalled')}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="aebasYes" />
                  <Label htmlFor="aebasYes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="aebasNo" />
                  <Label htmlFor="aebasNo">No</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="aebasDeviceModel">Device Model/Type</Label>
              <Input
                id="aebasDeviceModel"
                {...register('aebasDeviceModel')}
                placeholder="e.g., Morpho MSO 1300 E3"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aebasSerialNumber">Device Serial Number</Label>
              <Input
                id="aebasSerialNumber"
                {...register('aebasSerialNumber')}
                placeholder="Device serial number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aebasInstallDate">Installation Date</Label>
              <Input
                id="aebasInstallDate"
                type="date"
                {...register('aebasInstallDate')}
              />
            </div>

            <div className="space-y-2">
              <Label>UIDAI RD Certification Status <span className="text-red-500">*</span></Label>
              <RadioGroup {...register('rdCompliance')}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="compliant" id="rdCompliant" />
                  <Label htmlFor="rdCompliant">Compliant</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="non-compliant" id="rdNonCompliant" />
                  <Label htmlFor="rdNonCompliant">Non-Compliant / Expired</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rdRenewalDate">Last Certification Renewal Date</Label>
              <Input
                id="rdRenewalDate"
                type="date"
                {...register('rdRenewalDate')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aebasConnectivity">Internet Connectivity Type <span className="text-red-500">*</span></Label>
              <Select {...register('aebasConnectivity')}>
                <SelectTrigger>
                  <SelectValue placeholder="Select connectivity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="broadband">Broadband</SelectItem>
                  <SelectItem value="4g">4G Mobile</SelectItem>
                  <SelectItem value="5g">5G Mobile</SelectItem>
                  <SelectItem value="wifi">Wi-Fi</SelectItem>
                  <SelectItem value="leased-line">Leased Line</SelectItem>
                  <SelectItem value="none">No Connectivity</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Real-time Sync Status</Label>
              <RadioGroup {...register('syncStatus')}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="active" id="syncActive" />
                  <Label htmlFor="syncActive">Active</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="failed" id="syncFailed" />
                  <Label htmlFor="syncFailed">Failed / Issues</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <div className="bg-yellow-100 border-2 border-yellow-400 p-4 rounded-lg mt-4">
            <h4 className="font-semibold text-yellow-900 mb-2">🔗 Integration Status</h4>
            <p className="text-yellow-800 text-sm">
              <strong>Samaj Sevarth Portal Sync:</strong> This school's AEBAS data is automatically synced with Maharashtra Government's Samaj Sevarth Portal for salary and maintenance allowance processing.
            </p>
            <p className="text-yellow-800 text-sm mt-2">
              <strong>Attendance-Linked Disbursement:</strong> Enabled - All fund releases are based on biometric-verified attendance records.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Field Engineer Assignment */}
      <Card className="border-2 border-indigo-200">
        <CardHeader>
          <CardTitle>👷 Field Engineer Assignment</CardTitle>
          <CardDescription>Assigned technical support personnel</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fieldEngineerName">Field Engineer Name <span className="text-red-500">*</span></Label>
              <Input
                id="fieldEngineerName"
                {...register('fieldEngineerName')}
                placeholder="Engineer's full name"
              />
              {errors.fieldEngineerName && (
                <p className="text-red-500 text-sm">{errors.fieldEngineerName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fieldEngineerContact">Contact Number <span className="text-red-500">*</span></Label>
              <Input
                id="fieldEngineerContact"
                {...register('fieldEngineerContact')}
                placeholder="10-digit number"
                maxLength={10}
              />
              {errors.fieldEngineerContact && (
                <p className="text-red-500 text-sm">{errors.fieldEngineerContact.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fieldEngineerEmail">Email Address</Label>
              <Input
                id="fieldEngineerEmail"
                type="email"
                {...register('fieldEngineerEmail')}
                placeholder="engineer@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fieldEngineerCoverage">Schools Assigned to this FE <span className="text-red-500">*</span></Label>
              <Input
                id="fieldEngineerCoverage"
                type="number"
                min="1"
                max="100"
                {...register('fieldEngineerCoverage', { valueAsNumber: true })}
                placeholder="Number of schools"
              />
              <p className="text-xs text-gray-500">Total schools under this engineer's responsibility</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
          {isSubmitting ? 'Saving...' : 'Save PWD School Profile'}
        </Button>
      </div>
    </form>
  )
}

