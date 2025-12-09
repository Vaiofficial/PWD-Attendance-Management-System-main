"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowLeft,
  Save,
  RefreshCw,
  Building,
  MapPin,
  Phone,
  User,
  Hash,
} from "lucide-react"
import { School } from "@/hooks/useSchools"
import { toast } from "@/lib/toast"

export default function SchoolEditPage() {
  const params = useParams()
  const router = useRouter()
  const schoolId = params.id as string
  
  const [school, setSchool] = useState<School | null>(null)
  const [formData, setFormData] = useState<Partial<School>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSchool = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔍 Fetching school for edit, ID:', schoolId)
        
        // Fetch single school from the dedicated API endpoint
        const response = await fetch(`/api/schools/${schoolId}`)
        const data = await response.json()
        
        console.log('📡 API Response:', data)
        
        if (data.success && data.data) {
          console.log('✅ School data loaded successfully:', data.data)
          setSchool(data.data)
          setFormData(data.data)
          
          toast.success("School Loaded", `Loaded data for ${data.data.school_name}`)
        } else {
          console.error('❌ Failed to fetch school:', data)
          setError(data.message || 'School not found')
          toast.error("Error", data.message || 'Failed to fetch school details')
        }
      } catch (err) {
        console.error('💥 Error fetching school:', err)
        setError('Failed to fetch school details')
        toast.error("Network Error", 'Failed to fetch school details. Please check your connection.')
      } finally {
        setLoading(false)
      }
    }

    if (schoolId) {
      fetchSchool()
    }
    }, [schoolId])

  const handleInputChange = (field: keyof School, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    if (!school) {
      console.error('❌ No school data available for saving')
      toast.error("Error", 'No school data available to save')
      return
    }
    
    try {
      setSaving(true)
      setError(null)
      
      console.log('💾 Saving school data:', formData)
      console.log('🏫 Original school data:', school)
      
      // Show saving toast
      const savingToast = toast.loading("Saving...", 'Updating school information')
      
      // Make PATCH request to update the school
      const response = await fetch(`/api/schools/${schoolId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })
      
      const data = await response.json()
      
      console.log('📡 Save response:', data)
      console.log('📊 Response status:', response.status)
      
      if (response.ok && data.success) {
        console.log('✅ School saved successfully:', data)
        
        // Dismiss loading toast and show success
        toast.dismiss(savingToast)
        toast.success("Success!", 'School information updated successfully')
        
        // Wait a moment then navigate back to view page
        setTimeout(() => {
          router.push(`/schools/${schoolId}`)
        }, 1500)
      } else {
        console.error('❌ Failed to save school:', data)
        setError(data.message || 'Failed to save school details')
        
        toast.dismiss(savingToast)
        toast.error("Save Failed", data.message || 'Failed to save school details')
      }
    } catch (err) {
      console.error('💥 Error saving school:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to save school details'
      setError(errorMessage)
      
      toast.dismiss(savingToast)
      toast.error("Network Error", errorMessage)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <RefreshCw className="w-8 h-8 animate-spin text-[#fbac1b]" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !school) {
	return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {error || 'School Not Found'}
              </h2>
              <Button onClick={() => router.back()} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
				</div>
				</div>
				</div>
		</div>
	)
}

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button 
              onClick={() => router.push(`/schools/${schoolId}`)}
              variant="outline"
              className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to View
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Edit School</h1>
              <p className="text-gray-600 dark:text-gray-400">{school.school_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={handleSave}
              disabled={saving}
              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black disabled:opacity-50"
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

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Basic Information */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="school_name">School Name</Label>
                <Input
                  id="school_name"
                  value={formData.school_name || ''}
                  onChange={(e) => handleInputChange('school_name', e.target.value)}
                  placeholder="Enter school name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="school_code">School Code</Label>
                <Input
                  id="school_code"
                  value={formData.school_code || ''}
                  onChange={(e) => handleInputChange('school_code', e.target.value)}
                  placeholder="Enter school code"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="establishment_year">Establishment Year</Label>
                  <Input
                    id="establishment_year"
                    type="number"
                    value={formData.establishment_year || ''}
                    onChange={(e) => handleInputChange('establishment_year', parseInt(e.target.value))}
                    placeholder="Year"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={formData.capacity || ''}
                    onChange={(e) => handleInputChange('capacity', parseInt(e.target.value))}
                    placeholder="Student capacity"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={formData.status || ''} 
                    onValueChange={(value) => handleInputChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deviceStatus">Device Status</Label>
                  <Select 
                    value={formData.deviceStatus || ''} 
                    onValueChange={(value) => handleInputChange('deviceStatus', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select device status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Online">Online</SelectItem>
                      <SelectItem value="Offline">Offline</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Location & Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address || ''}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Enter full address"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="taluka">Taluka</Label>
                  <Input
                    id="taluka"
                    value={formData.taluka || ''}
                    onChange={(e) => handleInputChange('taluka', e.target.value)}
                    placeholder="Enter taluka"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="pincode">Pincode</Label>
                  <Input
                    id="pincode"
                    type="number"
                    value={formData.pincode || ''}
                    onChange={(e) => handleInputChange('pincode', parseInt(e.target.value))}
                    placeholder="Enter pincode"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    value={formData.latitude || ''}
                    onChange={(e) => handleInputChange('latitude', e.target.value)}
                    placeholder="Enter latitude"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    value={formData.longitude || ''}
                    onChange={(e) => handleInputChange('longitude', e.target.value)}
                    placeholder="Enter longitude"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="school_contact_number">School Phone</Label>
                <Input
                  id="school_contact_number"
                  value={formData.school_contact_number || ''}
                  onChange={(e) => handleInputChange('school_contact_number', e.target.value)}
                  placeholder="Enter school phone number"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="school_email">School Email</Label>
                <Input
                  id="school_email"
                  type="email"
                  value={formData.school_email || ''}
                  onChange={(e) => handleInputChange('school_email', e.target.value)}
                  placeholder="Enter school email"
                />
              </div>
            </CardContent>
          </Card>

          {/* Principal Information */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Principal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="principal_name">Principal Name</Label>
                <Input
                  id="principal_name"
                  value={formData.principal_name || ''}
                  onChange={(e) => handleInputChange('principal_name', e.target.value)}
                  placeholder="Enter principal name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="principal_contact_number">Principal Contact</Label>
                <Input
                  id="principal_contact_number"
                  value={formData.principal_contact_number || ''}
                  onChange={(e) => handleInputChange('principal_contact_number', e.target.value)}
                  placeholder="Enter principal contact number"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="board_affiliation">Board Affiliation</Label>
                  <Input
                    id="board_affiliation"
                    type="number"
                    value={formData.board_affiliation || ''}
                    onChange={(e) => handleInputChange('board_affiliation', parseInt(e.target.value))}
                    placeholder="Board ID"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="school_type">School Type</Label>
                  <Input
                    id="school_type"
                    type="number"
                    value={formData.school_type || ''}
                    onChange={(e) => handleInputChange('school_type', parseInt(e.target.value))}
                    placeholder="School type ID"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Save Button at Bottom */}
        <div className="flex justify-center mt-8">
          <Button 
            onClick={handleSave}
            disabled={saving}
            className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black disabled:opacity-50 px-8 py-3 text-lg"
          >
            {saving ? (
              <>
                <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Save All Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}