import { useState, useEffect, useCallback } from 'react'

interface SchoolStats {
  total: number
  active: number
  online: number
  attendance: number
}

interface StatsResponse {
  success: boolean
  stats: SchoolStats
  error?: string
  message?: string
}

export function useSchoolStats() {
  const [stats, setStats] = useState<SchoolStats>({
    total: 0,
    active: 0,
    online: 0,
    attendance: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/schools/stats', {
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
      console.error('Error fetching school stats:', err)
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
