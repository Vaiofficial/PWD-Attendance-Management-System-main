import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Users, Clock } from 'lucide-react'

export default function AttendanceStats() {
  const attendanceData = [
    { time: "09:00", present: 12450, percentage: 28.7 },
    { time: "10:00", present: 28930, percentage: 66.8 },
    { time: "11:00", present: 35670, percentage: 82.4 },
    { time: "12:00", present: 38652, percentage: 89.2 },
    { time: "13:00", present: 39120, percentage: 90.3 },
  ]

  const trends = [
    {
      title: "Weekly Average",
      value: "87.4%",
      change: "+2.3%",
      trend: "up",
      description: "vs last week"
    },
    {
      title: "Monthly Average", 
      value: "85.9%",
      change: "+4.1%",
      trend: "up",
      description: "vs last month"
    },
    {
      title: "Absent Today",
      value: "4,662",
      change: "-156",
      trend: "down",
      description: "vs yesterday"
    }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Attendance Analytics
        </CardTitle>
        <CardDescription>
          Real-time attendance tracking and trends
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Hourly Attendance */}
        <div>
          <h4 className="text-sm font-medium mb-3">Today's Hourly Attendance</h4>
          <div className="space-y-3">
            {attendanceData.map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-medium">{data.time}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">
                    {data.present.toLocaleString()} students
                  </span>
                  <Badge variant={data.percentage > 85 ? "default" : "secondary"}>
                    {data.percentage}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trends */}
        <div>
          <h4 className="text-sm font-medium mb-3">Attendance Trends</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {trends.map((trend, index) => (
              <div key={index} className="p-3 rounded-lg bg-gray-50">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">{trend.title}</span>
                  <div className={`flex items-center gap-1 text-xs ${
                    trend.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {trend.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {trend.change}
                  </div>
                </div>
                <div className="text-lg font-semibold">{trend.value}</div>
                <div className="text-xs text-gray-500">{trend.description}</div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
