"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  HelpCircle,
  Search,
  Book,
  Video,
  MessageCircle,
  Phone,
  Mail,
  Download,
  ExternalLink,
  ChevronRight,
  FileText,
  Users,
  Settings,
  Shield,
  Database,
  Globe,
} from "lucide-react"
import { useState } from "react"

const faqData = [
  {
    category: "Getting Started",
    questions: [
      {
        question: "How do I set up biometric devices?",
        answer:
          "Navigate to Device Management > Add Device. Follow the step-by-step setup wizard to configure your biometric device with network settings and authentication methods.",
        tags: ["setup", "devices", "biometric"],
      },
      {
        question: "How to onboard new students?",
        answer:
          "Go to Students > Add Student or use the bulk import feature. Complete the 5-step process including Aadhaar verification, personal details, and biometric enrollment.",
        tags: ["students", "onboarding", "aadhaar"],
      },
      {
        question: "What are the system requirements?",
        answer:
          "Minimum requirements: Windows 10/Linux Ubuntu 18+, 4GB RAM, 100GB storage, stable internet connection, and compatible biometric devices.",
        tags: ["requirements", "system", "hardware"],
      },
    ],
  },
  {
    category: "Attendance Management",
    questions: [
      {
        question: "How to mark attendance manually?",
        answer:
          "In case of device failure, use Manual Attendance feature. Go to Attendance > Manual Entry, select students, and mark present/absent with reason.",
        tags: ["attendance", "manual", "backup"],
      },
      {
        question: "How to generate attendance reports?",
        answer:
          "Navigate to Reports > Attendance Reports. Select date range, school/class filters, and choose from various report formats (PDF, Excel, CSV).",
        tags: ["reports", "attendance", "export"],
      },
      {
        question: "What if biometric authentication fails?",
        answer:
          "System provides fallback options: PIN-based authentication, manual verification by teacher, or temporary access with supervisor approval.",
        tags: ["biometric", "fallback", "authentication"],
      },
    ],
  },
  {
    category: "Technical Issues",
    questions: [
      {
        question: "Device shows offline status",
        answer:
          "Check network connectivity, power supply, and device status. Use Device Management > Diagnostics to run connectivity tests and troubleshoot issues.",
        tags: ["device", "offline", "troubleshooting"],
      },
      {
        question: "Data synchronization problems",
        answer:
          "Ensure stable internet connection. Go to System > Sync Status to check sync progress. Use Force Sync option if needed.",
        tags: ["sync", "data", "connectivity"],
      },
      {
        question: "Login issues and password reset",
        answer:
          "Use Forgot Password option or contact system administrator. For security reasons, password resets require verification through registered email/phone.",
        tags: ["login", "password", "security"],
      },
    ],
  },
]

const tutorialVideos = [
  {
    title: "System Overview and Navigation",
    duration: "5:30",
    description: "Complete walkthrough of the dashboard and main features",
    thumbnail: "/placeholder.svg?height=120&width=200&text=System+Overview",
    category: "Getting Started",
  },
  {
    title: "Student Onboarding Process",
    duration: "8:45",
    description: "Step-by-step guide to register new students with Aadhaar verification",
    thumbnail: "/placeholder.svg?height=120&width=200&text=Student+Onboarding",
    category: "User Management",
  },
  {
    title: "Device Setup and Configuration",
    duration: "12:20",
    description: "How to install and configure biometric devices",
    thumbnail: "/placeholder.svg?height=120&width=200&text=Device+Setup",
    category: "Technical",
  },
  {
    title: "Attendance Reporting",
    duration: "6:15",
    description: "Generate and customize attendance reports",
    thumbnail: "/placeholder.svg?height=120&width=200&text=Reports",
    category: "Reports",
  },
]

const documentationSections = [
  {
    title: "User Manual",
    description: "Complete user guide with step-by-step instructions",
    icon: <Book className="h-6 w-6" />,
    pages: 45,
    lastUpdated: "March 10, 2024",
  },
  {
    title: "Administrator Guide",
    description: "System administration and configuration guide",
    icon: <Settings className="h-6 w-6" />,
    pages: 32,
    lastUpdated: "March 8, 2024",
  },
  {
    title: "API Documentation",
    description: "Technical documentation for developers",
    icon: <Database className="h-6 w-6" />,
    pages: 28,
    lastUpdated: "March 12, 2024",
  },
  {
    title: "Security Guidelines",
    description: "Security best practices and compliance requirements",
    icon: <Shield className="h-6 w-6" />,
    pages: 18,
    lastUpdated: "March 5, 2024",
  },
]

