import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, School, Users, Wifi, WifiOff } from 'lucide-react'

export default function SchoolsMap() {
  const districts = [
    { name: "Mumbai Suburban", schools: 26, students: 3007, online: 26, offline: 0 },
    { name: "Pune", schools: 65, students: 3404, online: 64, offline: 1 },
    { name: "Nagpur", schools: 70, students: 3647, online: 69, offline: 1 },
    { name: "Latur", schools: 72, students: 2519, online: 71, offline: 1 },
    { name: "Nanded", schools: 80, students: 2655, online: 79, offline: 1 },
    { name: "Ahilyanagar", schools: 21, students: 1296, online: 21, offline: 0 },
    { name: "Amravati", schools: 36, students: 1430, online: 36, offline: 0 },
    { name: "Beed", schools: 51, students: 2344, online: 51, offline: 0 },
    { name: "Solapur", schools: 60, students: 2171, online: 60, offline: 0 },
    { name: "Thane", schools: 26, students: 1959, online: 26, offline: 0 }
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Schools Distribution Map
          </CardTitle>
          <CardDescription>
            Geographic distribution of schools across Maharashtra districts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {districts.map((district, index) => (
              <Card key={index} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{district.name}</CardTitle>
                    <div className="flex gap-1">
                      {district.online > 0 && (
                        <Badge variant="default" className="text-xs">
                          <Wifi className="h-3 w-3 mr-1" />
                          {district.online}
                        </Badge>
                      )}
                      {district.offline > 0 && (
                        <Badge variant="destructive" className="text-xs">
                          <WifiOff className="h-3 w-3 mr-1" />
                          {district.offline}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <School className="h-4 w-4 text-blue-500" />
                        <span>Schools</span>
                      </div>
                      <span className="font-medium">{district.schools}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-green-500" />
                        <span>Students</span>
                      </div>
                      <span className="font-medium">{district.students.toLocaleString()}</span>
                    </div>
                    <div className="pt-2">
                      <div className="text-xs text-gray-500">
                        Connectivity: {((district.online / district.schools) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">932</div>
            <div className="text-sm text-gray-600">Total Schools</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">928</div>
            <div className="text-sm text-gray-600">Online Schools</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">4</div>
            <div className="text-sm text-gray-600">Offline Schools</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">99.6%</div>
            <div className="text-sm text-gray-600">Uptime</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
