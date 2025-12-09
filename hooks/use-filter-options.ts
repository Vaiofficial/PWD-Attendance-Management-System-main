import { useState, useEffect, useCallback } from 'react'

export interface FilterOption {
  id: number
  name: string
  code?: string
  division?: string
  state?: string
  isActive?: boolean
}

export interface FilterOptions {
  districts: FilterOption[]
  schoolTypes: FilterOption[]
  schoolCategories: FilterOption[]
}

export interface FilterState {
  selectedDistricts: number[]
  selectedSchoolTypes: number[]
  selectedSchoolCategories: number[]
}

export function useFilterOptions() {
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    districts: [],
    schoolTypes: [],
    schoolCategories: []
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        setIsLoading(true)
        setError(null)
        
        const response = await fetch('/api/filters/options')
        const data = await response.json()
        
        if (data.success) {
          console.log('🔍 Filter options fetched successfully:', data.data)
          setFilterOptions(data.data)
        } else {
          throw new Error('Failed to fetch filter options')
        }
      } catch (err) {
        console.error('Error fetching filter options:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch filter options')
      } finally {
        setIsLoading(false)
      }
    }

    fetchFilterOptions()
  }, [])

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await fetch('/api/filters/options')
      const data = await response.json()
      
      if (data.success) {
        console.log('🔍 Filter options refreshed:', data.data)
        setFilterOptions(data.data)
      } else {
        throw new Error('Failed to fetch filter options')
      }
    } catch (err) {
      console.error('Error refreshing filter options:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch filter options')
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    filterOptions,
    isLoading,
    error,
    refresh
  }
}

export function useFilterState() {
  const [filterState, setFilterState] = useState<FilterState>({
    selectedDistricts: [],
    selectedSchoolTypes: [],
    selectedSchoolCategories: []
  })

  const updateFilter = (type: keyof FilterState, value: number[]) => {
    setFilterState(prev => ({
      ...prev,
      [type]: value
    }))
  }

  const clearFilters = () => {
    setFilterState({
      selectedDistricts: [],
      selectedSchoolTypes: [],
      selectedSchoolCategories: []
    })
  }

  const hasActiveFilters = () => {
    return filterState.selectedDistricts.length > 0 ||
           filterState.selectedSchoolTypes.length > 0 ||
           filterState.selectedSchoolCategories.length > 0
  }

  const getActiveFilterCount = () => {
    return filterState.selectedDistricts.length +
           filterState.selectedSchoolTypes.length +
           filterState.selectedSchoolCategories.length
  }

  return {
    filterState,
    updateFilter,
    clearFilters,
    hasActiveFilters: hasActiveFilters(),
    activeFilterCount: getActiveFilterCount()
  }
}
