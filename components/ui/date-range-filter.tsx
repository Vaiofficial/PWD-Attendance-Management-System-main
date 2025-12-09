"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, Filter, X } from "lucide-react"
import { format, subDays, subWeeks, subMonths, subQuarters, subYears, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear } from "date-fns"

// Custom half-year functions since they don't exist in date-fns
const startOfHalfYear = (date: Date): Date => {
  const year = date.getFullYear()
  const month = date.getMonth()
  const halfYearStart = month < 6 ? 0 : 6 // January or July
  return new Date(year, halfYearStart, 1)
}

const endOfHalfYear = (date: Date): Date => {
  const year = date.getFullYear()
  const month = date.getMonth()
  const halfYearEnd = month < 6 ? 5 : 11 // June or December
  return new Date(year, halfYearEnd + 1, 0, 23, 59, 59, 999)
}

const subHalfYears = (date: Date, amount: number): Date => {
  return subMonths(date, amount * 6)
}
import { cn } from "@/lib/utils"

export type DateRange = {
  from: Date | undefined
  to: Date | undefined
}

export type DateRangePreset = 
  | "today"
  | "yesterday" 
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "thisQuarter"
  | "lastQuarter"
  | "thisHalfYear"
  | "lastHalfYear"
  | "thisYear"
  | "lastYear"
  | "last7days"
  | "last30days"
  | "last90days"
  | "last180days"
  | "custom"

interface DateRangeFilterProps {
  onDateRangeChange: (range: DateRange, preset: DateRangePreset) => void
  className?: string
}

const presets = [
  { label: "Today", value: "today" as const, category: "Daily" },
  { label: "Yesterday", value: "yesterday" as const, category: "Daily" },
  { label: "This week", value: "thisWeek" as const, category: "Weekly" },
  { label: "Last week", value: "lastWeek" as const, category: "Weekly" },
  { label: "This month", value: "thisMonth" as const, category: "Monthly" },
  { label: "Last month", value: "lastMonth" as const, category: "Monthly" },
  { label: "This quarter", value: "thisQuarter" as const, category: "Quarterly" },
  { label: "Last quarter", value: "lastQuarter" as const, category: "Quarterly" },
  { label: "This half year", value: "thisHalfYear" as const, category: "Half Yearly" },
  { label: "Last half year", value: "lastHalfYear" as const, category: "Half Yearly" },
  { label: "This year", value: "thisYear" as const, category: "Yearly" },
  { label: "Last year", value: "lastYear" as const, category: "Yearly" },
  { label: "Last 7 days", value: "last7days" as const, category: "Rolling" },
  { label: "Last 30 days", value: "last30days" as const, category: "Rolling" },
  { label: "Last 90 days", value: "last90days" as const, category: "Rolling" },
  { label: "Last 180 days", value: "last180days" as const, category: "Rolling" },
  { label: "Custom range", value: "custom" as const, category: "Custom" },
]

