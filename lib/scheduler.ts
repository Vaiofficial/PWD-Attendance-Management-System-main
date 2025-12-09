// Automated sync scheduler for TimeWatch integration
import { timeWatchService } from './api/timewatch'

export class SyncScheduler {
  private syncInterval: NodeJS.Timeout | null = null
  private isRunning = false

  /**
   * Start the automated sync scheduler
   * @param intervalMinutes - How often to sync in minutes (default: 15 minutes)
   */
  start(intervalMinutes: number = 15) {
    if (this.isRunning) {
      console.log('⚠️ Scheduler already running')
      return
    }

    console.log(`🕐 Starting TimeWatch sync scheduler (every ${intervalMinutes} minutes)`)
    this.isRunning = true

    // Run initial sync
    this.performSync()

    // Schedule recurring syncs
    this.syncInterval = setInterval(() => {
      this.performSync()
    }, intervalMinutes * 60 * 1000)
  }

  /**
   * Stop the automated sync scheduler
   */
  stop() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
    this.isRunning = false
    console.log('🛑 TimeWatch sync scheduler stopped')
  }

  /**
   * Perform a sync operation
   */
  private async performSync() {
    try {
      console.log('🔄 Automated sync starting...')
      const startTime = Date.now()
      
      // Get last sync time from storage or default to 1 hour ago
      const lastSyncTime = await this.getLastSyncTime()
      
      const result = await timeWatchService.syncData(lastSyncTime)
      
      const duration = Date.now() - startTime
      console.log(`✅ Automated sync completed in ${duration}ms:`, {
        success: result.success,
        syncedCount: result.syncedCount,
        message: result.message
      })

      // Store the sync time for next run
      if (result.success) {
        await this.setLastSyncTime(new Date().toISOString())
      }

      // Log metrics for monitoring
      this.logSyncMetrics(result, duration)

    } catch (error) {
      console.error('❌ Automated sync failed:', error)
      // Could add alerting here (email, Slack, etc.)
    }
  }

  /**
   * Get the last successful sync time
   */
  private async getLastSyncTime(): Promise<string> {
    try {
      // Try to get from environment or file system
      const envTime = process.env.LAST_SYNC_TIME
      if (envTime) {
        return envTime
      }

      // Default to 1 hour ago
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
      return oneHourAgo.toISOString()
    } catch (error) {
      console.warn('Failed to get last sync time, using default')
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
      return oneHourAgo.toISOString()
    }
  }

  /**
   * Store the last successful sync time
   */
  private async setLastSyncTime(timestamp: string) {
    try {
      // Store in environment variable for this session
      process.env.LAST_SYNC_TIME = timestamp
      
      // Could also store in database, file, or external service
      console.log(`📅 Last sync time updated: ${timestamp}`)
    } catch (error) {
      console.warn('Failed to store last sync time:', error)
    }
  }

  /**
   * Log sync metrics for monitoring
   */
  private logSyncMetrics(result: any, duration: number) {
    const metrics = {
      timestamp: new Date().toISOString(),
      success: result.success,
      syncedCount: result.syncedCount,
      duration,
      message: result.message
    }

    // Log to console (could be sent to monitoring service)
    console.log('📊 Sync Metrics:', JSON.stringify(metrics))
    
    // Could integrate with monitoring services here:
    // - Send to DataDog, New Relic, etc.
    // - Store in database for analytics
    // - Send alerts on failures
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      hasInterval: this.syncInterval !== null,
      lastSyncTime: process.env.LAST_SYNC_TIME || 'Never'
    }
  }
}

// Export singleton instance
export const syncScheduler = new SyncScheduler()
