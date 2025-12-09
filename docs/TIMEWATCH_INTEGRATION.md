# TimeWatch Integration Documentation

## Overview

This document describes the TimeWatch device integration system for the PwDs Welfare Department Attendance System. The integration fetches punch data from TimeWatch devices every 60 seconds and calculates attendance based on first check-in (IN) and last check-in (OUT) for each day.

## Architecture

### Components

1. **TimeWatch API Service** (`lib/api/timewatch.ts`)
   - Fetches punch data from TimeWatch devices
   - Maps TimeWatch user IDs to Directus device user IDs
   - Stores punch data in Checkin_CheckOut_Log collection
   - Calculates attendance records

2. **Sync Scheduler** (`lib/scheduler/timewatch-sync.ts`)
   - Runs every 60 seconds in production
   - Manages sync state and error handling
   - Provides manual sync capabilities

3. **Bulk Sync Service** (`lib/api/bulk-sync.ts`)
   - Handles high-volume data processing (1 lakh hits in 10-15 minutes)
   - Implements batch processing with concurrency control
   - Optimized for morning rush scenarios

4. **API Endpoints**
   - `/api/timewatch/sync` - Manual sync operations
   - `/api/timewatch/scheduler` - Scheduler management
   - `/api/timewatch/bulk-sync` - Bulk data processing
   - `/api/attendance/calculate` - Attendance calculation

## Data Flow

### 1. Data Fetching
```
TimeWatch Device → TimeWatch API → Our Service → Directus
```

### 2. Data Processing
```
Punch Data → Deduplication → Batch Processing → Storage → Attendance Calculation
```

### 3. Attendance Calculation
```
Punch Data → Group by User → Sort by Time → First IN, Last OUT → Calculate Hours
```

## Collections

### Checkin_CheckOut_Log
Stores raw punch data from TimeWatch devices:

```json
{
  "log_id": "unique_identifier",
  "device_userid": "mapped_user_id",
  "created_at": "2025-01-15T09:30:00Z",
  "capture_method": "face|fingerprint|card|manual",
  "latitude": 19.0760,
  "longitude": 72.8777,
  "log_type": 0, // 0=IN, 1=OUT
  "is_valid": true,
  "school_id": 1,
  "person_id": 123,
  "person_type": 0, // 0=student, 1=staff
  "device_id": 1,
  "raw_data": { /* original TimeWatch data */ }
}
```

### device_user_mapping
Maps TimeWatch user IDs to Directus user IDs:

```json
{
  "timewatch_user_id": "12345",
  "device_userid": "user_12345",
  "person_id": 123,
  "person_type": "student|staff",
  "school_id": 1,
  "device_id": "TIP.0025004",
  "is_active": true
}
```

### Attendance
Calculated attendance records:

```json
{
  "attendance_id": 1,
  "person_id": 123,
  "person_type": "student",
  "total_hours": 7.5,
  "is_special_case": false,
  "attendance_date": "2025-01-15",
  "check_in": "2025-01-15T09:00:00Z",
  "check_out": "2025-01-15T16:30:00Z",
  "school_id": 1,
  "attendance_status": "present"
}
```

## Configuration

### Environment Variables

```bash
# TimeWatch API Configuration
TIMEWATCH_API_URL=http://183.82.117.36:7882/TimeWatchAPI
TIMEWATCH_API_KEY=T!meW@tch#123@

# Directus Configuration
DIRECTUS_URL=http://183.82.117.36:8055
DIRECTUS_TOKEN=your_directus_token_here

# Sync Configuration
SYNC_INTERVAL_MS=60000
BULK_SYNC_BATCH_SIZE=1000
BULK_SYNC_MAX_CONCURRENT=5
BULK_SYNC_RETRY_ATTEMPTS=3
```

### Sync Configuration

- **Sync Interval**: 60 seconds (configurable)
- **Batch Size**: 1000 records per batch
- **Max Concurrent Batches**: 5
- **Retry Attempts**: 3
- **Timeout**: 30 seconds per batch