export function DateRangeFilter({ onDateRangeChange, className }: DateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<DateRangePreset>("last30days")
  const [customRange, setCustomRange] = useState<DateRange>({ from: undefined, to: undefined })

  const getDateRangeFromPreset = (preset: DateRangePreset): DateRange => {
    const now = new Date()
    
    switch (preset) {
      case "today":
        return { from: startOfDay(now), to: endOfDay(now) }
      case "yesterday":
        const yesterday = subDays(now, 1)
        return { from: startOfDay(yesterday), to: endOfDay(yesterday) }
      case "thisWeek":
        return { from: startOfWeek(now), to: endOfWeek(now) }
      case "lastWeek":
        const lastWeek = subWeeks(now, 1)
        return { from: startOfWeek(lastWeek), to: endOfWeek(lastWeek) }
      case "thisMonth":
        return { from: startOfMonth(now), to: endOfMonth(now) }
      case "lastMonth":
        const lastMonth = subMonths(now, 1)
        return { from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) }
      case "thisQuarter":
        return { from: startOfQuarter(now), to: endOfQuarter(now) }
      case "lastQuarter":
        const lastQuarter = subQuarters(now, 1)
        return { from: startOfQuarter(lastQuarter), to: endOfQuarter(lastQuarter) }
      case "thisHalfYear":
        return { from: startOfHalfYear(now), to: endOfHalfYear(now) }
      case "lastHalfYear":
        const lastHalfYear = subHalfYears(now, 1)
        return { from: startOfHalfYear(lastHalfYear), to: endOfHalfYear(lastHalfYear) }
      case "thisYear":
        return { from: startOfYear(now), to: endOfYear(now) }
      case "lastYear":
        const lastYear = subYears(now, 1)
        return { from: startOfYear(lastYear), to: endOfYear(lastYear) }
      case "last7days":
        return { from: subDays(now, 7), to: endOfDay(now) }
      case "last30days":
        return { from: subDays(now, 30), to: endOfDay(now) }
      case "last90days":
        return { from: subDays(now, 90), to: endOfDay(now) }
      case "last180days":
        return { from: subDays(now, 180), to: endOfDay(now) }
      case "custom":
        return customRange
      default:
        return { from: subDays(now, 30), to: endOfDay(now) }
    }
  }

  const handlePresetSelect = (preset: DateRangePreset) => {
    setSelectedPreset(preset)
    const range = getDateRangeFromPreset(preset)
    onDateRangeChange(range, preset)
    if (preset !== "custom") {
      setIsOpen(false)
    }
  }

  const handleCustomRangeApply = () => {
    if (customRange.from && customRange.to) {
      onDateRangeChange(customRange, "custom")
      setSelectedPreset("custom")
      setIsOpen(false)
    }
  }

  const handleCustomRangeClear = () => {
    setCustomRange({ from: undefined, to: undefined })
  }

  const getDisplayText = () => {
    if (selectedPreset === "custom" && customRange.from && customRange.to) {
      return `${format(customRange.from, "MMM dd")} - ${format(customRange.to, "MMM dd, yyyy")}`
    }
    
    const preset = presets.find(p => p.value === selectedPreset)
    return preset?.label || "Select date range"
  }

  const currentRange = getDateRangeFromPreset(selectedPreset)

  return (
    <div className={cn("relative", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-[280px] justify-start text-left font-normal",
              !currentRange.from && "text-muted-foreground"
            )}
          >
            <Filter className="mr-2 h-4 w-4" />
            {getDisplayText()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex">
            {/* Presets */}
            <div className="flex flex-col max-h-96 overflow-y-auto">
              <div className="p-3 border-b">
                <h4 className="font-medium text-sm">Quick Select</h4>
              </div>
              <div className="p-1">
                {Object.entries(
                  presets.reduce((acc, preset) => {
                    if (!acc[preset.category]) acc[preset.category] = []
                    acc[preset.category].push(preset)
                    return acc
                  }, {} as Record<string, typeof presets>)
                ).map(([category, categoryPresets]) => (
                  <div key={category} className="mb-2">
                    <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {category}
                    </div>
                    {categoryPresets.map((preset) => (
                      <Button
                        key={preset.value}
                        variant={selectedPreset === preset.value ? "secondary" : "ghost"}
                        className="w-full justify-start text-left text-sm h-8"
                        onClick={() => handlePresetSelect(preset.value)}
                      >
                        {preset.label}
                      </Button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Date Range */}
            {selectedPreset === "custom" && (
              <div className="border-l">
                <div className="p-3 border-b">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm">Custom Range</h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCustomRangeClear}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="p-3">
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-muted-foreground">From</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {customRange.from ? format(customRange.from, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={customRange.from}
                            onSelect={(date) => setCustomRange(prev => ({ ...prev, from: date }))}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">To</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {customRange.to ? format(customRange.to, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={customRange.to}
                            onSelect={(date) => setCustomRange(prev => ({ ...prev, to: date }))}
                            disabled={(date) => customRange.from ? date < customRange.from : false}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <Button
                      onClick={handleCustomRangeApply}
                      disabled={!customRange.from || !customRange.to}
                      className="w-full"
                    >
                      Apply Range
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Active Filter Badge */}
      {selectedPreset !== "last30days" && (
        <Badge variant="secondary" className="ml-2">
          {getDisplayText()}
        </Badge>
      )}
    </div>
  )
}
