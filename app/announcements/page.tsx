"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Megaphone, Plus, Calendar, User, Filter, Search, Edit, Trash2, Eye, Clock, AlertCircle } from "lucide-react"
import { useAnnouncements } from "@/hooks/useAnnouncements"
import { toast } from "@/lib/toast"

export default function AnnouncementsPage() {
  const [isCreating, setIsCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [schoolFilter, setSchoolFilter] = useState("")
  const [districtFilter, setDistrictFilter] = useState("")

  // Use the announcements hook
  const { 
    announcements, 
    loading, 
    error, 
    meta, 
    searchAnnouncements, 
    filterByDate, 
    filterBySchool, 
    filterByDistrict,
    refresh,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement 
  } = useAnnouncements({
    search: searchTerm,
    schoolId: schoolFilter,
    districtId: districtFilter,
    status: filterStatus !== "all" ? filterStatus : undefined
  })

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    content: "",
    priority: "medium",
    targetAudience: "all",
    expiresAt: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState("")
  const [formSuccess, setFormSuccess] = useState("")
  
  // Edit state
  const [isEditing, setIsEditing] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState<any>(null)
  const [editForm, setEditForm] = useState({
    title: "",
    content: "",
    priority: "medium",
    targetAudience: "all"
  })
  
  // Delete confirmation state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [announcementToDelete, setAnnouncementToDelete] = useState<any>(null)

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800 border-red-200"
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low": return "bg-green-100 text-green-800 border-green-200"
      default: return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-blue-100 text-blue-800 border-blue-200"
      case "expired": return "bg-gray-100 text-gray-800 border-gray-200"
      case "draft": return "bg-orange-100 text-orange-800 border-orange-200"
      default: return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Edit handlers
  const handleEditClick = (announcement: any) => {
    setEditingAnnouncement(announcement)
    setEditForm({
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority,
      targetAudience: announcement.targetAudience
    })
    setIsEditing(true)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAnnouncement) return

    setIsSubmitting(true)
    setFormError("")
    setFormSuccess("")

    try {
      const result = await updateAnnouncement(editingAnnouncement.id, editForm)
      
      if (result.success) {
        toast.success("Announcement Updated", "The announcement has been successfully updated.")
        setIsEditing(false)
        setEditingAnnouncement(null)
        setEditForm({ title: "", content: "", priority: "medium", targetAudience: "all" })
      } else {
        toast.error("Update Failed", result.error || "Failed to update announcement")
        setFormError(result.error || "Failed to update announcement")
      }
    } catch (error) {
      toast.error("Update Error", "An unexpected error occurred while updating the announcement.")
      setFormError("An unexpected error occurred")
      console.error("Edit error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Delete handlers
  const handleDeleteClick = (announcement: any) => {
    setAnnouncementToDelete(announcement)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!announcementToDelete) return

    setIsSubmitting(true)
    setFormError("")
    setFormSuccess("")

    try {
      const result = await deleteAnnouncement(announcementToDelete.id)
      
      if (result.success) {
        toast.success("Announcement Deleted", "The announcement has been successfully deleted.")
        setIsDeleteDialogOpen(false)
        setAnnouncementToDelete(null)
      } else {
        toast.error("Delete Failed", result.error || "Failed to delete announcement")
        setFormError(result.error || "Failed to delete announcement")
      }
    } catch (error) {
      toast.error("Delete Error", "An unexpected error occurred while deleting the announcement.")
      setFormError("An unexpected error occurred")
      console.error("Delete error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false)
    setAnnouncementToDelete(null)
  }

  // Handle search with debouncing
  const handleSearch = (value: string) => {
    setSearchTerm(value)
    if (value.trim()) {
      searchAnnouncements(value)
    } else {
      refresh()
    }
  }


  // Handle school filter
  const handleSchoolFilter = (value: string) => {
    setSchoolFilter(value)
    if (value) {
      filterBySchool(value)
    } else {
      refresh()
    }
  }

  // Handle district filter
  const handleDistrictFilter = (value: string) => {
    setDistrictFilter(value)
    if (value) {
      filterByDistrict(value)
    } else {
      refresh()
    }
  }

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("")
    setSchoolFilter("")
    setDistrictFilter("")
    setFilterStatus("all")
    refresh()
  }

  const handleCreateAnnouncement = async () => {
    // Clear previous messages
    setFormError("")
    setFormSuccess("")
    
    // Validate form
    if (!newAnnouncement.content.trim()) {
      setFormError("Announcement content is required")
      return
    }
    
    if (newAnnouncement.content.length < 10) {
      setFormError("Announcement content must be at least 10 characters long")
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const result = await createAnnouncement({
        title: newAnnouncement.title || newAnnouncement.content.substring(0, 50),
        content: newAnnouncement.content,
        priority: newAnnouncement.priority,
        targetAudience: newAnnouncement.targetAudience,
        schoolId: 19, // Default school ID
        districtId: 26 // Default district ID
      })
      
      if (result.success) {
        toast.success("Announcement Created", "The announcement has been successfully created.")
        setFormSuccess("Announcement created successfully!")
        setNewAnnouncement({
          title: "",
          content: "",
          priority: "medium",
          targetAudience: "all",
          expiresAt: ""
        })
        setIsCreating(false)
        
        // Clear success message after 3 seconds
        setTimeout(() => setFormSuccess(""), 3000)
      } else {
        toast.error("Creation Failed", result.error || "Failed to create announcement")
        setFormError(result.error || "Failed to create announcement")
      }
    } catch (error) {
      setFormError("An unexpected error occurred. Please try again.")
      console.error("Error creating announcement:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Announcements</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage and view important announcements for the system</p>
        </div>

        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search announcements..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Clear Filters Button */}
          <div className="flex gap-2 items-center">
            <Button 
              onClick={clearFilters}
              variant="outline"
              size="sm"
              className="whitespace-nowrap"
            >
              Clear Filters
            </Button>
          </div>
          
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                <Plus className="w-4 h-4 mr-2" />
                New Announcement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Announcement</DialogTitle>
                <DialogDescription>
                  Create a new announcement to share important information with users.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {/* Success/Error Messages */}
                {formSuccess && (
                  <div className="p-3 bg-green-100 border border-green-200 text-green-800 rounded-md">
                    {formSuccess}
                  </div>
                )}
                {formError && (
                  <div className="p-3 bg-red-100 border border-red-200 text-red-800 rounded-md">
                    {formError}
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="title">Title (Optional)</Label>
                  <Input
                    id="title"
                    placeholder="Enter announcement title (optional)"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  />
                  <p className="text-xs text-gray-500">If left empty, the first 50 characters of content will be used as title</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Content *</Label>
                  <Textarea
                    id="content"
                    placeholder="Enter announcement content (minimum 10 characters)"
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                    rows={4}
                    className={formError && !newAnnouncement.content.trim() ? "border-red-300" : ""}
                  />
                  <p className="text-xs text-gray-500">
                    {newAnnouncement.content.length}/10 minimum characters
                    {newAnnouncement.content.length > 0 && newAnnouncement.content.length < 10 && (
                      <span className="text-red-500 ml-2">({10 - newAnnouncement.content.length} more needed)</span>
                    )}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={newAnnouncement.priority}
                      onValueChange={(value) => setNewAnnouncement({ ...newAnnouncement, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="audience">Target Audience</Label>
                    <Select
                      value={newAnnouncement.targetAudience}
                      onValueChange={(value) => setNewAnnouncement({ ...newAnnouncement, targetAudience: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="staff">Staff Only</SelectItem>
                        <SelectItem value="admin">Administrators Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiresAt">Expires At</Label>
                  <Input
                    id="expiresAt"
                    type="datetime-local"
                    value={newAnnouncement.expiresAt}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, expiresAt: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsCreating(false)
                    setFormError("")
                    setFormSuccess("")
                    setNewAnnouncement({
                      title: "",
                      content: "",
                      priority: "medium",
                      targetAudience: "all",
                      expiresAt: ""
                    })
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateAnnouncement} 
                  className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                  disabled={isSubmitting || !newAnnouncement.content.trim() || newAnnouncement.content.length < 10}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    "Create Announcement"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Edit Announcement Dialog */}
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit Announcement</DialogTitle>
                <DialogDescription>
                  Update the announcement information below.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleEditSubmit}>
                <div className="space-y-4">
                  {/* Success/Error Messages */}
                  {formSuccess && (
                    <div className="p-3 bg-green-100 border border-green-200 text-green-800 rounded-md">
                      {formSuccess}
                    </div>
                  )}
                  {formError && (
                    <div className="p-3 bg-red-100 border border-red-200 text-red-800 rounded-md">
                      {formError}
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="edit-title">Title</Label>
                    <Input
                      id="edit-title"
                      placeholder="Enter announcement title"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-content">Content *</Label>
                    <Textarea
                      id="edit-content"
                      placeholder="Enter announcement content (minimum 10 characters)"
                      value={editForm.content}
                      onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                      rows={4}
                      className={formError && !editForm.content.trim() ? "border-red-300" : ""}
                    />
                    <p className="text-xs text-gray-500">
                      {editForm.content.length}/10 minimum characters
                      {editForm.content.length > 0 && editForm.content.length < 10 && (
                        <span className="text-red-500 ml-2">({10 - editForm.content.length} more needed)</span>
                      )}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-priority">Priority</Label>
                      <Select
                        value={editForm.priority}
                        onValueChange={(value) => setEditForm({ ...editForm, priority: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-audience">Target Audience</Label>
                      <Select
                        value={editForm.targetAudience}
                        onValueChange={(value) => setEditForm({ ...editForm, targetAudience: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Users</SelectItem>
                          <SelectItem value="staff">Staff Only</SelectItem>
                          <SelectItem value="admin">Administrators Only</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={() => {
                      setIsEditing(false)
                      setFormError("")
                      setFormSuccess("")
                      setEditingAnnouncement(null)
                      setEditForm({ title: "", content: "", priority: "medium", targetAudience: "all" })
                    }}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                    disabled={isSubmitting || !editForm.content.trim() || editForm.content.length < 10}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                        Updating...
                      </>
                    ) : (
                      "Update Announcement"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Announcement</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this announcement? This action cannot be undone.
                  {announcementToDelete && (
                    <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                      <span className="font-medium text-sm">"{announcementToDelete.title || announcementToDelete.content.substring(0, 50)}..."</span>
                    </div>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={handleCancelDelete} disabled={isSubmitting}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleConfirmDelete}
                  disabled={isSubmitting}
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Deleting...
                    </>
                  ) : (
                    "Delete Announcement"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Announcements List */}
        <div className="space-y-4">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#fbac1b]"></div>
              <span className="ml-2 text-gray-600 dark:text-gray-400">Loading announcements...</span>
            </div>
          )}
          
          {error && (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <p className="text-red-600 dark:text-red-400 mb-2">Error loading announcements</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{error}</p>
                <Button onClick={refresh} variant="outline">
                  Try Again
                </Button>
              </div>
            </div>
          )}
          
          {!loading && !error && announcements.length === 0 && (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <Megaphone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No announcements found</p>
                <p className="text-sm text-gray-500 dark:text-gray-500">Try adjusting your filters or create a new announcement</p>
              </div>
            </div>
          )}
          
          {!loading && !error && announcements.map((announcement) => (
            <Card key={announcement.id} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-xl">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-xl">{announcement.title}</CardTitle>
                      <Badge className={getPriorityColor(announcement.priority)}>
                        {announcement.priority.toUpperCase()}
                      </Badge>
                      <Badge className={getStatusColor(announcement.status)}>
                        {announcement.status.toUpperCase()}
                      </Badge>
                    </div>
                    <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
                      {announcement.content}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEditClick(announcement)}
                      disabled={isSubmitting}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteClick(announcement)}
                      disabled={isSubmitting}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{announcement.author}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Created: {formatDate(announcement.createdAt)}</span>
                    </div>
                    {announcement.expiresAt && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Expires: {formatDate(announcement.expiresAt)}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span>Read: {announcement.readCount}/{announcement.totalRecipients}</span>
                    <span>Audience: {announcement.targetAudience}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pagination */}
        {!loading && !error && announcements.length > 0 && meta.hasMore && (
          <div className="flex justify-center mt-6">
            <Button 
              onClick={() => {
                // Load more functionality would go here
                console.log('Load more clicked')
              }}
              variant="outline"
              className="bg-white/80 dark:bg-gray-800/80"
            >
              Load More Announcements
            </Button>
          </div>
        )}

        {/* Results Summary */}
        {!loading && !error && announcements.length > 0 && (
          <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
            Showing {announcements.length} of {meta.total} announcements
          </div>
        )}

      </div>
    </div>
  )
}
