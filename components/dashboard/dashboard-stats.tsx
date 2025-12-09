import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Users, School, MapPin, Activity } from 'lucide-react'

interface DashboardStatsProps {
  schools: number
  students: number
  staff: number
  devices: number
  attendance: number
}

export function DashboardStats({ schools, students, staff, devices, attendance }: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Students",
      value: students.toLocaleString(),
      change: "+156",
      trend: "up",
      icon: Users,
      color: "from-[#fbac1b] to-amber-500"
    },
    {
      title: "Active Schools", 
      value: schools.toLocaleString(),
      change: "4 offline",
      trend: "down",
      icon: School,
      color: "from-emerald-400 to-emerald-600"
    },
    {
      title: "Total Staff",
      value: staff.toLocaleString(),
      change: "+2.3%",
      trend: "up", 
      icon: Activity,
      color: "from-blue-400 to-blue-600"
    },
    {
      title: "Biometric Devices",
      value: devices.toLocaleString(),
      change: "Active",
      trend: "up",
      icon: MapPin,
      color: "from-purple-400 to-purple-600"
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card key={index} className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 mb-1 truncate">
                    {stat.title}
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                  <div className="flex items-center mt-2">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-xs sm:text-sm ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                  <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
