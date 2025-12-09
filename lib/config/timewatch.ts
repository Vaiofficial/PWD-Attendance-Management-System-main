// TimeWatch Configuration
// Environment variables and configuration for TimeWatch integration

export const timeWatchConfig = {
  // TimeWatch API Configuration
  apiUrl: process.env.TIMEWATCH_API_URL || 'http://161.97.101.130:7882/TimeWatchAPI',
  apiKey: process.env.TIMEWATCH_API_KEY || 'T!meW@tch#123@',
  
  // Directus Configuration
  directusUrl: process.env.DIRECTUS_URL || 'http://161.97.101.130:8055',
  directusToken: process.env.DIRECTUS_TOKEN || '',
  
  // Sync Configuration
  syncInterval: parseInt(process.env.SYNC_INTERVAL_MS || '60000'), // 60 seconds
  bulkSyncBatchSize: parseInt(process.env.BULK_SYNC_BATCH_SIZE || '1000'),
  bulkSyncMaxConcurrent: parseInt(process.env.BULK_SYNC_MAX_CONCURRENT || '5'),
  bulkSyncRetryAttempts: parseInt(process.env.BULK_SYNC_RETRY_ATTEMPTS || '3'),
  
  // Performance Configuration
  maxErrors: 5,
  timeoutMs: 30000, // 30 seconds
  
  // Collection Names
  collections: {
    checkinCheckoutLog: 'Checkin_CheckOut_Log',
    deviceUserMapping: 'device_user_mapping',
    attendance: 'Attendance',
    syncState: 'sync_state',
    syncStatistics: 'sync_statistics',
  },
  
  // TimeWatch API Endpoints
  endpoints: {
    getPunchData: '/GetPunchData',
    addUser: '/AddUser',
    getUser: '/GetUser',
    deleteUser: '/DeleteUser',
  },
  
  // Verification Methods Mapping
  verifyModeMapping: {
    'Face': 'face',
    'Fingerprint': 'fingerprint',
    'Card': 'card',
    'Manual': 'manual',
  },
  
  // Log Types
  logTypes: {
    IN: 0,
    OUT: 1,
  },
  
  // Person Types
  personTypes: {
    STUDENT: 0,
    STAFF: 1,
  },
}

// Validation function
export function validateTimeWatchConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (!timeWatchConfig.apiUrl) {
    errors.push('TIMEWATCH_API_URL is required')
  }
  
  if (!timeWatchConfig.apiKey) {
    errors.push('TIMEWATCH_API_KEY is required')
  }
  
  if (!timeWatchConfig.directusUrl) {
    errors.push('DIRECTUS_URL is required')
  }
  
  if (!timeWatchConfig.directusToken) {
    errors.push('DIRECTUS_TOKEN is required')
  }
  
  if (timeWatchConfig.syncInterval < 10000) {
    errors.push('SYNC_INTERVAL_MS must be at least 10000ms (10 seconds)')
  }
  
  if (timeWatchConfig.bulkSyncBatchSize < 100) {
    errors.push('BULK_SYNC_BATCH_SIZE must be at least 100')
  }
  
  if (timeWatchConfig.bulkSyncMaxConcurrent < 1) {
    errors.push('BULK_SYNC_MAX_CONCURRENT must be at least 1')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  }
}

// Get configuration for specific environment
export function getTimeWatchConfig(environment: 'development' | 'production' | 'test' = 'development') {
  const baseConfig = { ...timeWatchConfig }
  
  switch (environment) {
    case 'development':
      return {
        ...baseConfig,
        syncInterval: 30000, // 30 seconds for development
        bulkSyncBatchSize: 500, // Smaller batches for development
        bulkSyncMaxConcurrent: 2, // Fewer concurrent batches for development
      }
    
    case 'test':
      return {
        ...baseConfig,
        syncInterval: 10000, // 10 seconds for testing
        bulkSyncBatchSize: 100, // Small batches for testing
        bulkSyncMaxConcurrent: 1, // Single batch for testing
        timeoutMs: 5000, // Shorter timeout for testing
      }
    
    case 'production':
    default:
      return baseConfig
  }
}
