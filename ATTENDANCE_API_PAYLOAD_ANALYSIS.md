# Attendance API Payload Analysis

## Summary
✅ **NO `cloud_id` field found in Attendance API payloads**
❌ Current attendance records use `device_id` (numeric) from Directus, NOT `cloud_id`

---

## 1. `/api/attendance/sync` (POST)

### Payload Structure
```typescript
// Any attendance record object - directly posted to Directus
POST /api/attendance/sync
Body: <any Attendance record>
```

**Status:** Generic endpoint, accepts any payload structure

---

## 2. `/api/attendance/calculate` (POST)

### Request Payload
```json
{
  "date": "2025-01-15"  // Optional, defaults to today
}
```

### Response Payload
```json
{
  "success": true,
  "message": "Calculated attendance for 2025-01-15",
  "attendanceRecords": 150,
  "storedRecords": 150,
  "date": "2025-01-15"
}
```

**Status:** ❌ NO `cloud_id` - Only requires `date` parameter

---

## 3. `/api/attendance/calculate-daily` (POST)

### Request Payload
```json
{
  "date": "2025-01-15",      // Required: YYYY-MM-DD format
  "schoolId": 123            // Optional: specific school
}
```

### Response Payload
```json
{
  "success": true,
  "date": "2025-01-15",
  "schoolId": 123,
  "recordCount": 150,
  "summary": {
    "date": "2025-01-15",
    "totalStudents": 200,
    "presentStudents": 180,
    "totalStaff": 25,
    "presentStaff": 23,
    "attendanceRate": 90.0,
    "lateArrivals": 5,
    "earlyDepartures": 2
  },
  "records": [...]
}
```

**Status:** ❌ NO `cloud_id` - Uses `schoolId` (numeric) only

---

## 4. Attendance Record Structure (TimeWatch Service)

### From `lib/api/timewatch.ts` - `AttendanceRecord` Interface

```typescript
export interface AttendanceRecord {
  attendance_id?: number
  person_id: number                      // ✅ Present
  person_type: 'student' | 'staff'       // ✅ Present
  total_hours?: number | null             // ✅ Present
  is_special_case: boolean               // ✅ Present
  special_case_id?: number | null        // ✅ Present
  created_at: string                      // ✅ Present
  updated_at?: string | null             // ✅ Present
  attendance_date: string                 // ✅ Present
  check_in?: string | null                // ✅ Present
  check_out?: string | null              // ✅ Present
  school_id?: number | null              // ✅ Present (numeric, not cloud_id)
  attendance_status?: string | null      // ✅ Present
  // ❌ NO cloud_id field
  // ❌ NO device_id field (at attendance level)
}
```

### Actual Payload Created (from `calculateAttendance` method)

```json
{
  "person_id": 12345,
  "person_type": "student",
  "total_hours": 7.5,
  "is_special_case": false,
  "special_case_id": null,
  "created_at": "2025-01-15T10:30:00Z",
  "updated_at": null,
  "attendance_date": "2025-01-15",
  "check_in": "2025-01-15T09:00:00Z",
  "check_out": "2025-01-15T16:30:00Z",
  "school_id": 123,
  "attendance_status": "present"
}
```

**Status:** ❌ NO `cloud_id` field in Attendance records

---

## 5. Checkin_CheckOut_Log Structure (Punch Data)

### From `lib/api/timewatch.ts` - Punch Data Storage

```typescript
const logEntry: CheckinCheckoutLog = {
  device_userid: effectiveUserId,        // ✅ Present
  created_at: timestamp,                  // ✅ Present
  capture_method: verifyMode,             // ✅ Present
  latitude: lat,                          // ✅ Present
  longitude: lng,                         // ✅ Present
  log_type: 0,                           // ✅ Present (0=IN, 1=OUT)
  is_valid: true,                         // ✅ Present
  device_id: directusDeviceId,            // ✅ Present (numeric device_id from Directus)
  school_id: schoolId,                    // ✅ Present (numeric school_id)
  person_id: personId,                    // ✅ Present
  person_type: personType,                // ✅ Present
  raw_data: punch                        // ✅ Present (original TimeWatch data)
  // ❌ NO cloud_id field in stored log
}
```

**Status:** ❌ Uses `device_id` (numeric Directus ID), NOT `cloud_id`

---

## 6. Device ID Resolution Flow

