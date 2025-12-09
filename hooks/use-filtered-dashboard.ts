import { useState, useEffect, useCallback } from 'react'

interface FilterState {
  districts: number[]
  schoolTypes: number[]
  schoolCategories: number[]
}

interface DashboardData {
  // Add your dashboard data structure here
  [key: string]: any
}

export function useFilteredDashboard(filters: FilterState) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchFilteredData = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Build query parameters
      const params = new URLSearchParams()
      
      if (filters.districts.length > 0) {
        params.append('districts', filters.districts.join(','))
      }
      if (filters.schoolTypes.length > 0) {
        params.append('schoolTypes', filters.schoolTypes.join(','))
      }
      if (filters.schoolCategories.length > 0) {
        params.append('schoolCategories', filters.schoolCategories.join(','))
      }

      const queryString = params.toString()
      const url = queryString ? `/api/dashboard?${queryString}` : '/api/dashboard'

      console.log('🔍 useFilteredDashboard - Fetching filtered dashboard data:', {
        filters,
        queryString,
        url
      })

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      // console.log('🔍 useFilteredDashboard - Received data:', {
      //   hasData: !!result,
      //   dataKeys: result ? Object.keys(result) : [],
      //   schools: result?.schools,
      //   students: result?.students
      // })
      setData(result)
    } catch (err) {
      console.error('Error fetching filtered dashboard data:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  const refresh = useCallback(() => {
    fetchFilteredData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch data when filters change
  useEffect(() => {
    fetchFilteredData()
  }, [fetchFilteredData])

  return {
    data,
    isLoading,
    error,
    refresh
  }
}
