'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Database, RefreshCw } from 'lucide-react'

interface LoadingProgressProps {
  message?: string
  showProgress?: boolean
}

export function LoadingProgress({ message = 'Loading dashboard data...', showProgress = true }: LoadingProgressProps) {
  const [dots, setDots] = useState(1)

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev >= 3 ? 1 : prev + 1))
    }, 500)

    return () => clearInterval(interval)
  }, [])

  return (
    <Card className="border-2 border-blue-200 bg-blue-50 dark:bg-blue-950/20">
      <CardContent className="p-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          {/* Animated spinner */}
          <div className="relative">
            <Loader2 className="h-16 w-16 text-blue-600 animate-spin" />
            <Database className="h-8 w-8 text-blue-400 absolute top-4 left-4" />
          </div>

          {/* Message */}
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {message}
              {'.'.repeat(dots)}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Fetching data from Directus server
            </p>
          </div>

          {/* Progress steps */}
          {showProgress && (
            <div className="w-full max-w-md space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Loading schools data</span>
                <RefreshCw className="h-3 w-3 animate-spin" />
              </div>
              <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          )}

          {/* Helpful info */}
          <div className="mt-4 p-4 bg-white/50 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-600 text-center">
              💡 First load may take 5-10 seconds.<br />
              Subsequent loads will be instant (cached for 5 minutes)
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface CacheBadgeProps {
  cached: boolean
  cacheAge?: number
  fetchTime?: number
}

export function CacheBadge({ cached, cacheAge, fetchTime }: CacheBadgeProps) {
  if (!cached && !fetchTime) return null

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
      {cached ? (
        <>
          <Database className="h-3 w-3" />
          Cached ({cacheAge}s old)
        </>
      ) : (
        <>
          <RefreshCw className="h-3 w-3" />
          Fresh data ({fetchTime}ms)
        </>
      )}
    </div>
  )
}

