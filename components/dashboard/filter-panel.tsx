'use client'

import { useState, useEffect, useRef } from 'react'
import { Filter, X, ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useFilterOptions, useFilterState, FilterOption } from '@/hooks/use-filter-options'

interface FilterPanelProps {
  onFiltersChange: (filters: {
    districts: number[]
    schoolTypes: number[]
    schoolCategories: number[]
  }) => void
}

export function FilterPanel({ onFiltersChange }: FilterPanelProps) {
  const { filterOptions, isLoading, error, refresh } = useFilterOptions()
  const { filterState, updateFilter, clearFilters, hasActiveFilters, activeFilterCount } = useFilterState()
  const [isExpanded, setIsExpanded] = useState(false)
  const [expandedSection, setExpandedSection] = useState<string | null>(null)
  const [searchTerms, setSearchTerms] = useState<{
    districts: string
    schoolTypes: string
    schoolCategories: string
  }>({
    districts: '',
    schoolTypes: '',
    schoolCategories: ''
  })
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Update parent component when filters change
  useEffect(() => {
    onFiltersChange({
      districts: filterState.selectedDistricts,
      schoolTypes: filterState.selectedSchoolTypes,
      schoolCategories: filterState.selectedSchoolCategories
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterState])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setExpandedSection(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleFilterChange = (type: 'districts' | 'schoolTypes' | 'schoolCategories', value: number[]) => {
    updateFilter(`selected${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof filterState, value)
    onFiltersChange({
      districts: type === 'districts' ? value : filterState.selectedDistricts,
      schoolTypes: type === 'schoolTypes' ? value : filterState.selectedSchoolTypes,
      schoolCategories: type === 'schoolCategories' ? value : filterState.selectedSchoolCategories
    })
  }

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  // Filter options based on search terms
  const getFilteredOptions = (options: FilterOption[], searchTerm: string) => {
    if (!searchTerm) return options
    return options.filter(option => 
      option.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (option.code && option.code.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  }

  // Handle search input changes
  const handleSearchChange = (section: keyof typeof searchTerms, value: string) => {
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

  // Clear all filters and search terms
  const handleClearAll = () => {
    clearFilters()
    setSearchTerms({
      districts: '',
      schoolTypes: '',
      schoolCategories: ''
    })
  }

  const MultiSelectDropdown = ({ 
    options, 
    selectedValues, 
    onChange, 
    placeholder, 
    sectionKey 
  }: {
    options: FilterOption[]
    selectedValues: number[]
    onChange: (values: number[]) => void
    placeholder: string
    sectionKey: string
  }) => {
    const isExpanded = expandedSection === sectionKey
    const searchTerm = searchTerms[sectionKey as keyof typeof searchTerms]
    const filteredOptions = getFilteredOptions(options, searchTerm)

    const handleOptionToggle = (optionId: number) => {
      const newValues = selectedValues.includes(optionId)
        ? selectedValues.filter(id => id !== optionId)
        : [...selectedValues, optionId]
      onChange(newValues)
    }

    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => toggleSection(sectionKey)}
          className="w-full flex items-center justify-between px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={options.length === 0}
        >
          <span className="text-gray-700">
            {options.length === 0 
              ? 'Loading...' 
              : selectedValues.length > 0 
                ? `${selectedValues.length} selected` 
                : placeholder
            }
          </span>
          {options.length > 0 && (isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)}
        </button>
        
        {isExpanded && options.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-80 overflow-hidden">
            {/* Search Input */}
            <div className="p-3 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(sectionKey as keyof typeof searchTerms, e.target.value)}
                  className="w-full pl-10 pr-8 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                    className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedValues.includes(option.id)}
                      onChange={() => handleOptionToggle(option.id)}
                      className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-700">{option.name}</span>
                    {option.code && (
                      <span className="ml-auto text-xs text-gray-500">({option.code})</span>
                    )}
                  </label>
                ))
              ) : (
                <div className="px-3 py-4 text-sm text-gray-500 text-center">
                  {searchTerm ? 'No results found' : 'No options available'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-500">Loading filters...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5 text-red-400" />
          <span className="text-sm text-red-500">Error loading filters</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900">Filters</h3>
            {activeFilterCount > 0 && (
              <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={refresh}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
              disabled={isLoading}
            >
              <span>{isLoading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleClearAll}
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
              >
                <X className="h-4 w-4" />
                <span>Clear all</span>
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-4">
          {/* District Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              District
            </label>
            <MultiSelectDropdown
              options={filterOptions.districts}
              selectedValues={filterState.selectedDistricts}
              onChange={(values) => handleFilterChange('districts', values)}
              placeholder="Select districts"
              sectionKey="districts"
            />
          </div>

          {/* School Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              School Type
            </label>
            <MultiSelectDropdown
              options={filterOptions.schoolTypes}
              selectedValues={filterState.selectedSchoolTypes}
              onChange={(values) => handleFilterChange('schoolTypes', values)}
              placeholder="Select school types"
              sectionKey="schoolTypes"
            />
          </div>

          {/* School Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              School Category
            </label>
            <MultiSelectDropdown
              options={filterOptions.schoolCategories}
              selectedValues={filterState.selectedSchoolCategories}
              onChange={(values) => handleFilterChange('schoolCategories', values)}
              placeholder="Select school categories"
              sectionKey="schoolCategories"
            />
          </div>
        </div>
      )}
    </div>
  )
}
