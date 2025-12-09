// TimeWatch Sync Scheduler
// Runs every 60 seconds to sync data from TimeWatch devices

import { timeWatchService } from '@/lib/api/timewatch'

interface SyncState {
  lastSync: string | null
  isRunning: boolean
  errorCount: number
  lastError: string | null
}

class TimeWatchSyncScheduler {
  private intervalId: NodeJS.Timeout | null = null
  private syncState: SyncState = {
    lastSync: null,
    isRunning: false,
    errorCount: 0,
    lastError: null,
  }
  private maxErrors = 5
  private syncInterval = 60000 // 60 seconds

  constructor() {
    this.loadSyncState()
  }

  /**
   * Start the sync scheduler
   */
  start(): void {
    if (this.intervalId) {
      console.log('TimeWatch sync scheduler is already running')
      return
    }

    console.log('Starting TimeWatch sync scheduler (60s interval)')
    
    // Run immediately on start
    this.performSync()
    
    // Then run every 60 seconds
    this.intervalId = setInterval(() => {
      this.performSync()
    }, this.syncInterval)
  }

  /**
   * Stop the sync scheduler
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
      console.log('TimeWatch sync scheduler stopped')
    }
  }

  /**
   * Get current sync status
   */
  getStatus(): SyncState & { isActive: boolean } {
    return {
      ...this.syncState,
      isActive: this.intervalId !== null,
    }
  }

  /**
   * Perform a manual sync
   */
  async manualSync(): Promise<{ success: boolean; message: string; syncedCount: number }> {
    if (this.syncState.isRunning) {
      return {
        success: false,
        message: 'Sync is already running',
        syncedCount: 0,
      }
    }

    return await this.performSync()
  }

  /**
   * Perform the actual sync operation
   */
  private async performSync(): Promise<{ success: boolean; message: string; syncedCount: number }> {
    if (this.syncState.isRunning) {
      return {
        success: false,
        message: 'Sync is already running',
        syncedCount: 0,
      }
    }

    this.syncState.isRunning = true
    this.syncState.lastError = null

    try {
      console.log('Starting TimeWatch sync...')
      
      const result = await timeWatchService.syncData(this.syncState.lastSync || undefined)
      
      if (result.success) {
        this.syncState.lastSync = new Date().toISOString()
        this.syncState.errorCount = 0
        this.syncState.lastError = null
        
        console.log(`TimeWatch sync completed: ${result.message}`)
        
        // Save sync state
        await this.saveSyncState()
        
        return result
      } else {
        throw new Error(result.message)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown sync error'
      this.syncState.errorCount++
      this.syncState.lastError = errorMessage
      
      console.error('TimeWatch sync error:', errorMessage)
      
      // If too many errors, stop the scheduler
      if (this.syncState.errorCount >= this.maxErrors) {
        console.error(`Too many sync errors (${this.syncState.errorCount}), stopping scheduler`)
        this.stop()
      }
      
      return {
        success: false,
        message: errorMessage,
        syncedCount: 0,
      }
    } finally {
      this.syncState.isRunning = false
    }
  }

  /**
   * Load sync state from storage using dynamic authentication
   */
  private async loadSyncState(): Promise<void> {
    try {
      const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
      const authHeader = await getServiceAuthHeader()
      
      const response = await fetch(`${process.env.DIRECTUS_URL}/items/sync_state?filter[key][_eq]=timewatch_last_sync`, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeader,
        },
      })

      if (response.ok) {
        const data = await response.json()
        this.syncState.lastSync = data.data?.[0]?.value || null
      } else {
        console.warn(`Failed to load sync state: ${response.status} ${response.statusText}`)
      }
    } catch (error) {
      console.warn('Failed to load sync state:', error)
    }
  }

  /**
   * Save sync state to storage using dynamic authentication
   */
  private async saveSyncState(): Promise<void> {
    try {
      const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
      const authHeader = await getServiceAuthHeader()
      
      const response = await fetch(`${process.env.DIRECTUS_URL}/items/sync_state`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeader,
        },
        body: JSON.stringify({
          key: 'timewatch_last_sync',
          value: this.syncState.lastSync,
        }),
      })

      if (!response.ok) {
        console.warn(`Failed to save sync state: ${response.status} ${response.statusText}`)
      }
    } catch (error) {
      console.warn('Error saving sync state:', error)
    }
  }

  /**
   * Reset error count (useful for recovery)
   */
  resetErrorCount(): void {
    this.syncState.errorCount = 0
    this.syncState.lastError = null
    console.log('Sync error count reset')
  }

  /**
   * Update sync interval
   */
  setSyncInterval(intervalMs: number): void {
    this.syncInterval = intervalMs
    
    if (this.intervalId) {
      this.stop()
      this.start()
    }
  }
}

// Export singleton instance
export const timeWatchSyncScheduler = new TimeWatchSyncScheduler()

// Auto-start the scheduler in production
if (process.env.NODE_ENV === 'production') {
  timeWatchSyncScheduler.start()
}
