import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Clock, CheckCircle, AlertTriangle, Users } from 'lucide-react'

export function LiveFeed() {
  const activities = [
    {
      id: 1,
      type: "attendance",
      student: "राज पाटील",
      school: "Mumbai School",
      time: "2m ago",
      status: "present",
      confidence: 98.5
    },
    {
      id: 2,
      type: "attendance", 
      student: "सुनीता शर्मा",
      school: "Pune Deaf School",
      time: "3m ago",
      status: "present",
      confidence: 96.2
    },
    {
      id: 3,
      type: "alert",
      message: "Device offline",
      school: "Nagpur School",
      time: "5m ago",
      status: "warning"
    },
    {
      id: 4,
      type: "attendance",
      student: "अमित कुमार", 
      school: "Latur School",
      time: "7m ago",
      status: "present",
      confidence: 97.8
    },
    {
      id: 5,
      type: "registration",
      message: "New student registered",
      school: "Kolhapur School", 
      time: "12m ago",
      status: "info"
    }
  ]

  return (
    <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-fit">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white text-sm sm:text-base">
          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-[#fbac1b]" />
          Live Activity Feed
        </CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm">
          Real-time updates from all schools
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0">
        <div className="space-y-3 sm:space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
              <Avatar className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0">
                <AvatarFallback className="bg-gradient-to-br from-[#fbac1b] to-amber-500 text-black text-xs">
                  {activity.type === 'attendance' ? (
                    <Users className="h-3 w-3 sm:h-4 sm:w-4" />
                  ) : activity.type === 'alert' ? (
                    <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4" />
                  ) : (
                    <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                  )}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                {activity.type === 'attendance' ? (
                  <>
                    <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                      {activity.student}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 truncate">
                      Marked present at {activity.school}
                    </p>
                    {activity.confidence && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Confidence: {activity.confidence}%
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 truncate">
                      {activity.school}
                    </p>
                  </>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {activity.time}
                </p>
              </div>
              
              <Badge 
                variant={activity.status === 'present' ? 'default' : activity.status === 'warning' ? 'destructive' : 'secondary'}
                className={`text-xs flex-shrink-0 ${activity.status === 'present' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : ''}`}
              >
                {activity.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
