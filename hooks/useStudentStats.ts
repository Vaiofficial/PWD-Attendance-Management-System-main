import { useState, useEffect, useCallback } from 'react'

interface StudentStats {
  total: number
  active: number
  pwd: number
  biometric: number
  attendance: number
}

interface StatsResponse {
  success: boolean
  stats: StudentStats
  error?: string
  message?: string
}

interface ErrorInfo {
  message: string
  isRetryable: boolean
  isServiceUnavailable: boolean
  retryAfter?: number
}

export function useStudentStats() {
  const [stats, setStats] = useState<StudentStats>({
    total: 0,
    active: 0,
    pwd: 0,
    biometric: 0,
    attendance: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ErrorInfo | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [lastFetchTime, setLastFetchTime] = useState<number | null>(null)

  const parseError = (err: any): ErrorInfo => {
    const message = err instanceof Error ? err.message : 'Failed to fetch stats'
    
    if (message.includes('SERVICE_UNAVAILABLE')) {
      return {
        message: 'The data service is temporarily unavailable. Please try again in a few moments.',
        isRetryable: true,
        isServiceUnavailable: true,
        retryAfter: 30
      }
    }
    
    if (message.includes('AUTH_EXPIRED')) {
      return {
        message: 'Your session has expired. Please refresh the page to log in again.',
        isRetryable: false,
        isServiceUnavailable: false
      }
    }
    
    if (message.includes('fetch') || message.includes('network')) {
      return {
        message: 'Network connection issue. Please check your internet connection and try again.',
        isRetryable: true,
        isServiceUnavailable: false
      }
    }
    
    return {
      message: 'Unable to load student statistics. Please try again later.',
      isRetryable: true,
      isServiceUnavailable: false
    }
  }

  const fetchStats = useCallback(async (isRetry = false) => {
    try {
      setLoading(true)
      if (!isRetry) {
        setError(null)
        setRetryCount(0)
      }
      
      const response = await fetch('/api/students/stats', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const data: StatsResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to fetch stats')
      }

      if (data.success) {
        setStats(data.stats)
        setError(null)
        setRetryCount(0)
        setLastFetchTime(Date.now())
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch stats')
      }
    } catch (err) {
      console.error('Error fetching student stats:', err)
      const errorInfo = parseError(err)
      
      if (errorInfo.isRetryable && retryCount < 3) {
        const newRetryCount = retryCount + 1
        setRetryCount(newRetryCount)
        setError({
          ...errorInfo,
          message: `${errorInfo.message} Retrying... (${newRetryCount}/3)`
        })
        
        // Auto-retry after a delay
        setTimeout(() => {
          fetchStats(true)
        }, Math.pow(2, retryCount) * 1000)
      } else {
        setError(errorInfo)
      }
    } finally {
      setLoading(false)
    }
  }, [retryCount])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const manualRetry = useCallback(() => {
    setRetryCount(0)
    fetchStats()
  }, [fetchStats])

  const getLastUpdateTime = useCallback(() => {
    if (!lastFetchTime) return null
    return new Date(lastFetchTime).toLocaleTimeString()
  }, [lastFetchTime])

  return {
    stats,
    loading,
    error,
    retryCount,
    lastUpdateTime: getLastUpdateTime(),
    refresh: fetchStats,
    retry: manualRetry
  }
}
