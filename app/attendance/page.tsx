'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Search, Filter, Download, Clock, MapPin, CheckCircle } from 'lucide-react'

export default function AttendancePage() {
  const [attendanceRecords, setAttendanceRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        // Fetch attendance with related student and school data
        const response = await fetch(('/api/attendance'))

        if (!response.ok) throw new Error('Failed to fetch attendance')

        const data = await response.json()
        console.log('Fetched attendance data:', data)

        const mapped = data.data.map((record: any) => {
          const student = record.students || {}
          const school = record.schools || {}

          // Format time (extract HH:mm from check_in)
          const time = record.check_in
            ? new Date(record.check_in).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })
            : 'N/A'

          return {
            id: student.student_id || `STU${record.person_id}`,
            name: student.name || 'Unknown',
            nameEn: student.name_en || 'Unknown',
            school: school.schoolname || 'Unknown School',
            time: time,
            status: record.attendance_status === 0 ? 'present' : 'absent', // assuming 1 = absent
            method: 'face', // Directus doesn’t store this — you may need to add it or hardcode
            confidence: 95.0, // Placeholder — not in your schema
            district: school.district || 'Unknown',
          }
        })

        setAttendanceRecords(mapped)
      } catch (error) {
        console.error('Error fetching attendance:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAttendance()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent mb-2">
            Attendance Management
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Real-time attendance monitoring and management system
          </p>
        </div>

        <Tabs defaultValue="live" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="live" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Live Attendance
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Reports
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Clock className="h-5 w-5 text-[#fbac1b]" />
                  Live Attendance Feed
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Real-time attendance records from all schools
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search by student name, ID, or school..."
                        className="pl-10 bg-white/50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 focus:border-[#fbac1b] focus:ring-[#fbac1b]"
                      />
                    </div>
                  </div>
                  <Button variant="outline" className="flex items-center gap-2 hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                    <Filter className="h-4 w-4" />
                    Filters
                  </Button>
                  <Button className="flex items-center gap-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black">
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                </div>

                {loading ? (
                  <p className="text-gray-500 dark:text-gray-400">Loading attendance...</p>
                ) : (
                  <div className="space-y-4">
                    {attendanceRecords.length > 0 ? (
                      attendanceRecords.map((record: any) => (
                        <Card key={record.id} className="hover:shadow-md transition-all duration-300 border border-gray-200 dark:border-gray-700">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <Avatar className="w-12 h-12">
                                  <AvatarFallback className="bg-gradient-to-br from-[#fbac1b] to-amber-500 text-black font-semibold">
                                    {record.nameEn.split(' ').map((n: string) => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-white">
                                    {record.name}
                                  </p>
                                  <p className="text-sm text-gray-600 dark:text-gray-300">
                                    {record.nameEn} • ID: {record.id}
                                  </p>
                                  <div className="flex items-center gap-4 mt-1">
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3 text-gray-400" />
                                      <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {record.school}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {record.time}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {record.method} • {record.confidence}% confidence
                                  </p>
                                  <Badge variant="outline" className="mt-1">
                                    {record.district}
                                  </Badge>
                                </div>
                                <Badge className={record.status === 'present' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800'}>
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                </Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400">No attendance records found.</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports & Analytics tabs unchanged */}
          <TabsContent value="reports">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Attendance Reports</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Generate and download comprehensive attendance reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">Report generation interface will be implemented here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">Attendance Analytics</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Advanced analytics and insights on attendance patterns
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">Analytics dashboard will be implemented here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}