import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num)
}

export function formatPercentage(num: number): string {
  return `${num.toFixed(1)}%`
}

export function getAttendanceStatus(percentage: number): 'excellent' | 'good' | 'average' | 'poor' {
  if (percentage >= 90) return 'excellent'
  if (percentage >= 80) return 'good'
  if (percentage >= 70) return 'average'
  return 'poor'
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'online':
      return 'text-green-600'
    case 'offline':
      return 'text-red-600'
    case 'warning':
      return 'text-yellow-600'
    default:
      return 'text-gray-600'
  }
}