export default function HelpPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const filteredFAQs = faqData
    .map((category) => ({
      ...category,
      questions: category.questions.filter(
        (q) =>
          q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
      ),
    }))
    .filter((category) => category.questions.length > 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8 w-full max-w-7xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Help & Support</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Find answers, tutorials, and get support for the attendance management system
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 bg-transparent">
            <MessageCircle className="h-4 w-4" />
            Live Chat
          </Button>
          <Button className="gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90">
            <Phone className="h-4 w-4" />
            Contact Support
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <HelpCircle className="h-8 w-8 text-[#fbac1b] mx-auto mb-2" />
            <h3 className="font-medium">FAQ</h3>
            <p className="text-sm text-gray-500">Common questions</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <Video className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <h3 className="font-medium">Video Tutorials</h3>
            <p className="text-sm text-gray-500">Step-by-step guides</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <h3 className="font-medium">Documentation</h3>
            <p className="text-sm text-gray-500">Detailed manuals</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <h3 className="font-medium">Community</h3>
            <p className="text-sm text-gray-500">User forums</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search for help topics, features, or issues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="faq" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="faq">FAQ</TabsTrigger>
          <TabsTrigger value="tutorials">Video Tutorials</TabsTrigger>
          <TabsTrigger value="documentation">Documentation</TabsTrigger>
          <TabsTrigger value="contact">Contact Support</TabsTrigger>
        </TabsList>

        <TabsContent value="faq" className="space-y-6">
          <div className="space-y-6">
            {filteredFAQs.map((category, categoryIndex) => (
              <Card key={categoryIndex}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-[#fbac1b]" />
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {category.questions.map((faq, faqIndex) => (
                    <div key={faqIndex} className="border-b last:border-b-0 pb-4 last:pb-0">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                        <ChevronRight className="h-4 w-4 text-[#fbac1b]" />
                        {faq.question}
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400 ml-6 mb-2">{faq.answer}</p>
                      <div className="flex gap-2 ml-6">
                        {faq.tags.map((tag, tagIndex) => (
                          <Badge key={tagIndex} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tutorials" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tutorialVideos.map((video, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <div className="relative">
                  <img
                    src={video.thumbnail || "/placeholder.svg"}
                    alt={video.title}
                    className="w-full h-32 object-cover rounded-t-lg"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-t-lg">
                    <Video className="h-12 w-12 text-white" />
                  </div>
                  <Badge className="absolute top-2 right-2 bg-black bg-opacity-75 text-white">{video.duration}</Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2">{video.title}</h3>
                  <p className="text-sm text-gray-500 mb-3">{video.description}</p>
                  <div className="flex justify-between items-center">
                    <Badge variant="outline">{video.category}</Badge>
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Watch
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="documentation" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {documentationSections.map((doc, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-[#fbac1b]/10 rounded-lg">{doc.icon}</div>
                    {doc.title}
                  </CardTitle>
                  <CardDescription>{doc.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-gray-500">{doc.pages} pages</span>
                    <span className="text-sm text-gray-500">Updated {doc.lastUpdated}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                      <Download className="h-4 w-4 mr-1" />
                      Download PDF
                    </Button>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="contact" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>Get in touch with our support team</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#fbac1b]" />
                  <div>
                    <p className="font-medium">Support Hotline</p>
                    <p className="text-sm text-gray-500">1800-123-4567 (Toll Free)</p>
                    <p className="text-xs text-gray-400">Available 24/7</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[#fbac1b]" />
                  <div>
                    <p className="font-medium">Email Support</p>
                    <p className="text-sm text-gray-500">support@attendance.gov.in</p>
                    <p className="text-xs text-gray-400">Response within 24 hours</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 text-[#fbac1b]" />
                  <div>
                    <p className="font-medium">Live Chat</p>
                    <p className="text-sm text-gray-500">Available on website</p>
                    <p className="text-xs text-gray-400">Mon-Fri, 9 AM - 6 PM</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-[#fbac1b]" />
                  <div>
                    <p className="font-medium">Support Portal</p>
                    <p className="text-sm text-gray-500">support.attendance.gov.in</p>
                    <p className="text-xs text-gray-400">Submit tickets and track status</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Submit Support Request</CardTitle>
                <CardDescription>Describe your issue and we'll help you resolve it</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <Input placeholder="Brief description of your issue" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Input placeholder="Technical Issue / Feature Request / General" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Input placeholder="Low / Medium / High / Critical" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    className="w-full p-3 border rounded-md resize-none"
                    rows={4}
                    placeholder="Please provide detailed information about your issue..."
                  />
                </div>
                <Button className="w-full bg-[#fbac1b] hover:bg-[#fbac1b]/90">Submit Request</Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
              <CardDescription>Current status of system components</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Authentication Service</span>
                  <Badge className="bg-green-100 text-green-800">Operational</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Database Service</span>
                  <Badge className="bg-green-100 text-green-800">Operational</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Biometric Devices</span>
                  <Badge className="bg-yellow-100 text-yellow-800">Partial Outage</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Reporting Service</span>
                  <Badge className="bg-green-100 text-green-800">Operational</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}
