'use client'

import { useState, useEffect } from 'react'
import { Filter, MapPin, School, Users, Calendar, Search, X, ChevronDown } from 'lucide-react'

interface SearchFilterProps {
  onFilterChange?: (filters: FilterState) => void
  onSearch?: (query: string) => void
  placeholder?: string
  showFilters?: boolean
}

interface FilterState {
  districts: number[]
  schoolTypes: number[]
  schoolCategories: number[]
  timePeriod: string
  status: string
}

interface FilterOption {
  id: number
  name: string
  code?: string
}

export function SearchFilter({ 
  onFilterChange,
  onSearch,
  placeholder = "Search...",
  showFilters = true 
}: SearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState<FilterState>({
    districts: [],
    schoolTypes: [],
    schoolCategories: [],
    timePeriod: '',
    status: ''
  })
  
  const [filterOptions, setFilterOptions] = useState<{
    districts: FilterOption[]
    schoolTypes: FilterOption[]
    schoolCategories: FilterOption[]
  }>({
    districts: [],
    schoolTypes: [],
    schoolCategories: []
  })
  
  const [expandedDropdown, setExpandedDropdown] = useState<string | null>(null)
  const [searchTerms, setSearchTerms] = useState<{
    districts: string
    schoolTypes: string
    schoolCategories: string
  }>({
    districts: '',
    schoolTypes: '',
    schoolCategories: ''
  })

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (expandedDropdown) {
        const target = event.target as Element
        if (!target.closest('.filter-dropdown')) {
          console.log('🔍 Clicking outside, closing dropdown')
          setExpandedDropdown(null)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [expandedDropdown])

  // Fetch filter options from API
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        console.log('🔍 Fetching filter options from /api/filters/options...')
        const response = await fetch('/api/filters/options')
        const data = await response.json()
        console.log('🔍 Filter options fetched:', data)
        if (data.success) {
          console.log('✅ Setting filter options:', {
            districts: data.data.districts?.length || 0,
            schoolTypes: data.data.schoolTypes?.length || 0,
            schoolCategories: data.data.schoolCategories?.length || 0
          })
          setFilterOptions(data.data)
          console.log('✅ Filter options state updated')
        } else {
          console.error('❌ API returned success: false', data)
        }
      } catch (error) {
        console.error('❌ Error fetching filter options:', error)
      }
    }
    
    fetchFilterOptions()
  }, [])

  const handleFilterChange = (key: keyof FilterState, value: any) => {
    console.log('🔍 SearchFilter handleFilterChange called:', { key, value, currentFilters: filters })
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    console.log('🔍 SearchFilter calling onFilterChange with:', newFilters)
    onFilterChange?.(newFilters)
  }

  const handleSearchQueryChange = (query: string) => {
    setSearchQuery(query)
    onSearch?.(query)
  }

  // Filter options based on search terms
  const getFilteredOptions = (options: FilterOption[], searchTerm: string) => {
    if (!searchTerm) return options
    const filtered = options.filter(option => 
      option.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (option.code && option.code.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    console.log(`🔍 Filtered ${options.length} options to ${filtered.length} using search term:`, searchTerm)
    return filtered
  }

  // Handle search input changes
  const handleSearchChange = (section: keyof typeof searchTerms, value: string) => {
    console.log(`🔍 Searching in ${section}:`, value)
    setSearchTerms(prev => ({
      ...prev,
      [section]: value
    }))
  }

  // Clear search for a specific section
  const clearSearch = (section: keyof typeof searchTerms) => {
    setSearchTerms(prev => ({
      ...prev,
      [section]: ''
    }))
  }

  // Toggle dropdown
  const toggleDropdown = (section: string) => {
    console.log(`🔍 Toggling dropdown for section: ${section}, current: ${expandedDropdown}`)
    const newState = expandedDropdown === section ? null : section
    console.log(`🔍 Setting new state to: ${newState}`)
    setExpandedDropdown(newState)
    
    // Force a re-render to ensure state updates
    setTimeout(() => {
      console.log(`🔍 State after timeout: ${expandedDropdown}`)
    }, 100)
  }

  // Handle multi-select option toggle
  const handleOptionToggle = (section: 'districts' | 'schoolTypes' | 'schoolCategories', optionId: number) => {
    const currentValues = filters[section]
    const newValues = currentValues.includes(optionId)
      ? currentValues.filter(id => id !== optionId)
      : [...currentValues, optionId]
    console.log(`✅ Toggled ${section} filter:`, { optionId, newValues })
    handleFilterChange(section, newValues)
  }

  // Clear all filters
  const clearAllFilters = () => {
    const clearedFilters = {
      districts: [],
      schoolTypes: [],
      schoolCategories: [],
      timePeriod: '',
      status: ''
    }
    setFilters(clearedFilters)
    setSearchTerms({
      districts: '',
      schoolTypes: '',
      schoolCategories: ''
    })
    setExpandedDropdown(null) // Close all dropdowns
    onFilterChange?.(clearedFilters)
  }

  // Apply filters and close all dropdowns
  const applyFilters = () => {
    setExpandedDropdown(null) // Close all dropdowns
    onFilterChange?.(filters)
  }

  // Multi-select dropdown component
  const MultiSelectDropdown = ({ 
    options, 
    selectedValues, 
    onChange, 
    placeholder, 
    sectionKey,
    icon: Icon
  }: {
    options: FilterOption[]
    selectedValues: number[]
    onChange: (values: number[]) => void
    placeholder: string
    sectionKey: string
    icon: any
  }) => {
    const isExpanded = expandedDropdown === sectionKey
    const searchTerm = searchTerms[sectionKey as keyof typeof searchTerms]
    const filteredOptions = getFilteredOptions(options, searchTerm)
    
    console.log(`🔍 MultiSelectDropdown ${sectionKey}:`, {
      optionsCount: options.length,
      selectedCount: selectedValues.length,
      isExpanded,
      searchTerm,
      filteredCount: filteredOptions.length,
      expandedDropdown,
      isExpandedCheck: expandedDropdown === sectionKey
    })

    return (
      <div className="relative filter-dropdown">
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            console.log(`🔍 Button clicked for ${sectionKey}`)
            toggleDropdown(sectionKey)
          }}
          className={`flex items-center gap-2 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#fbac1b] dark:text-white min-w-[200px] ${
            isExpanded 
              ? 'border-[#fbac1b] bg-amber-50 dark:bg-amber-900/20' 
              : 'border-gray-300 bg-white dark:bg-gray-700 dark:border-gray-600'
          }`}
        >
          <Icon className="h-4 w-4 text-gray-500" />
          <span className="text-sm">
            {selectedValues.length > 0 
              ? `${selectedValues.length} selected` 
              : placeholder
            }
          </span>
          <ChevronDown className="h-4 w-4 ml-auto" />
        </button>
        
        {isExpanded && (
          <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-80 overflow-hidden" style={{display: 'block'}}>
            {/* Search Input */}
            <div className="p-3 border-b border-gray-200 dark:border-gray-600">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(sectionKey as keyof typeof searchTerms, e.target.value)}
                  className="w-full pl-10 pr-8 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white"
                />
                {searchTerm && (
                  <button
                    onClick={() => clearSearch(sectionKey as keyof typeof searchTerms)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            
            {/* Options List */}
            <div className="max-h-60 overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <label
                    key={option.id}
                    className="flex items-center px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedValues.includes(option.id)}
                      onChange={() => handleOptionToggle(sectionKey as 'districts' | 'schoolTypes' | 'schoolCategories', option.id)}
                      className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{option.name}</span>
                    {option.code && (
                      <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">({option.code})</span>
                    )}
                  </label>
                ))
              ) : (
                <div className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                  {searchTerm ? 'No results found' : 'No options available'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Search Bar */}
      {onSearch && (
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={placeholder}
              value={searchQuery}
              onChange={(e) => handleSearchQueryChange(e.target.value)}
              className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-[#fbac1b] focus:border-transparent dark:text-white text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchQueryChange('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Filters */}
        {showFilters && (
          <div className="flex flex-wrap gap-3 w-full">
            {/* Districts Filter */}
            <MultiSelectDropdown
              options={filterOptions.districts}
              selectedValues={filters.districts}
              onChange={(values) => handleFilterChange('districts', values)}
              placeholder="All Districts"
              sectionKey="districts"
              icon={MapPin}
            />
            
            {/* School Types Filter */}
            <MultiSelectDropdown
              options={filterOptions.schoolTypes}
              selectedValues={filters.schoolTypes}
              onChange={(values) => handleFilterChange('schoolTypes', values)}
              placeholder="All School Types"
              sectionKey="schoolTypes"
              icon={School}
            />
            
            {/* School Categories Filter */}
            <MultiSelectDropdown
              options={filterOptions.schoolCategories}
              selectedValues={filters.schoolCategories}
              onChange={(values) => handleFilterChange('schoolCategories', values)}
              placeholder="All School Categories"
              sectionKey="schoolCategories"
              icon={Users}
            />
            
            {/* Status Filter */}
            {/* <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              <select 
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-[#fbac1b] dark:text-white"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="offline">Offline</option>
                <option value="maintenance">Under Maintenance</option>
              </select>
            </div> */}
            
            {/* Time Period Filter */}
              {/* <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <select 
                  value={filters.timePeriod}
                  onChange={(e) => handleFilterChange('timePeriod', e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-[#fbac1b] dark:text-white"
                >
                  <option value="">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                  <option value="year">This Year</option>
                </select>
              </div> */}
            
            <button 
              onClick={applyFilters}
              className="px-4 py-2 bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Apply Filters
            </button>
            
            <button 
              onClick={clearAllFilters}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Clear
            </button>
          </div>
        )}
      </div>
      
      {/* Active Filters Display */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Active filters:</span>
            {filters.districts.length > 0 && (
              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">
                Districts: {filters.districts.length} selected
              </span>
            )}
            {filters.schoolTypes.length > 0 && (
              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">
                School Types: {filters.schoolTypes.length} selected
              </span>
            )}
            {filters.schoolCategories.length > 0 && (
              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">
                School Categories: {filters.schoolCategories.length} selected
              </span>
            )}
            {filters.status && (
              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">
                Status: {filters.status}
              </span>
            )}
            {filters.timePeriod && (
              <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs">
                Period: {filters.timePeriod}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