## API Usage

### Manual Sync

```bash
POST /api/timewatch/sync
{
  "lastSyncTime": "2025-01-15T00:00:00Z",
  "forceSync": true
}
```

### Bulk Sync

```bash
POST /api/timewatch/bulk-sync
{
  "fromDate": "2025-01-15T00:00:00Z",
  "toDate": "2025-01-15T23:59:59Z",
  "deviceId": "TIP.0025004",
  "userId": "12345",
  "batchSize": 1000,
  "maxConcurrentBatches": 5
}
```

### Scheduler Management

```bash
# Start scheduler
POST /api/timewatch/scheduler
{
  "action": "start"
}

# Stop scheduler
POST /api/timewatch/scheduler
{
  "action": "stop"
}

# Manual sync
POST /api/timewatch/scheduler
{
  "action": "manual"
}

# Reset error count
POST /api/timewatch/scheduler
{
  "action": "reset-errors"
}
```

### Calculate Attendance

```bash
POST /api/attendance/calculate
{
  "date": "2025-01-15"
}
```

## Performance Optimization

### Bulk Processing
- **Batch Size**: 1000 records per batch
- **Concurrency**: 5 concurrent batches
- **Deduplication**: Removes duplicate records based on UserID + PunchTime
- **Error Handling**: Retry failed batches up to 3 times

### Memory Management
- Processes data in chunks to avoid memory issues
- Implements semaphore for concurrency control
- Cleans up resources after each batch

### Database Optimization
- Indexes on frequently queried fields
- Batch inserts for better performance
- Connection pooling for concurrent operations

## Error Handling

### Sync Errors
- **Max Errors**: 5 consecutive errors will stop the scheduler
- **Retry Logic**: 3 attempts with exponential backoff
- **Error Logging**: All errors are logged with context

### Data Validation
- **Required Fields**: Validates all required fields before processing
- **Data Types**: Ensures correct data types for all fields
- **Duplicate Detection**: Prevents duplicate records

## Monitoring

### Sync Status
- **Active/Inactive**: Current scheduler status
- **Last Sync**: Timestamp of last successful sync
- **Error Count**: Number of consecutive errors
- **Processing Rate**: Records processed per second

### Performance Metrics
- **Average Processing Time**: Time per batch
- **Records Per Second**: Processing throughput
- **Error Rate**: Percentage of failed records

## Troubleshooting

### Common Issues

1. **Sync Not Running**
   - Check if scheduler is started
   - Verify environment variables
   - Check error logs

2. **High Error Rate**
   - Check TimeWatch API connectivity
   - Verify Directus connection
   - Check data format compatibility

3. **Slow Performance**
   - Increase batch size
   - Increase concurrent batches
   - Check database performance

### Debug Commands

```bash
# Check sync status
GET /api/timewatch/scheduler

# Check performance metrics
GET /api/timewatch/bulk-sync

# Manual sync with debug info
POST /api/timewatch/sync
{
  "forceSync": true
}
```

## Security Considerations

### API Security
- **API Key**: TimeWatch API key is required
- **Token Authentication**: Directus token for data access
- **HTTPS**: All API calls should use HTTPS in production

### Data Privacy
- **Biometric Data**: Face templates are encrypted
- **Personal Data**: Aadhaar numbers are hashed
- **Audit Logs**: All operations are logged

## Deployment

### Production Setup
1. Set environment variables
2. Deploy collections to Directus
3. Start the sync scheduler
4. Monitor performance metrics

### Development Setup
1. Install dependencies
2. Configure environment variables
3. Run development server
4. Test with sample data

## Maintenance

### Regular Tasks
- Monitor sync status
- Check error logs
- Update performance metrics
- Clean up old data

### Backup Strategy
- Regular database backups
- Sync state backup
- Configuration backup

## Support

For technical support or questions about the TimeWatch integration, please contact the development team or refer to the API documentation.
