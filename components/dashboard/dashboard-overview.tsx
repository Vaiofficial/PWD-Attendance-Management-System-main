import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Users, School, MapPin, Activity, CheckCircle, AlertCircle } from 'lucide-react'

export default function DashboardOverview() {
  const stats = [
    {
      title: "Total Schools",
      value: "928",
      description: "Across Maharashtra",
      icon: School,
      color: "bg-blue-500"
    },
    {
      title: "Total Students",
      value: "38,651",
      description: "Students with disabilities",
      icon: Users,
      color: "bg-green-500"
    },
    {
      title: "Biometric Devices",
      value: "933",
      description: "Active devices",
      icon: Activity,
      color: "bg-orange-500"
    },
    {
      title: "Today's Attendance",
      value: "89.2%",
      description: "40,523 present",
      icon: CheckCircle,
      color: "bg-purple-500"
    }
  ]

  const districtStats = [
    { district: "Mumbai Suburban", schools: 26, students: 3007, attendance: 92.1 },
    { district: "Pune", schools: 65, students: 3404, attendance: 88.7 },
    { district: "Nagpur", schools: 70, students: 3647, attendance: 91.3 },
    { district: "Latur", schools: 72, students: 2519, attendance: 87.9 },
    { district: "Nanded", schools: 80, students: 2655, attendance: 89.5 }
  ]

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <Card key={index} className="relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.color} p-2 rounded-md`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Status
          </CardTitle>
          <CardDescription>
            Real-time system health and performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Device Connectivity</span>
                <span>99.6%</span>
              </div>
              <Progress value={99.6} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Data Sync Status</span>
                <span>98.9%</span>
              </div>
              <Progress value={98.9} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>System Uptime</span>
                <span>99.9%</span>
              </div>
              <Progress value={99.9} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Districts */}
      <Card>
        <CardHeader>
          <CardTitle>Top Districts by Attendance</CardTitle>
          <CardDescription>
            District-wise performance overview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {districtStats.map((district, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{index + 1}</Badge>
                  <div>
                    <p className="font-medium">{typeof district.district === 'string' ? district.district : district.district?.district_name || 'Unknown'}</p>
                    <p className="text-sm text-gray-500">
                      {district.schools} schools • {district.students.toLocaleString()} students
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{district.attendance}%</p>
                  <p className="text-xs text-gray-500">attendance</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
