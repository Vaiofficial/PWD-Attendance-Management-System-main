# Error Handling Improvements for Directus 503 Errors

## Overview
This document describes the improvements made to handle Directus API 503 "Service Unavailable" errors and other temporary failures.

## Changes Made

### 1. Enhanced Directus Client (`lib/directus/client.ts`)
- **Retry Logic**: Added exponential backoff with jitter for retryable errors (503, 502, 504, 429)
- **Network Error Handling**: Automatic retry for network connectivity issues
- **Better Error Messages**: Specific error messages for different failure types
- **Retry Limit**: Maximum of 3 retry attempts to prevent infinite loops

### 2. Improved useStudentStats Hook (`hooks/useStudentStats.ts`)
- **Enhanced Error Types**: Structured error information with retry capabilities
- **Auto-Retry**: Automatic retry with exponential backoff for retryable errors
- **User-Friendly Messages**: Clear, actionable error messages for users
- **Retry State Management**: Track retry attempts and last successful fetch time
- **Manual Retry**: User-initiated retry functionality

### 3. API Route Fallback (`app/api/students/stats/route.ts`)
- **Fallback Data**: Return cached/fallback data when service is unavailable
- **Service Detection**: Detect 503 errors and provide appropriate responses
- **Warning Messages**: Inform users when fallback data is being shown

### 4. UI Improvements (`app/students/page.tsx`)
- **Error Alerts**: Visual error indicators with different styles for different error types
- **Retry Buttons**: Manual retry functionality with loading states
- **Loading States**: Skeleton loaders during data fetching
- **Last Update Time**: Show when data was last successfully fetched

## Error Types Handled

### Service Unavailable (503)
- **Message**: "The data service is temporarily unavailable. Please try again in a few moments."
- **Retryable**: Yes
- **Auto-retry**: Yes (up to 3 attempts)
- **UI Style**: Orange warning alert

### Authentication Expired (401)
- **Message**: "Your session has expired. Please refresh the page to log in again."
- **Retryable**: No
- **Auto-retry**: No
- **UI Style**: Red error alert

### Network Errors
- **Message**: "Network connection issue. Please check your internet connection and try again."
- **Retryable**: Yes
- **Auto-retry**: Yes (up to 3 attempts)
- **UI Style**: Red error alert

### Other Errors
- **Message**: "Unable to load student statistics. Please try again later."
- **Retryable**: Yes
- **Auto-retry**: Yes (up to 3 attempts)
- **UI Style**: Red error alert

## Retry Strategy

### Exponential Backoff
- **Attempt 1**: Immediate retry
- **Attempt 2**: 2-3 seconds delay
- **Attempt 3**: 4-5 seconds delay
- **Jitter**: Random component to prevent thundering herd

### Retry Conditions
- HTTP status codes: 502, 503, 504, 429
- Network errors (TypeError, fetch failures)
- Maximum 3 retry attempts
- User can manually retry after max attempts

## User Experience

### Loading States
- Skeleton loaders during initial load and retries
- Spinning refresh icons during retry attempts
- Clear indication of retry progress

### Error Recovery
- Automatic retry for temporary issues
- Manual retry button for user control
- Fallback data when service is completely unavailable
- Clear error messages with actionable guidance

### Visual Feedback
- Different alert colors for different error types
- Last update timestamp for data freshness
- Retry button with loading state
- Progress indicators during retry attempts

## Testing the Improvements

### Simulating 503 Errors
1. The Directus client will automatically retry 503 errors
2. Users will see orange warning alerts for service unavailable errors
3. Automatic retry will happen with exponential backoff
4. Manual retry button available after max attempts

### Expected Behavior
- **First 503**: Immediate retry attempt
- **Second 503**: 2-3 second delay, then retry
- **Third 503**: 4-5 second delay, then retry
- **Fourth 503**: Show error with manual retry button
- **Manual Retry**: Reset retry count and start over

## Configuration

### Retry Settings
- **Max Retries**: 3 attempts
- **Base Delay**: 1 second (doubled each attempt)
- **Jitter**: 0-1 second random component
- **Retryable Status Codes**: [502, 503, 504, 429]

### Fallback Data
- **Total Students**: 0
- **Active Students**: 0
- **PWD Students**: 0
- **Average Attendance**: 0

## Monitoring

### Console Logs
- Retry attempts with timing information
- Error details for debugging
- Service availability status
- Fallback data usage

### User Feedback
- Clear error messages
- Retry progress indicators
- Last successful fetch time
- Service status information
