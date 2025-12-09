// Bulk Data Sync Service
// Handles high-volume data sync during morning rush (1 lakh hits in 10-15 minutes)

import { timeWatchService, TimeWatchPunchData, CheckinCheckoutLog } from '@/lib/api/timewatch'

interface BulkSyncConfig {
  batchSize: number
  maxConcurrentBatches: number
  retryAttempts: number
  retryDelay: number
  timeoutMs: number
}

interface BulkSyncResult {
  success: boolean
  totalProcessed: number
  totalErrors: number
  batchesProcessed: number
  processingTimeMs: number
  errors: string[]
  summary: {
    punchDataStored: number
    attendanceCalculated: number
    duplicatesSkipped: number
  }
}

export class BulkSyncService {
  private config: BulkSyncConfig
  private directusUrl: string

  constructor() {
    this.config = {
      batchSize: 1000, // Process 1000 records per batch
      maxConcurrentBatches: 5, // Max 5 concurrent batches
      retryAttempts: 3,
      retryDelay: 1000, // 1 second
      timeoutMs: 30000, // 30 seconds per batch
    }
    this.directusUrl = process.env.DIRECTUS_URL || process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://161.97.101.130:8055'
  }

  /**
   * Process bulk punch data with optimized performance
   */
  async processBulkPunchData(
    punchData: TimeWatchPunchData[],
    options: Partial<BulkSyncConfig> = {}
  ): Promise<BulkSyncResult> {
    const startTime = Date.now()
    const config = { ...this.config, ...options }
    
    console.log(`Starting bulk sync for ${punchData.length} records`)
    console.log(`Batch size: ${config.batchSize}, Max concurrent: ${config.maxConcurrentBatches}`)

    const result: BulkSyncResult = {
      success: true,
      totalProcessed: 0,
      totalErrors: 0,
      batchesProcessed: 0,
      processingTimeMs: 0,
      errors: [],
      summary: {
        punchDataStored: 0,
        attendanceCalculated: 0,
        duplicatesSkipped: 0,
      },
    }

    try {
      // Remove duplicates based on UserID + PunchTime
      const uniqueData = this.removeDuplicates(punchData)
      result.summary.duplicatesSkipped = punchData.length - uniqueData.length

      // Split into batches
      const batches = this.createBatches(uniqueData, config.batchSize)
      console.log(`Created ${batches.length} batches`)

      // Process batches with concurrency control
      const batchResults = await this.processBatchesConcurrently(batches, config)

      // Aggregate results
      for (const batchResult of batchResults) {
        result.totalProcessed += batchResult.processed
        result.totalErrors += batchResult.errors.length
        result.batchesProcessed++
        result.errors.push(...batchResult.errors)
        result.summary.punchDataStored += batchResult.stored
      }

      // Calculate attendance for today
      const today = new Date().toISOString().split('T')[0]
      const attendanceRecords = await timeWatchService.calculateAttendance(today)
      const attendanceResult = await timeWatchService.storeAttendanceRecords(attendanceRecords)
      result.summary.attendanceCalculated = attendanceResult.count

      result.success = result.totalErrors === 0
      result.processingTimeMs = Date.now() - startTime

      console.log(`Bulk sync completed in ${result.processingTimeMs}ms`)
      console.log(`Processed: ${result.totalProcessed}, Errors: ${result.totalErrors}`)

      return result
    } catch (error) {
      result.success = false
      result.processingTimeMs = Date.now() - startTime
      result.errors.push(error instanceof Error ? error.message : 'Unknown error')
      
      console.error('Bulk sync failed:', error)
      return result
    }
  }

  /**
   * Remove duplicate punch data
   */
  private removeDuplicates(punchData: TimeWatchPunchData[]): TimeWatchPunchData[] {
    const seen = new Set<string>()
    const unique: TimeWatchPunchData[] = []

    for (const punch of punchData) {
      const key = `${punch.UserID}-${punch.PunchTime}`
      if (!seen.has(key)) {
        seen.add(key)
        unique.push(punch)
      }
    }

    return unique
  }

  /**
   * Create batches from punch data
   */
  private createBatches(punchData: TimeWatchPunchData[], batchSize: number): TimeWatchPunchData[][] {
    const batches: TimeWatchPunchData[][] = []
    
    for (let i = 0; i < punchData.length; i += batchSize) {
      batches.push(punchData.slice(i, i + batchSize))
    }

    return batches
  }

