/**
 * Dashboard Data Cache System
 * 
 * This module provides in-memory caching for dashboard metrics to reduce 
 * load on Directus server and improve response times.
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiresAt: number
}

class DashboardCache {
  private cache: Map<string, CacheEntry<any>>
  private defaultTTL: number // Time to live in milliseconds

  constructor(defaultTTL: number = 5 * 60 * 1000) { // Default 5 minutes
    this.cache = new Map()
    this.defaultTTL = defaultTTL
  }

  /**
   * Get cached data if available and not expired
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      console.log(`🔍 Cache MISS for key: ${key}`)
      return null
    }

    const now = Date.now()
    if (now > entry.expiresAt) {
      console.log(`⏰ Cache EXPIRED for key: ${key} (age: ${Math.round((now - entry.timestamp) / 1000)}s)`)
      this.cache.delete(key)
      return null
    }

    const age = Math.round((now - entry.timestamp) / 1000)
    console.log(`✅ Cache HIT for key: ${key} (age: ${age}s, expires in: ${Math.round((entry.expiresAt - now) / 1000)}s)`)
    return entry.data as T
  }

  /**
   * Store data in cache with optional custom TTL
   */
  set<T>(key: string, data: T, ttl?: number): void {
    const now = Date.now()
    const expiresAt = now + (ttl || this.defaultTTL)
    
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt
    })
    
    console.log(`💾 Cache SET for key: ${key} (TTL: ${Math.round((ttl || this.defaultTTL) / 1000)}s)`)
  }

  /**
   * Clear specific cache entry
   */
  clear(key: string): void {
    this.cache.delete(key)
    console.log(`🗑️ Cache CLEARED for key: ${key}`)
  }

  /**
   * Clear all cache entries
   */
  clearAll(): void {
    const size = this.cache.size
    this.cache.clear()
    console.log(`🗑️ Cache CLEARED ALL (${size} entries)`)
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const now = Date.now()
    const entries = Array.from(this.cache.entries())
    
    return {
      totalEntries: entries.length,
      entries: entries.map(([key, entry]) => ({
        key,
        age: Math.round((now - entry.timestamp) / 1000),
        ttl: Math.round((entry.expiresAt - now) / 1000),
        expired: now > entry.expiresAt
      }))
    }
  }

  /**
   * Clean up expired entries
   */
  cleanup(): void {
    const now = Date.now()
    let cleaned = 0
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key)
        cleaned++
      }
    }
    
    if (cleaned > 0) {
      console.log(`🧹 Cache CLEANUP: Removed ${cleaned} expired entries`)
    }
  }
}

// Singleton instance with different TTLs for different data types
export const dashboardCache = new DashboardCache(5 * 60 * 1000) // 5 minutes for general dashboard
export const operationalCache = new DashboardCache(10 * 60 * 1000) // 10 minutes for operational metrics
export const comprehensiveCache = new DashboardCache(5 * 60 * 1000) // 5 minutes for comprehensive

// Auto cleanup every 2 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    dashboardCache.cleanup()
    operationalCache.cleanup()
    comprehensiveCache.cleanup()
  }, 2 * 60 * 1000)
}

// Cache keys constants
export const CACHE_KEYS = {
  DASHBOARD_BASIC: 'dashboard:basic',
  DASHBOARD_COMPREHENSIVE: 'dashboard:comprehensive',
  DASHBOARD_OPERATIONAL: 'dashboard:operational',
  SCHOOLS_LIST: 'data:schools',
  STUDENTS_LIST: 'data:students',
  STAFF_LIST: 'data:staff',
  DEVICES_LIST: 'data:devices'
} as const

export type CacheKey = typeof CACHE_KEYS[keyof typeof CACHE_KEYS]