### Current Flow:
```
TimeWatch Punch Data
  ↓ DeviceID (cloud_id from TimeWatch, e.g., "TIPL05222616")
  ↓
getDeviceDetailsByCloudId(cloudId)
  ↓ Query: /items/Devices?filter[cloud_id][_eq]=${cloudId}
  ↓ Returns: { device_id: number, School: { school_id: number } }
  ↓
Store in Checkin_CheckOut_Log with:
  - device_id: numeric Directus device_id (NOT cloud_id)
  - school_id: numeric Directus school_id
```

### Attendance Calculation:
```
Checkin_CheckOut_Log
  ↓ Group by device_userid
  ↓ Calculate check-in/check-out
  ↓
Store in Attendance with:
  - person_id, school_id (numeric)
  - NO device_id field
  - NO cloud_id field
```

---

## 7. Comparison: Where `cloud_id` IS Used vs Attendance

### ✅ `cloud_id` IS Used In:
1. **TimeWatch API Calls** (`app/api/timewatch/add-user/route.ts`)
   ```typescript
   {
     UserID: "...",
     Name: "...",
     DeviceID: cloud_id,  // ✅ cloud_id used here
     ...
   }
   ```

2. **Device Lookup** (`lib/api/timewatch.ts`)
   ```typescript
   // Finds device by cloud_id to get device_id and school_id
   getDeviceDetailsByCloudId(cloudId: string)
   ```

3. **Student Onboarding** (`app/onboarding/students/page.tsx`)
   ```typescript
   // Uses cloud_id to identify which device to add user to
   timewatchPayload = {
     cloud_id: selectedDevice.cloud_id
   }
   ```

### ❌ `cloud_id` NOT Used In:
1. **Attendance Records** - Uses `school_id` (numeric) only
2. **Attendance Payloads** - No device identification at all
3. **Checkin_CheckOut_Log** - Stores `device_id` (numeric), not `cloud_id`

---

## 8. Recommendation: Add `cloud_id` to Attendance Records

### Current Issue:
- Attendance records have NO device identification
- Cannot trace which device recorded the attendance
- Only has `school_id`, which doesn't identify the specific device

### Proposed Solution:

#### Add to `AttendanceRecord` interface:
```typescript
export interface AttendanceRecord {
  // ... existing fields ...
  school_id?: number | null
  device_id?: number | null           // ✅ Add: Directus device_id
  cloud_id?: string | null           // ✅ Add: TimeWatch cloud_id
  // ... rest of fields ...
}
```

#### Update `calculateAttendance` to include device info:
```typescript
// In lib/api/timewatch.ts - calculateAttendance method
attendanceRecords.push({
  person_id: Number.isFinite(Number(userId)) ? Number(userId) : 0,
  person_type: 'student',
  total_hours: totalHours,
  is_special_case: false,
  special_case_id: null,
  created_at: new Date().toISOString(),
  updated_at: null,
  attendance_date: date,
  check_in: checkIn,
  check_out: checkOut,
  school_id: firstIn.school_id,
  device_id: firstIn.device_id,        // ✅ Add: from punch log
  cloud_id: getCloudIdFromDeviceId(firstIn.device_id), // ✅ Add: lookup cloud_id
  attendance_status: checkOut ? 'present' : 'present_partial',
})
```

#### Update Attendance Calculator:
```typescript
// In lib/attendance-calculator.ts
export interface AttendanceRecord {
  // ... existing fields ...
  device_id?: number | null           // ✅ Add
  cloud_id?: string | null           // ✅ Add
}
```

---

## 9. Summary Table

| API Endpoint | Has `cloud_id`? | Device ID Type | Notes |
|--------------|----------------|----------------|-------|
| `/api/attendance/sync` | ❌ No | Any | Generic endpoint |
| `/api/attendance/calculate` | ❌ No | None | No device tracking |
| `/api/attendance/calculate-daily` | ❌ No | None | No device tracking |
| `AttendanceRecord` (stored) | ❌ No | None | No device tracking |
| `Checkin_CheckOut_Log` | ❌ No | `device_id` (numeric) | Uses Directus device_id |
| `/api/timewatch/add-user` | ✅ Yes | `cloud_id` | Uses as DeviceID |
| `TimeWatchService.fetchPunchData` | ✅ Yes | `cloud_id` | In request to TimeWatch API |

---

## 10. Conclusion

**Current State:**
- ❌ Attendance API payloads do NOT have `cloud_id`
- ❌ Attendance records do NOT track which device recorded attendance
- ✅ Only `Checkin_CheckOut_Log` tracks device via numeric `device_id`
- ✅ TimeWatch API uses `cloud_id` for device communication

**Recommendation:**
- ✅ Add `cloud_id` field to Attendance records for device traceability
- ✅ Add `device_id` field to Attendance records for Directus relationship
- ✅ Update attendance calculation to include device information from punch logs

