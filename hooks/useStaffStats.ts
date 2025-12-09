import { useState, useEffect, useCallback } from 'react'

interface StaffStats {
  total: number
  active: number
  inactive: number
  departments: number
}

interface StatsResponse {
  success: boolean
  stats: StaffStats
  error?: string
  message?: string
}

export function useStaffStats() {
  const [stats, setStats] = useState<StaffStats>({
    total: 0,
    active: 0,
    inactive: 0,
    departments: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/staff/stats', {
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
      } else {
        throw new Error(data.message || data.error || 'Failed to fetch stats')
      }
    } catch (err) {
      console.error('Error fetching staff stats:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch stats')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return {
    stats,
    loading,
    error,
    refresh: fetchStats
  }
}
