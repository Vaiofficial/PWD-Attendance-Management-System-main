"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Mail, Phone, MapPin, Calendar, Shield, Bell, Globe, Save, Edit, Camera, AlertCircle, Upload, Eye, EyeOff } from "lucide-react" // Add Eye/Off icons

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    status: "",
    title: "",
    department: "",
    city: "",
    joinDate: "",
    employeeId: "",
    avatarId: "",
  })
  const [preferences, setPreferences] = useState({
    language: "en",
    notifications: true,
    emailAlerts: true,
    smsAlerts: false,
    theme: "light",
  })
  // State for password update
  const [passwordUpdateData, setPasswordUpdateData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [passwordError, setPasswordError] = useState<null | string>(null)
  const [updatingPassword, setUpdatingPassword] = useState(false)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<null | string>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://161.97.101.130:8055"

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch user profile from YOUR API route which handles Directus communication
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch('/api/auth/me')

        if (response.status === 401) {
          console.log("Not authenticated via cookie, redirecting to login...");
          window.location.href = '/login';
          return;
        }

        if (!response.ok) {
          throw new Error(`Failed to fetch profile: ${response.status}`)
        }

        const data = await response.json()
        console.log("Fetched profile ", data)

        setProfileData({
          name: data.data.first_name + " " + (data.data.last_name || ""),
          email: data.data.email,
          status: data.data.status || "",
          title: data.data.title || "User",
          department: data.data.department || "PwDs Welfare Department",
          city: data.data.location || "",
          joinDate: data.data.created_on ? new Date(data.data.created_on).toISOString().split('T')[0] : data.data.last_access ? new Date(data.data.last_access).toISOString().split('T')[0] : "",
          employeeId: data.data.id,
          avatarId: data.data.avatar || "",
        })

        if (data.data.custom_preferences) {
          setPreferences(data.data.custom_preferences)
        }
      } catch (err) {
        console.error("Error fetching profile:", err)
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred while fetching the profile.');
        }
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, [])

  // Handle changes in password update fields
  const handlePasswordUpdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setPasswordUpdateData(prev => ({
      ...prev,
      [id]: value
    }));
    // Clear specific password error when user starts typing
    if (passwordError) setPasswordError(null);
  };

  // Handle toggling password visibility
  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // Handle password update submission
  const handlePasswordUpdate = async () => {
    setUpdatingPassword(true);
    setPasswordError(null); // Clear previous errors

    // Basic client-side validation
    if (passwordUpdateData.newPassword !== passwordUpdateData.confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      setUpdatingPassword(false);
      return;
    }

    if (passwordUpdateData.newPassword.length < 8) { // Example: enforce minimum length
      setPasswordError("New password must be at least 8 characters long.");
      setUpdatingPassword(false);
      return;
    }

    try {
      const updatePayload = {
        // Include current password if Directus requires it for security (recommended)
        current_password: passwordUpdateData.currentPassword,
        password: passwordUpdateData.newPassword,
        // Do not include other fields like name, email, etc., unless also updating them here
      };

      const response = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload),
      });

      if (response.status === 401) {
        setError("Not authenticated. Please log in first.");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error || `Failed to update password: ${response.status}`);
      }

      // If successful
      console.log("Password updated successfully!");
      // Optionally clear the password fields
      setPasswordUpdateData({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      // Optionally show a success message (could be a toast notification)
      alert("Password updated successfully!"); // Simple alert, consider using a toast library

    } catch (err) {
      console.error("Error updating password:", err);
      if (err instanceof Error) {
        setPasswordError(err.message);
      } else {
        setPasswordError('An unexpected error occurred while updating the password.');
      }
    } finally {
      setUpdatingPassword(false);
    }
  };

  const avatarUrl = profileData.avatarId ? `/api/auth/avatar?cacheBust=${profileData.avatarId}` : '/api/auth/avatar';

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/auth/upload-avatar', {
        method: 'POST',
        body: formData,
      });

      if (response.status === 401) {
        setError("Not authenticated. Please log in first.");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error || `Failed to upload image: ${response.status}`);
      }

      console.log("Image uploaded successfully!");
      // The avatarId in profileData will update on next fetch, triggering a URL change and UI refresh

    } catch (err) {
      console.error("Error uploading image:", err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while uploading the image.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCameraClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setError("Please select an image file (JPEG, PNG, etc.).");
        return;
      }
      handleImageUpload(file);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true)
    try {
      const updatePayload = {
        first_name: profileData.name.split(' ')[0],
        last_name: profileData.name.split(' ').slice(1).join(' '),
        email: profileData.email,
        title: profileData.title,
        location: profileData.city,
      }

      const response = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload),
      })

      if (response.status === 401) {
        setError("Not authenticated. Please log in first.")
        return
      }

      if (!response.ok) {
        throw new Error(`Failed to update profile: ${response.status}`)
      }

      const updatedData = await response.json();
      setIsEditing(false)
    } catch (err) {
      console.error("Error saving profile:", err)
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while saving the profile.');
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#fbac1b] mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Error Loading Profile</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Profile Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your account information and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary Card */}
          <div className="lg:col-span-1">
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader className="text-center pb-4">
                <div className="relative mx-auto mb-4">
                  <Avatar className="w-24 h-24 mx-auto">
                    <AvatarImage src={avatarUrl} />
                    <AvatarFallback className="bg-gradient-to-br from-[#fbac1b] to-amber-500 text-black text-2xl font-bold">
                      {profileData.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="sm"
                    className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                    onClick={handleCameraClick}
                    disabled={uploading}
                    title="Change Profile Picture"
                  >
                    {uploading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <CardTitle className="text-xl">{profileData.name}</CardTitle>
                <CardDescription className="text-sm">{profileData.title}</CardDescription>
                <Badge variant="outline" className="mt-2 border-[#fbac1b] text-[#fbac1b]">
                  {profileData.department}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-[#fbac1b]" />
                  <span className="text-gray-600 dark:text-gray-400">{profileData.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="w-4 h-4 text-[#fbac1b]">•</span>
                  <span className="text-gray-600 dark:text-gray-400">Status: <span className={profileData.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>{profileData.status}</span></span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-[#fbac1b]" />
                  <span className="text-gray-600 dark:text-gray-400">{profileData.city}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-[#fbac1b]" />
                  <span className="text-gray-600 dark:text-gray-400">Joined {profileData.joinDate}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="personal" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3 bg-white/50 dark:bg-gray-800/50">
                <TabsTrigger
                  value="personal"
                  className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black"
                >
                  Personal Info
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black"
                >
                  Security
                </TabsTrigger>
                <TabsTrigger
                  value="preferences"
                  className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black"
                >
                  Preferences
                </TabsTrigger>
              </TabsList>

              {/* Personal Information Tab */}
              <TabsContent value="personal">
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5 text-[#fbac1b]" />
                        Personal Information
                      </CardTitle>
                      <CardDescription>Update your personal details and contact information</CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(!isEditing)}
                      className="border-[#fbac1b] text-[#fbac1b] hover:bg-[#fbac1b] hover:text-black"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      {isEditing ? "Cancel" : "Edit"}
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          value={profileData.name}
                          disabled={!isEditing}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="employeeId">Employee ID</Label>
                        <Input
                          id="employeeId"
                          value={profileData.employeeId}
                          disabled
                          className="bg-gray-100 dark:bg-gray-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={profileData.email}
                          disabled={!isEditing}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Input
                          id="status"
                          value={profileData.status}
                          disabled
                          className="bg-gray-100 dark:bg-gray-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={profileData.title}
                          disabled={!isEditing}
                          onChange={(e) => setProfileData({ ...profileData, title: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={profileData.city}
                          disabled={!isEditing}
                          onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                        />
                      </div>
                    </div>
                    {isEditing && (
                      <div className="flex justify-end gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setIsEditing(false)}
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
                            <div className="flex items-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Saving...
                            </div>
                          ) : (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Save Changes
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security">
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#fbac1b]" />
                      Security Settings
                    </CardTitle>
                    <CardDescription>Manage your password and security preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPasswords.current ? "text" : "password"}
                            value={passwordUpdateData.currentPassword}
                            onChange={handlePasswordUpdateChange}
                            placeholder="Enter current password"
                          />
                          <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            onClick={() => togglePasswordVisibility('current')}
                          >
                            {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showPasswords.new ? "text" : "password"}
                            value={passwordUpdateData.newPassword}
                            onChange={handlePasswordUpdateChange}
                            placeholder="Enter new password"
                          />
                          <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            onClick={() => togglePasswordVisibility('new')}
                          >
                            {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                        <div className="relative">
                          <Input
                            id="confirmNewPassword"
                            type={showPasswords.confirm ? "text" : "password"}
                            value={passwordUpdateData.confirmNewPassword}
                            onChange={handlePasswordUpdateChange}
                            placeholder="Confirm new password"
                          />
                          <button
                            type="button"
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            onClick={() => togglePasswordVisibility('confirm')}
                          >
                            {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                    {passwordError && <div className="text-sm text-red-600">{passwordError}</div>}
                    <Button
                      onClick={handlePasswordUpdate}
                      className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                      disabled={updatingPassword}
                    >
                      {updatingPassword ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Updating...
                        </div>
                      ) : (
                        "Update Password"
                      )}
                    </Button>
                    <Separator />
                    <div className="space-y-4">
                      <h4 className="font-medium">Two-Factor Authentication</h4>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">SMS Authentication</p>
                          <p className="text-xs text-gray-500">Receive codes via SMS</p>
                        </div>
                        <Switch />
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Email Authentication</p>
                          <p className="text-xs text-gray-500">Receive codes via email</p>
                        </div>
                        <Switch />
                      </div>
                    </div>
                    {/* Removed the old Update Security Settings button as it's now specific to password */}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Preferences Tab */}
              <TabsContent value="preferences">
                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-[#fbac1b]" />
                      Preferences
                    </CardTitle>
                    <CardDescription>Customize your experience and notification settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <h4 className="font-medium flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Language & Region
                      </h4>
                      <div className="space-y-2">
                        <Label htmlFor="language">Preferred Language</Label>
                        <Select
                          value={preferences.language}
                          onValueChange={(value) => setPreferences({ ...preferences, language: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">🇺🇸 English</SelectItem>
                            <SelectItem value="hi">🇮🇳 हिंदी</SelectItem>
                            <SelectItem value="mr">🇮🇳 मराठी</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Separator />
                    <div className="space-y-4">
                      <h4 className="font-medium">Notification Settings</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Push Notifications</p>
                            <p className="text-xs text-gray-500">Receive notifications in the app</p>
                          </div>
                          <Switch
                            checked={preferences.notifications}
                            onCheckedChange={(checked) => setPreferences({ ...preferences, notifications: checked })}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Email Alerts</p>
                            <p className="text-xs text-gray-500">Receive important updates via email</p>
                          </div>
                          <Switch
                            checked={preferences.emailAlerts}
                            onCheckedChange={(checked) => setPreferences({ ...preferences, emailAlerts: checked })}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">SMS Alerts</p>
                            <p className="text-xs text-gray-500">Receive critical alerts via SMS</p>
                          </div>
                          <Switch
                            checked={preferences.smsAlerts}
                            onCheckedChange={(checked) => setPreferences({ ...preferences, smsAlerts: checked })}
                          />
                        </div>
                      </div>
                    </div>
                    <Button
                      className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                      onClick={handleSave} // Use handleSave for preferences too
                    >
                      Save Preferences
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          disabled={uploading}
        />
      </div>
    </div>
  )
}