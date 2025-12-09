import { TimeWatchSyncDashboard } from '@/components/timewatch/sync-dashboard'

export default function TimeWatchSyncPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <TimeWatchSyncDashboard />
      </div>
    </div>
  )
}
