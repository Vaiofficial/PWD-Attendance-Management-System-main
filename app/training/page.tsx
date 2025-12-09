'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { BookOpen, Video, Download, Users, Clock, CheckCircle, Play, FileText, Award } from 'lucide-react'

export default function TrainingPage() {
  const [selectedModule, setSelectedModule] = useState<string | null>(null)

  const trainingModules = [
    {
      id: "basic-system",
      title: "Basic System Overview",
      description: "Introduction to Aadhaar-based attendance system",
      duration: "30 mins",
      type: "video",
      level: "beginner",
      completed: true,
      progress: 100
    },
    {
      id: "device-operation",
      title: "Device Operation & Maintenance",
      description: "How to operate and maintain biometric devices",
      duration: "45 mins", 
      type: "interactive",
      level: "intermediate",
      completed: false,
      progress: 60
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting Common Issues",
      description: "Identify and resolve common system problems",
      duration: "60 mins",
      type: "document",
      level: "advanced",
      completed: false,
      progress: 0
    },
    {
      id: "data-privacy",
      title: "Data Privacy & Security",
      description: "Understanding UIDAI compliance and data protection",
      duration: "40 mins",
      type: "video",
      level: "intermediate",
      completed: true,
      progress: 100
    }
  ]

  const userManuals = [
    {
      title: "Administrator Guide",
      description: "Complete guide for system administrators",
      format: "PDF",
      size: "2.5 MB",
      language: "English"
    },
    {
      title: "Teacher Manual",
      description: "Step-by-step guide for teachers",
      format: "PDF", 
      size: "1.8 MB",
      language: "Marathi"
    },
    {
      title: "Device Setup Guide",
      description: "Hardware installation and configuration",
      format: "PDF",
      size: "3.2 MB",
      language: "Hindi"
    },
    {
      title: "Quick Reference Card",
      description: "Quick troubleshooting reference",
      format: "PDF",
      size: "0.5 MB",
      language: "English"
    }
  ]

  const upcomingTrainings = [
    {
      title: "District-wise Training - Mumbai",
      date: "2025-01-15",
      time: "10:00 AM - 4:00 PM",
      venue: "Mumbai District Office",
      participants: 45,
      status: "open"
    },
    {
      title: "Advanced System Administration",
      date: "2025-01-20",
      time: "2:00 PM - 5:00 PM", 
      venue: "Online Session",
      participants: 25,
      status: "full"
    },
    {
      title: "Device Maintenance Workshop",
      date: "2025-01-25",
      time: "9:00 AM - 12:00 PM",
      venue: "Pune Regional Office",
      participants: 30,
      status: "open"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
            Training & Support
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Comprehensive training materials and support resources
          </p>
        </div>

        <Tabs defaultValue="modules" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="modules" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Training Modules
            </TabsTrigger>
            <TabsTrigger value="manuals" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              User Manuals
            </TabsTrigger>
            <TabsTrigger value="sessions" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Training Sessions
            </TabsTrigger>
            <TabsTrigger value="certificates" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Certificates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="modules" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {trainingModules.map((module) => (
                <Card key={module.id} className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-gray-900 dark:text-white mb-2">
                          {module.title}
                        </CardTitle>
                        <CardDescription className="text-gray-600 dark:text-gray-300">
                          {module.description}
                        </CardDescription>
                      </div>
                      {module.completed && (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-600 dark:text-gray-300">
                              {module.duration}
                            </span>
                          </div>
                          <Badge variant="outline">{module.level}</Badge>
                          <Badge variant="secondary">
                            {module.type === 'video' && <Video className="h-3 w-3 mr-1" />}
                            {module.type === 'document' && <FileText className="h-3 w-3 mr-1" />}
                            {module.type === 'interactive' && <Users className="h-3 w-3 mr-1" />}
                            {module.type}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-300">Progress</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {module.progress}%
                          </span>
                        </div>
                        <Progress value={module.progress} className="h-2" />
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          className="flex-1 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                          onClick={() => setSelectedModule(module.id)}
                        >
                          <Play className="h-4 w-4 mr-2" />
                          {module.completed ? 'Review' : 'Start'}
                        </Button>
                        <Button variant="outline" size="sm" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="manuals" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <BookOpen className="h-5 w-5 text-[#fbac1b]" />
                  User Manuals & Documentation
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Download comprehensive guides and documentation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {userManuals.map((manual, index) => (
                    <Card key={index} className="hover:shadow-md transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {manual.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                              {manual.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                              <span>{manual.format}</span>
                              <span>{manual.size}</span>
                              <span>{manual.language}</span>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Users className="h-5 w-5 text-[#fbac1b]" />
                  Upcoming Training Sessions
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Register for live training sessions and workshops
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingTrainings.map((training, index) => (
                    <Card key={index} className="hover:shadow-md transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {training.title}
                            </h3>
                            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
                              <p>📅 {training.date} • {training.time}</p>
                              <p>📍 {training.venue}</p>
                              <p>👥 {training.participants} participants</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={training.status === 'open' ? 'default' : 'secondary'}>
                              {training.status}
                            </Badge>
                            <Button 
                              size="sm" 
                              disabled={training.status === 'full'}
                              className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black disabled:opacity-50"
                            >
                              {training.status === 'full' ? 'Full' : 'Register'}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="certificates" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Award className="h-5 w-5 text-[#fbac1b]" />
                  Training Certificates
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  View and download your training certificates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Award className="h-16 w-16 text-[#fbac1b] mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Complete Training Modules
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Certificates will be available after completing training modules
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
