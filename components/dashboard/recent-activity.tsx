import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, AlertTriangle, CheckCircle, Users, Settings } from 'lucide-react'

export default function RecentActivity() {
  const activities = [
    {
      id: 1,
      type: "attendance",
      title: "High attendance recorded",
      description: "Nagpur District - 91.3% attendance",
      time: "2 minutes ago",
      icon: CheckCircle,
      color: "text-green-600"
    },
    {
      id: 2,
      type: "alert",
      title: "Device offline",
      description: "School ID: MH-PU-045 - Pune",
      time: "15 minutes ago",
      icon: AlertTriangle,
      color: "text-orange-600"
    },
    {
      id: 3,
      type: "registration",
      title: "New student registered",
      description: "25 students added - Mumbai Suburban",
      time: "1 hour ago",
      icon: Users,
      color: "text-blue-600"
    },
    {
      id: 4,
      type: "system",
      title: "System maintenance completed",
      description: "Database optimization successful",
      time: "2 hours ago",
      icon: Settings,
      color: "text-purple-600"
    },
    {
      id: 5,
      type: "attendance",
      title: "Daily report generated",
      description: "89.2% overall attendance today",
      time: "3 hours ago",
      icon: CheckCircle,
      color: "text-green-600"
    }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>
          Latest system events and notifications
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => {
            const Icon = activity.icon
            return (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`${activity.color} mt-0.5`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.title}
                  </p>
                  <p className="text-sm text-gray-600 truncate">
                    {activity.description}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {activity.time}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  {activity.type}
                </Badge>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
