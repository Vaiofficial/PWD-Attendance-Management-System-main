'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Phone, Mail, MessageSquare, Clock, User, AlertTriangle, CheckCircle, Languages, ChevronLeft, ChevronRight, Search, Filter } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useSchools } from '@/hooks/useSchools'
import { toast } from '@/lib/toast'

interface SupportTicket {
  id: string
  ticket_id: number
  subject: string
  status: string
  priority: string
  ticket_type: string
  school_id: number | null
  device_id: number | null
  user_id: number
  assigned_to_user_id: number | null
  email: string
  description: string
  full_name: string | null
  phone_number: string | null
  created_at: string | null
  updated_at: string | null
  school: string
  created: string
  category: string
}

type ValidationErrors = {
  full_name?: string
  email?: string
  ticket_type?: string
  subject?: string
  description?: string
  user_id?: string
}

export default function HelpDeskPage() {
  const [ticketForm, setTicketForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    school_id: "",
    device_id: "",
    ticket_type: "",
    priority: "",
    subject: "",
    description: "",
    user_id: ""
  })

  // Validation and submission states
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Support tickets state
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalTickets, setTotalTickets] = useState(0)
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [ticketTypeFilter, setTicketTypeFilter] = useState('')

  const t = useTranslations("HelpDesk")
  const { schools: schoolsData, loading: schoolsLoading } = useSchools()

  // Format schools for dropdown
  const formattedSchools = schoolsData.map((school) => ({
    id: school.school_id,
    name: school.school_name,
    code: school.school_code || `SCH${school.school_id}`,
    display: `${school.school_name} (${school.school_code || `SCH${school.school_id}`})`
  }))

  // Fetch support tickets from API
  const fetchTickets = async (page: number = 1) => {
    setLoading(true)
    setError(null)
    
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(searchQuery && { search: searchQuery }),
        ...(statusFilter && { status: statusFilter }),
        ...(priorityFilter && { priority: priorityFilter }),
        ...(ticketTypeFilter && { ticket_type: ticketTypeFilter })
      })
      
      const response = await fetch(`/api/support-tickets?${params}`)
      const data = await response.json()
      
      if (data.success) {
        setTickets(data.data)
        setTotalPages(data.meta.totalPages)
        setTotalTickets(data.meta.total)
        setCurrentPage(page)
      } else {
        setError(data.error || 'Failed to fetch tickets')
      }
    } catch (err) {
      setError('Failed to fetch tickets')
      console.error('Error fetching tickets:', err)
    } finally {
      setLoading(false)
    }
  }

  // Load tickets on component mount and when filters change
  useEffect(() => {
    fetchTickets(1)
  }, [searchQuery, statusFilter, priorityFilter, ticketTypeFilter])

  // Handle pagination
  const handlePageChange = (page: number) => {
    fetchTickets(page)
  }

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
  }

  // Handle filter changes
  const handleFilterChange = (filterType: string, value: string) => {
    switch (filterType) {
      case 'status':
        setStatusFilter(value)
        break
      case 'priority':
        setPriorityFilter(value)
        break
      case 'ticket_type':
        setTicketTypeFilter(value)
        break
    }
    setCurrentPage(1)
  }

  // Get status badge variant
  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
      case 'not fixed':
        return 'destructive'
      case 'in-progress':
      case 'in progress':
        return 'default'
      case 'resolved':
      case 'closed':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  // Get priority badge variant
  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'destructive'
      case 'medium':
        return 'default'
      case 'low':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  // Validation functions
  const validateField = (field: keyof ValidationErrors, value: string): string | undefined => {
    switch (field) {
      case 'full_name':
        if (!value.trim()) return 'Full name is required'
        if (value.trim().length < 2) return 'Full name must be at least 2 characters'
        return undefined
      case 'email':
        if (!value.trim()) return 'Email is required'
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value.trim())) return 'Please enter a valid email address'
        return undefined
      case 'ticket_type':
        if (!value.trim()) return 'Category is required'
        return undefined
      case 'subject':
        if (!value.trim()) return 'Subject is required'
        if (value.trim().length < 5) return 'Subject must be at least 5 characters'
        return undefined
      case 'description':
        if (!value.trim()) return 'Description is required'
        if (value.trim().length < 10) return 'Description must be at least 10 characters'
        if (value.trim().length > 2000) return 'Description must be less than 2000 characters'
        // Check for error message patterns that shouldn't be in description
        if (value.includes('Directus API error') || value.includes('VALUE_TOO_LONG') || value.includes('INVALID_FOREIGN_KEY')) {
          return 'Please describe your issue, not paste error messages'
        }
        return undefined
      case 'user_id':
        if (value.trim() && (isNaN(Number(value)) || Number(value) !== 3)) {
          return 'User ID must be 3 (or leave empty for default)'
        }
        return undefined
      default:
        return undefined
    }
  }

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {}
    let isValid = true

    // Validate required fields
    const requiredFields: (keyof ValidationErrors)[] = ['full_name', 'email', 'ticket_type', 'subject', 'description']
    
    requiredFields.forEach(field => {
      const error = validateField(field, ticketForm[field as keyof typeof ticketForm])
      if (error) {
        errors[field] = error
        isValid = false
      }
    })

    setValidationErrors(errors)
    return isValid
  }

  const clearFieldError = (field: keyof ValidationErrors) => {
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    setSubmitError(null)
    setValidationErrors({})

    // Validate form
    if (!validateForm()) {
      toast.error("Validation Error", "Please fix the errors below and try again")
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare payload according to the API structure
      const ticketPayload = {
        ticket_type: ticketForm.ticket_type,
        subject: ticketForm.subject,
        priority: ticketForm.priority || "Medium",
        user_id: ticketForm.user_id || "3", // Default to user_id 3
        school_id: ticketForm.school_id || null,
        device_id: ticketForm.device_id || null,
        email: ticketForm.email,
        description: ticketForm.description,
        full_name: ticketForm.full_name,
        phone_number: ticketForm.phone_number || null
      };

      console.log("Submitting ticket with payload:", ticketPayload);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch('/api/support-tickets', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(ticketPayload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      let responseData;
      try {
        const responseText = await response.text();
        console.log("Raw response text:", responseText);
        
        if (!responseText || responseText.trim() === '') {
          throw new Error("Empty response from server");
        }
        
        responseData = JSON.parse(responseText);
        console.log("Parsed response data:", responseData);
      } catch (parseError) {
        console.error("Failed to parse response:", parseError);
        throw new Error("Invalid response from server. Please try again.");
      }

      if (!response.ok) {
        console.error("Error response from server:", responseData);
        const errorMessage = responseData?.error || responseData?.details || `Server error: ${response.status} ${response.statusText}`;
        throw new Error(errorMessage);
      }

      // Check if response has expected structure
      if (!responseData || typeof responseData !== 'object') {
        throw new Error("Invalid response format from server");
      }

      // Check if response is an empty object (common issue)
      if (Object.keys(responseData).length === 0) {
        throw new Error("Empty response object from server");
      }

      // Reset form on success
      setTicketForm({
        full_name: "",
        email: "",
        phone_number: "",
        school_id: "",
        device_id: "",
        ticket_type: "",
        priority: "",
        subject: "",
        description: "",
        user_id: ""
      });

      // Show success toast
      toast.success("Ticket Submitted Successfully!", 
        responseData.data?.ticket_id 
          ? `Your ticket ID is: ${responseData.data.ticket_id}` 
          : "Your support ticket has been submitted"
      );

    } catch (error) {
      console.error("Error submitting ticket:", error);
      let errorMessage = 'Unknown error occurred';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      } else if (error && typeof error === 'object') {
        errorMessage = JSON.stringify(error);
      }
      
      setSubmitError(errorMessage)
      
      // Show error toast with specific error handling
      if (errorMessage.includes('Failed to create support ticket')) {
        toast.error("Submission Failed", "Unable to create support ticket. Please try again or contact support.")
      } else if (errorMessage.includes('Network') || errorMessage.includes('fetch') || errorMessage.includes('AbortError')) {
        toast.error("Network Error", "Please check your internet connection and try again.")
      } else if (errorMessage.includes('Invalid response from server') || errorMessage.includes('Empty response from server')) {
        toast.error("Server Error", "The server returned an invalid response. Please try again.")
      } else if (errorMessage.includes('Invalid response format from server')) {
        toast.error("Server Error", "The server returned an unexpected response format. Please try again.")
      } else if (errorMessage.includes('Empty response object from server')) {
        toast.error("Server Error", "The server returned an empty response. Please try again.")
      } else if (errorMessage.includes('Server error:')) {
        toast.error("Server Error", errorMessage)
      } else if (errorMessage.includes('Error response from server: {}')) {
        toast.error("Server Error", "The server returned an empty error response. Please try again.")
      } else if (errorMessage.includes('timeout') || errorMessage.includes('Timeout')) {
        toast.error("Request Timeout", "The request took too long to complete. Please try again.")
      } else {
        toast.error("Submission Failed", errorMessage)
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
                {t("title")}
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                {t("subtitle")}
              </p>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                  <Phone className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-100">
                    {t("emergencySupport")}: {t("emergencyNumber")}
                  </h3>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {t("available247")}
                  </p>
                </div>
              </div>
              <Button className="bg-red-500 hover:bg-red-600 text-white">
                <Phone className="h-4 w-4 mr-2" />
                {t("callNow")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="create" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="create" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              {t("newTicket")}
            </TabsTrigger>
            <TabsTrigger value="track" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              {t("trackTicket")}
            </TabsTrigger>
            <TabsTrigger value="faq" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              {t("faq")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <MessageSquare className="h-5 w-5 text-[#fbac1b]" />
                  {t("newTicket")}
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  {t("submitIssues")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitTicket} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">{t("fullName")} <span className="text-red-500">*</span></Label>
                      <Input
                        id="name"
                        value={ticketForm.full_name}
                        onChange={(e) => {
                          setTicketForm({...ticketForm, full_name: e.target.value})
                          clearFieldError('full_name')
                        }}
                        className={validationErrors.full_name ? 'border-red-500 focus:border-red-500' : ''}
                        required
                      />
                      {validationErrors.full_name && (
                        <p className="text-sm text-red-500">{validationErrors.full_name}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">{t("email")} <span className="text-red-500">*</span></Label>
                      <Input
                        id="email"
                        type="email"
                        value={ticketForm.email}
                        onChange={(e) => {
                          setTicketForm({...ticketForm, email: e.target.value})
                          clearFieldError('email')
                        }}
                        className={validationErrors.email ? 'border-red-500 focus:border-red-500' : ''}
                        required
                      />
                      {validationErrors.email && (
                        <p className="text-sm text-red-500">{validationErrors.email}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t("phoneNumber")}</Label>
                      <Input
                        id="phone"
                        value={ticketForm.phone_number}
                        onChange={(e) => setTicketForm({...ticketForm, phone_number: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="school">{t("schoolCode")}</Label>
                      <Select 
                        value={ticketForm.school_id} 
                        onValueChange={(value) => setTicketForm({...ticketForm, school_id: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a school" />
                        </SelectTrigger>
                        <SelectContent>
                          {schoolsLoading ? (
                            <SelectItem value="loading" disabled>Loading schools...</SelectItem>
                          ) : formattedSchools.length > 0 ? (
                            formattedSchools.map((school) => (
                              <SelectItem key={school.id} value={school.id.toString()}>
                                {school.display}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-schools" disabled>No schools available</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="deviceId">{t("deviceId")}</Label>
                      <Input
                        id="deviceId"
                        placeholder={t("deviceIdExample")}
                        value={ticketForm.device_id}
                        onChange={(e) => setTicketForm({...ticketForm, device_id: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">{t("category")} <span className="text-red-500">*</span></Label>
                      <Select 
                        value={ticketForm.ticket_type} 
                        onValueChange={(value) => {
                          setTicketForm({...ticketForm, ticket_type: value})
                          clearFieldError('ticket_type')
                        }}
                      >
                        <SelectTrigger className={validationErrors.ticket_type ? 'border-red-500 focus:border-red-500' : ''}>
                          <SelectValue placeholder={t("selectCategory")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="issue">Issue</SelectItem>
                          <SelectItem value="request">Request</SelectItem>
                          <SelectItem value="bug">Bug</SelectItem>
                          <SelectItem value="feature">Feature</SelectItem>
                          <SelectItem value="technical">Technical</SelectItem>
                          <SelectItem value="device">Device</SelectItem>
                          <SelectItem value="attendance">Attendance</SelectItem>
                          <SelectItem value="login">Login</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      {validationErrors.ticket_type && (
                        <p className="text-sm text-red-500">{validationErrors.ticket_type}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="device">Device ID (Optional)</Label>
                      <Input
                        id="device"
                        type="number"
                        placeholder="Enter device ID if applicable"
                        value={ticketForm.device_id}
                        onChange={(e) => setTicketForm({...ticketForm, device_id: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priority">{t("priority")}</Label>
                      <Select 
                        value={ticketForm.priority} 
                        onValueChange={(value) => setTicketForm({...ticketForm, priority: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("selectPriority")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="userId">User ID (Optional)</Label>
                      <Input
                        id="userId"
                        type="number"
                        placeholder="Enter 3 (or leave empty for default)"
                        value={ticketForm.user_id}
                        onChange={(e) => {
                          setTicketForm({...ticketForm, user_id: e.target.value})
                          clearFieldError('user_id')
                        }}
                        className={validationErrors.user_id ? 'border-red-500 focus:border-red-500' : ''}
                        min="1"
                        max="999"
                      />
                      {validationErrors.user_id && (
                        <p className="text-sm text-red-500">{validationErrors.user_id}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">{t("subject")} <span className="text-red-500">*</span></Label>
                    <Input
                      id="subject"
                      value={ticketForm.subject}
                      onChange={(e) => {
                        setTicketForm({...ticketForm, subject: e.target.value})
                        clearFieldError('subject')
                      }}
                      className={validationErrors.subject ? 'border-red-500 focus:border-red-500' : ''}
                      required
                    />
                    {validationErrors.subject && (
                      <p className="text-sm text-red-500">{validationErrors.subject}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">{t("description")} <span className="text-red-500">*</span></Label>
                    <Textarea
                      id="description"
                      rows={4}
                      value={ticketForm.description}
                      onChange={(e) => {
                        setTicketForm({...ticketForm, description: e.target.value})
                        clearFieldError('description')
                      }}
                      className={validationErrors.description ? 'border-red-500 focus:border-red-500' : ''}
                      required
                    />
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>{ticketForm.description.length} / 2000 characters</span>
                      {ticketForm.description.length > 1800 && (
                        <span className="text-amber-600">Approaching character limit</span>
                      )}
                    </div>
                    {validationErrors.description && (
                      <p className="text-sm text-red-500">{validationErrors.description}</p>
                    )}
                  </div>
                  {/* Error display */}
                  {submitError && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                      <div className="flex">
                        <AlertTriangle className="h-5 w-5 text-red-400" />
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-red-800">Submission Error</h3>
                          <div className="mt-2 text-sm text-red-700">
                            <p>{submitError}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                        Submitting...
                      </>
                    ) : (
                      t("submitTicket")
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="track" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">{t("trackTicket")}</CardTitle>
                <CardDescription>
                  Showing {tickets.length} of {totalTickets} tickets
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Search and Filters */}
                <div className="mb-6 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                          placeholder="Search tickets by subject..."
                          value={searchQuery}
                          onChange={(e) => handleSearch(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Select value={statusFilter || "all"} onValueChange={(value) => handleFilterChange('status', value === "all" ? "" : value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="open">Open</SelectItem>
                          <SelectItem value="not fixed">Not Fixed</SelectItem>
                          <SelectItem value="in-progress">In Progress</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={priorityFilter || "all"} onValueChange={(value) => handleFilterChange('priority', value === "all" ? "" : value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Priority</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={ticketTypeFilter || "all"} onValueChange={(value) => handleFilterChange('ticket_type', value === "all" ? "" : value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="issue">Issue</SelectItem>
                          <SelectItem value="request">Request</SelectItem>
                          <SelectItem value="bug">Bug</SelectItem>
                          <SelectItem value="feature">Feature</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Loading State */}
                {loading && (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#fbac1b]"></div>
                    <span className="ml-2 text-gray-600 dark:text-gray-300">Loading tickets...</span>
                  </div>
                )}

                {/* Error State */}
                {error && (
                  <div className="flex items-center justify-center py-8">
                    <div className="text-center">
                      <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                      <p className="text-red-600 dark:text-red-400">{error}</p>
                      <Button 
                        onClick={() => fetchTickets(currentPage)} 
                        className="mt-2"
                        variant="outline"
                      >
                        Retry
                      </Button>
                    </div>
                  </div>
                )}

                {/* Tickets List */}
                {!loading && !error && (
                  <>
                    <div className="space-y-4">
                      {tickets.length === 0 ? (
                        <div className="text-center py-8">
                          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 dark:text-gray-300">No tickets found</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Try adjusting your search or filter criteria
                          </p>
                        </div>
                      ) : (
                        tickets.map((ticket) => (
                          <Card key={ticket.id} className="hover:shadow-md transition-all duration-300">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                      {ticket.subject}
                                    </h3>
                                    <Badge variant={getPriorityBadgeVariant(ticket.priority)}>
                                      {ticket.priority}
                                    </Badge>
                                    <Badge variant={getStatusBadgeVariant(ticket.status)}>
                                      {ticket.status}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                    {ticket.id} • {ticket.school} • {ticket.ticket_type}
                                  </p>
                                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                    {ticket.email} {ticket.full_name && `• ${ticket.full_name}`}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Created: {ticket.created}
                                    {ticket.updated_at && ` • Updated: ${new Date(ticket.updated_at).toLocaleString()}`}
                                  </p>
                                  {ticket.description && (
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">
                                      {ticket.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-6">
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          Showing {((currentPage - 1) * 10) + 1} to {Math.min(currentPage * 10, totalTickets)} of {totalTickets} tickets
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                          </Button>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                              const page = i + 1
                              return (
                                <Button
                                  key={page}
                                  variant={currentPage === page ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => handlePageChange(page)}
                                  className={currentPage === page ? "bg-[#fbac1b] text-black" : ""}
                                >
                                  {page}
                                </Button>
                              )
                            })}
                            {totalPages > 5 && (
                              <>
                                <span className="text-gray-400">...</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePageChange(totalPages)}
                                >
                                  {totalPages}
                                </Button>
                              </>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                          >
                            Next
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="faq" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">{t.faq}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    FAQ section will be implemented with common questions and solutions
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
