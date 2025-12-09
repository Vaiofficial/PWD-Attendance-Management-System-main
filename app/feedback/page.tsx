'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MessageSquare, ThumbsUp, ThumbsDown, AlertTriangle, Star, Send } from 'lucide-react'

export default function FeedbackPage() {
  const [feedbackForm, setFeedbackForm] = useState({
    name: '',
    email: '',
    schoolCode: '',
    type: '',
    rating: 0,
    subject: '',
    message: ''
  })

  const [grievanceForm, setGrievanceForm] = useState({
    name: '',
    email: '',
    phone: '',
    schoolCode: '',
    category: '',
    priority: '',
    subject: '',
    description: '',
    evidence: null as File | null
  })

  const feedbacks = [
    {
      id: "FB-001",
      type: "suggestion",
      subject: "Improve device response time",
      rating: 4,
      status: "reviewed",
      school: "MH-MU-001",
      date: "2025-01-08"
    },
    {
      id: "FB-002",
      type: "complaint",
      subject: "Frequent device failures",
      rating: 2,
      status: "pending",
      school: "MH-PU-045", 
      date: "2025-01-07"
    }
  ]

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
    console.log("Submitting ticket with token:", token);
    console.log("feedbackForm data:", feedbackForm);

    try {
      const payload = {
      full_name: feedbackForm.name,
      email: feedbackForm.email,
      school_code: feedbackForm.schoolCode,
      feedback_type: feedbackForm.type,
      subject: feedbackForm.subject,
      message: feedbackForm.message,
      ratings: feedbackForm.rating,
    };

    console.log("payload:", payload);

      const response = await fetch(`${process.env.NEXT_PUBLIC_DIRECTUS_URL}/items/feedbacks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

    if (!response.ok) {
      throw new Error("Failed to submit ticket");
    }

    const data = await response.json();
    console.log("Ticket submitted:", data);

    // Optional: Reset form
    setFeedbackForm({
      name: '',
      email: '',
      schoolCode: '',
      type: '',
      rating: 0,
      subject: '',
      message: ''
    });

    alert("Your ticket has been submitted successfully!");
  } catch (error) {
    console.error("Error submitting ticket:", error);
    alert("Something went wrong while submitting the ticket.");
  }
  }

  const handleGrievanceSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const token = localStorage.getItem("access_token") || sessionStorage.getItem("access_token");

  try {
    const payload = {
      full_name: grievanceForm.name,
      email: grievanceForm.email,
      phone: grievanceForm.phone,
      school_code: grievanceForm.schoolCode,
      category: grievanceForm.category,
      priority: grievanceForm.priority,
      subject: grievanceForm.subject,
      description: grievanceForm.description,
      evidence: grievanceForm.evidence // if your Directus file upload is set up
    };

    const response = await fetch(`${process.env.NEXT_PUBLIC_DIRECTUS_URL}/items/grievances`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error("Failed to submit grievance");

    const data = await response.json();
    console.log("Grievance submitted:", data);

    setGrievanceForm({
      name: '',
      email: '',
      phone: '',
      schoolCode: '',
      category: '',
      priority: '',
      subject: '',
      description: '',
      evidence: null
    });

    alert("Your grievance has been submitted successfully!");
  } catch (error) {
    console.error("Error submitting grievance:", error);
    alert("Something went wrong while submitting the grievance.");
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
            Feedback & Grievances
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Share your feedback and raise grievances for system improvements
          </p>
        </div>

        <Tabs defaultValue="feedback" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="feedback" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Submit Feedback
            </TabsTrigger>
            <TabsTrigger value="grievance" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              File Grievance
            </TabsTrigger>
            <TabsTrigger value="status" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Track Status
            </TabsTrigger>
          </TabsList>

          <TabsContent value="feedback" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <ThumbsUp className="h-5 w-5 text-[#fbac1b]" />
                  Submit Feedback
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Help us improve the system with your valuable feedback
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleFeedbackSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fb-name">Full Name</Label>
                      <Input
                        id="fb-name"
                        value={feedbackForm.name}
                        onChange={(e) => setFeedbackForm({...feedbackForm, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fb-email">Email</Label>
                      <Input
                        id="fb-email"
                        type="email"
                        value={feedbackForm.email}
                        onChange={(e) => setFeedbackForm({...feedbackForm, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fb-school">School Code</Label>
                      <Input
                        id="fb-school"
                        placeholder="e.g., MH-MU-001"
                        value={feedbackForm.schoolCode}
                        onChange={(e) => setFeedbackForm({...feedbackForm, schoolCode: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fb-type">Feedback Type</Label>
                      <Select onValueChange={(value) => setFeedbackForm({...feedbackForm, type: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="suggestion">Suggestion</SelectItem>
                          <SelectItem value="complaint">Complaint</SelectItem>
                          <SelectItem value="appreciation">Appreciation</SelectItem>
                          <SelectItem value="feature-request">Feature Request</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Overall Rating</Label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Button
                          key={star}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFeedbackForm({...feedbackForm, rating: star})}
                          className={`p-1 ${feedbackForm.rating >= star ? 'text-yellow-500' : 'text-gray-300'}`}
                        >
                          <Star className="h-6 w-6 fill-current" />
                        </Button>
                      ))}
                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                        {feedbackForm.rating > 0 ? `${feedbackForm.rating}/5` : 'Not rated'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fb-subject">Subject</Label>
                    <Input
                      id="fb-subject"
                      value={feedbackForm.subject}
                      onChange={(e) => setFeedbackForm({...feedbackForm, subject: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="fb-message">Message</Label>
                    <Textarea
                      id="fb-message"
                      rows={4}
                      value={feedbackForm.message}
                      onChange={(e) => setFeedbackForm({...feedbackForm, message: e.target.value})}
                      required
                    />
                  </div>
                  
                  <Button type="submit" className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                    <Send className="h-4 w-4 mr-2" />
                    Submit Feedback
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="grievance" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <AlertTriangle className="h-5 w-5 text-[#fbac1b]" />
                  File Grievance
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Report serious issues or concerns that need immediate attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGrievanceSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="gr-name">Full Name</Label>
                      <Input
                        id="gr-name"
                        value={grievanceForm.name}
                        onChange={(e) => setGrievanceForm({...grievanceForm, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gr-email">Email</Label>
                      <Input
                        id="gr-email"
                        type="email"
                        value={grievanceForm.email}
                        onChange={(e) => setGrievanceForm({...grievanceForm, email: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gr-phone">Phone Number</Label>
                      <Input
                        id="gr-phone"
                        value={grievanceForm.phone}
                        onChange={(e) => setGrievanceForm({...grievanceForm, phone: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gr-school">School Code</Label>
                      <Input
                        id="gr-school"
                        placeholder="e.g., MH-MU-001"
                        value={grievanceForm.schoolCode}
                        onChange={(e) => setGrievanceForm({...grievanceForm, schoolCode: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gr-category">Category</Label>
                      <Select onValueChange={(value) => setGrievanceForm({...grievanceForm, category: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="system-failure">System Failure</SelectItem>
                          <SelectItem value="data-privacy">Data Privacy</SelectItem>
                          <SelectItem value="discrimination">Discrimination</SelectItem>
                          <SelectItem value="service-quality">Service Quality</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gr-priority">Priority</Label>
                      <Select onValueChange={(value) => setGrievanceForm({...grievanceForm, priority: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gr-subject">Subject</Label>
                    <Input
                      id="gr-subject"
                      value={grievanceForm.subject}
                      onChange={(e) => setGrievanceForm({...grievanceForm, subject: e.target.value})}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="gr-description">Detailed Description</Label>
                    <Textarea
                      id="gr-description"
                      rows={5}
                      value={grievanceForm.description}
                      onChange={(e) => setGrievanceForm({...grievanceForm, description: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gr-evidence">Supporting Evidence (Optional)</Label>
                    <Input
                      id="gr-evidence"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) => setGrievanceForm({...grievanceForm, evidence: e.target.files?.[0] || null})}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                    </p>
                  </div>
                  
                  <Button type="submit" className="bg-red-500 hover:bg-red-600 text-white">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    File Grievance
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="status" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Track Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {feedbacks.map((feedback) => (
                    <Card key={feedback.id} className="hover:shadow-md transition-all duration-300">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {feedback.subject}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {feedback.id} • {feedback.school}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-3 w-3 ${feedback.rating >= star ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {feedback.date}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{feedback.type}</Badge>
                            <Badge variant={feedback.status === 'reviewed' ? 'default' : 'secondary'}>
                              {feedback.status}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