  /**
   * Process batches with concurrency control
   */
  private async processBatchesConcurrently(
    batches: TimeWatchPunchData[][],
    config: BulkSyncConfig
  ): Promise<Array<{ processed: number; stored: number; errors: string[] }>> {
    const results: Array<{ processed: number; stored: number; errors: string[] }> = []
    const semaphore = new Semaphore(config.maxConcurrentBatches)

    const batchPromises = batches.map(async (batch, index) => {
      await semaphore.acquire()
      
      try {
        console.log(`Processing batch ${index + 1}/${batches.length} (${batch.length} records)`)
        const result = await this.processBatch(batch, config)
        return result
      } finally {
        semaphore.release()
      }
    })

    const batchResults = await Promise.all(batchPromises)
    return batchResults
  }

  /**
   * Process a single batch
   */
  private async processBatch(
    batch: TimeWatchPunchData[],
    config: BulkSyncConfig
  ): Promise<{ processed: number; stored: number; errors: string[] }> {
    const result = { processed: 0, stored: 0, errors: [] as string[] }

    for (let attempt = 1; attempt <= config.retryAttempts; attempt++) {
      try {
        const storeResult = await this.storeBatchWithTimeout(batch, config.timeoutMs)
        
        result.processed = batch.length
        result.stored = storeResult.count
        result.errors = storeResult.errors

        if (storeResult.success) {
          break
        } else if (attempt < config.retryAttempts) {
          console.warn(`Batch failed, retrying (${attempt}/${config.retryAttempts})`)
          await this.delay(config.retryDelay)
        }
      } catch (error) {
        result.errors.push(`Batch processing error: ${error instanceof Error ? error.message : 'Unknown error'}`)
        
        if (attempt < config.retryAttempts) {
          await this.delay(config.retryDelay)
        }
      }
    }

    return result
  }

  /**
   * Store batch with timeout
   */
  private async storeBatchWithTimeout(
    batch: TimeWatchPunchData[],
    timeoutMs: number
  ): Promise<{ success: boolean; count: number; errors: string[] }> {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve({
          success: false,
          count: 0,
          errors: ['Batch processing timeout'],
        })
      }, timeoutMs)

      timeWatchService.storePunchData(batch)
        .then((result) => {
          clearTimeout(timeout)
          resolve(result)
        })
        .catch((error) => {
          clearTimeout(timeout)
          resolve({
            success: false,
            count: 0,
            errors: [error instanceof Error ? error.message : 'Unknown error'],
          })
        })
    })
  }

  /**
   * Delay utility
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(): Promise<{
    averageProcessingTime: number
    recordsPerSecond: number
    errorRate: number
    lastSyncTime: string | null
  }> {
    try {
      // Get sync statistics from Directus using dynamic authentication
      const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
      let authHeader: HeadersInit = {}
      
      // Try user session token first
      try {
        const { cookies } = await import('next/headers')
        const store = await cookies()
        const token = store.get('directus_token')?.value
        if (token) {
          authHeader = { Authorization: `Bearer ${token}` }
        } else {
          authHeader = await getServiceAuthHeader()
        }
      } catch {
        authHeader = await getServiceAuthHeader()
      }
      
      const response = await fetch(`${this.directusUrl}/items/sync_statistics?sort=-created_at&limit=10`, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeader,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch performance metrics')
      }

      const data = await response.json()
      const stats = data.data || []

      if (stats.length === 0) {
        return {
          averageProcessingTime: 0,
          recordsPerSecond: 0,
          errorRate: 0,
          lastSyncTime: null,
        }
      }

      const totalTime = stats.reduce((sum: number, stat: any) => sum + (stat.processing_time || 0), 0)
      const totalRecords = stats.reduce((sum: number, stat: any) => sum + (stat.records_processed || 0), 0)
      const totalErrors = stats.reduce((sum: number, stat: any) => sum + (stat.errors || 0), 0)

      return {
        averageProcessingTime: totalTime / stats.length,
        recordsPerSecond: totalRecords / (totalTime / 1000),
        errorRate: totalErrors / totalRecords,
        lastSyncTime: stats[0]?.created_at || null,
      }
    } catch (error) {
      console.error('Error fetching performance metrics:', error)
      return {
        averageProcessingTime: 0,
        recordsPerSecond: 0,
        errorRate: 0,
        lastSyncTime: null,
      }
    }
  }
}

/**
 * Semaphore class for concurrency control
 */
class Semaphore {
  private permits: number
  private waiting: Array<() => void> = []

  constructor(permits: number) {
    this.permits = permits
  }

  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--
      return
    }

    return new Promise((resolve) => {
      this.waiting.push(resolve)
    })
  }

  release(): void {
    this.permits++
    
    if (this.waiting.length > 0) {
      const next = this.waiting.shift()
      if (next) {
        this.permits--
        next()
      }
    }
  }
}

// Export singleton instance
export const bulkSyncService = new BulkSyncService()
