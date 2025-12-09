'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Phone, Mail, MapPin, Clock, MessageSquare, Send } from 'lucide-react'

export default function ContactPage() {
  const handleCall = () => {
    window.location.href = 'tel:1800-123-4567'
  }

  const handleEmergencyCall = () => {
    window.location.href = 'tel:1800-HELP-PWD'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
            Contact Us
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Get in touch with our support team for immediate assistance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div className="space-y-6">
            {/* Emergency Support */}
            <Card className="border-0 shadow-lg bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
                      <Phone className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-red-900 dark:text-red-100 text-lg">
                        Emergency Support
                      </h3>
                      <p className="text-red-700 dark:text-red-300">
                        24/7 Critical Issue Support
                      </p>
                      <p className="text-red-800 dark:text-red-200 font-mono text-lg">
                        1800-HELP-PWD
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={handleEmergencyCall}
                    className="bg-red-500 hover:bg-red-600 text-white"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Now
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Regular Support */}
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Phone className="h-5 w-5 text-[#fbac1b]" />
                  Support Helpline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-[#fbac1b]/10">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      General Support
                    </p>
                    <p className="text-gray-600 dark:text-gray-300">
                      Technical issues, queries, training
                    </p>
                    <p className="font-mono text-lg text-[#fbac1b]">
                      1800-123-4567
                    </p>
                  </div>
                  <Button 
                    onClick={handleCall}
                    className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                    <Clock className="h-5 w-5 text-[#fbac1b]" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Hours</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">24/7 Available</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                    <MessageSquare className="h-5 w-5 text-[#fbac1b]" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Languages</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">EN, MR, HI</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Other Contact Methods */}
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Other Contact Methods</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <Mail className="h-5 w-5 text-[#fbac1b]" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Email Support</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">support@pwds.gov.in</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <MapPin className="h-5 w-5 text-[#fbac1b]" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Office Address</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      PwDs Welfare Department<br />
                      Mantralaya, Mumbai - 400032<br />
                      Maharashtra, India
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                <MessageSquare className="h-5 w-5 text-[#fbac1b]" />
                Send Message
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Fill out the form below and we'll get back to you within 24 hours
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" required />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="schoolCode">School Code (if applicable)</Label>
                  <Input id="schoolCode" placeholder="e.g., MH-MU-001" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea id="message" rows={5} required />
                </div>
                
                <Button type="submit" className="w-full bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
