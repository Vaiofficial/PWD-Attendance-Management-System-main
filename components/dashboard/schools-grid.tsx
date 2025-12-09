import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { School, Users, Wifi, WifiOff, MapPin, Eye } from 'lucide-react'

interface School {
  id: number
  school_name: string
  school_code?: string
  school_type?: string
  district?: string
  status?: string
  created_at?: string
  updated_at?: string
}

interface SchoolsGridProps {
  schools: School[]
}

export function SchoolsGrid({ schools }: SchoolsGridProps) {
  // Transform Directus data to match UI expectations
  const transformedSchools = schools.slice(0, 6).map((school) => ({
    id: school.school_code || `MH-${school.id}`,
    name: school.school_name || 'Unknown School',
    type: typeof school.school_type === 'string' ? school.school_type : (school.school_type as any)?.name || 'Special School',
    district: typeof school.district === 'string' ? school.district : (school.district as any)?.district_name || 'Unknown District',
    students: Math.floor(Math.random() * 200) + 20, // Mock student count
    attendance: Math.floor(Math.random() * 30) + 70, // Mock attendance percentage
    status: school.status === 'active' ? 'online' : 'offline',
    lastSync: school.updated_at ? new Date(school.updated_at).toLocaleString() : 'Unknown'
  }))

  return (
    <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
          <School className="h-5 w-5 text-[#fbac1b]" />
          Schools Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {transformedSchools.map((school) => (
            <Card key={school.id} className="group hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-[#fbac1b] transition-colors truncate">
                      {school.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-2">
                      ID: {school.id}
                    </p>
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="h-3 w-3 text-gray-400 flex-shrink-0" />
                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {school.district}
                      </span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {school.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {school.status === 'Active' ? (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        <Wifi className="h-3 w-3 mr-1" />
                        <span className="hidden sm:inline">Online</span>
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <WifiOff className="h-3 w-3 mr-1" />
                        <span className="hidden sm:inline">Offline</span>
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3 sm:h-4 sm:w-4 text-[#fbac1b]" />
                      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Students</span>
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                      {school.students}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">Attendance</span>
                    <div className="flex items-center gap-2">
                      <div className="w-12 sm:w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-[#fbac1b] to-amber-500 transition-all duration-500"
                          style={{ width: `${school.attendance}%` }}
                        />
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                        {school.attendance > 0 ? `${school.attendance}%` : '--'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate flex-1 mr-2">
                      Last sync: {school.lastSync}
                    </span>
                    <Button size="sm" variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b] flex-shrink-0">
                      <Eye className="h-3 w-3 mr-1" />
                      <span className="hidden sm:inline">View</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
