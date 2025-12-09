# TimeWatch API Key Integration - Device & School Analysis

## Overview
This document analyzes where `device_id` is used in schools context and recommends columns to integrate `TIMEWATCH_API_KEY` per device or per school.

## Current Usage of `device_id` in Schools

### 1. **Device-School Relationship**
- Devices are linked to Schools via the `School` relation field in Directus
- Each device has a `device_id` (primary key) and `cloud_id` (used as DeviceID in TimeWatch API)
- Schools have a `devices` array containing associated devices

**Files:**
- `app/schools/[id]/page.tsx` (lines 817, 837-838)
- `types/device.ts` (lines 56-104)
- `app/api/devices/with-school/route.ts`

### 2. **Device Identification in TimeWatch**
- TimeWatch uses `cloud_id` from the Devices collection as `DeviceID`
- Current API calls use global `TIMEWATCH_API_KEY` from environment variables
- Files using `cloud_id`:
  - `app/api/timewatch/add-user/route.ts` (uses `cloud_id` as DeviceID)
  - `lib/api/timewatch.ts` (fetches device details by `cloud_id`)
  - `app/onboarding/students/page.tsx` (selects device by `cloud_id`)

### 3. **School Display of Devices**
- Schools page shows device status (Online/Offline) badge
- School detail page shows "Devices Connected" as a KPI card
- Device count is displayed but detailed device table is not visible in school view

## Current Device Schema Fields

### Existing Device Fields (from `types/device.ts`):
```typescript
interface DirectusDevice {
  device_id: number          // Primary key
  cloud_id: string           // Used as TimeWatch DeviceID
  device_name: string
  serial_number: string
  School: number | {         // Relation to Schools
    school_id: number
    school_name: string
    district: {
      district_name: string
    }
  }
  // ... other fields
}
```

## Recommended Columns for TIMEWATCH_API_KEY Integration

### Option 1: Per-Device API Key (RECOMMENDED)
Store `TIMEWATCH_API_KEY` at the device level for maximum flexibility.

**New Field to Add to Devices Collection:**
```typescript
interface DirectusDevice {
  // ... existing fields
  timewatch_api_key?: string        // Device-specific API key
  timewatch_api_url?: string        // Optional: Device-specific API URL
  timewatch_enabled?: boolean       // Enable/disable TimeWatch for this device
}
```

**Where to Display:**
1. **Device Detail Page** (`app/devices/[id]/page.tsx`)
   - Add a new "TimeWatch Integration" section
   - Show: API Key (masked), API URL, Enabled Status
   
2. **Device Edit Page** (`app/devices/[id]/edit/page.tsx`)
   - Add form fields:
     - `timewatch_api_key` (password input with show/hide toggle)
     - `timewatch_api_url` (optional, falls back to global config)
     - `timewatch_enabled` (checkbox)

3. **Device List/Table** (`app/devices/page.tsx`)
   - Add column: "TimeWatch Status" (badge showing enabled/disabled)
   - Optionally show API key configured indicator (icon, not the key itself)

4. **School Detail Page - Devices Section** (`app/schools/[id]/page.tsx`)
   - When showing school's devices, display TimeWatch status
   - Add a "Devices" tab or expandable section showing:
     - Device Name
     - Cloud ID
     - TimeWatch Status (enabled/disabled)
     - Last Sync

### Option 2: Per-School API Key (Alternative)
Store `TIMEWATCH_API_KEY` at the school level, inherited by all devices in that school.

**New Field to Add to Schools Collection:**
```typescript
interface DirectusSchool {
  // ... existing fields
  timewatch_api_key?: string        // School-specific API key (inherited by devices)
  timewatch_api_url?: string        // Optional: School-specific API URL
  timewatch_enabled?: boolean       // Enable/disable TimeWatch for this school
}
```

**Where to Display:**
1. **School Detail Page** (`app/schools/[id]/page.tsx`)
   - Add "TimeWatch Configuration" card in Overview tab
   - Show: API Key status, API URL, Enabled/Disabled
   
2. **School Edit Page** (`app/schools/[id]/edit/page.tsx`)
   - Add TimeWatch configuration section
   - Fields: API Key, API URL, Enabled checkbox

3. **Schools List** (`app/schools/page.tsx`)
   - Add column: "TimeWatch" badge (configured/not configured)

## Recommended Implementation: Hybrid Approach

**Best Practice:** Support both device-level and school-level API keys with fallback hierarchy:

```
1. Device-specific API key (highest priority)
2. School-specific API key (if device doesn't have one)
3. Global TIMEWATCH_API_KEY env variable (fallback)
```

### Code Changes Required

#### 1. Update Device Schema
Add to Directus `Devices` collection:
- `timewatch_api_key` (string, encrypted/hidden)
- `timewatch_api_url` (string, optional)
- `timewatch_enabled` (boolean, default: true)

#### 2. Update School Schema
Add to Directus `Schools` collection:
- `timewatch_api_key` (string, encrypted/hidden)  
- `timewatch_api_url` (string, optional)
- `timewatch_enabled` (boolean, default: true)

#### 3. Update TimeWatch Service (`lib/api/timewatch.ts`)
Modify `constructor()` and add method to get API key:
```typescript
async getApiKeyForDevice(cloudId: string): Promise<string> {
  // 1. Get device
  // 2. Check device.timewatch_api_key
  // 3. If not, check device.School.timewatch_api_key
  // 4. If not, use process.env.TIMEWATCH_API_KEY
}
```

#### 4. Update API Endpoints
- `app/api/timewatch/add-user/route.ts` - Use device-specific API key
- `app/api/timewatch/punch-data/route.ts` - Use device-specific API key
- `lib/api/timewatch.ts` - Use device/school-specific API key

## Display Columns Summary

### For Devices Table/List:
| Column | Current | Recommended |
|--------|---------|-------------|
| Device ID | ✅ | ✅ |
| Device Name | ✅ | ✅ |
| Cloud ID | ✅ | ✅ |
| School Name | ✅ | ✅ |
| Status | ✅ | ✅ |
| **TimeWatch Status** | ❌ | ✅ NEW |
| **API Key Configured** | ❌ | ✅ NEW |
| Last Sync | ✅ | ✅ |

### For School Detail - Devices Section:
| Column | Current | Recommended |
|--------|---------|-------------|
| Device Name | ✅ | ✅ |
| Cloud ID | ✅ | ✅ |
| Status | ✅ | ✅ |
| Connection Status | ✅ | ✅ |
| **TimeWatch Enabled** | ❌ | ✅ NEW |
| **TimeWatch Last Sync** | ❌ | ✅ NEW |
| **API Key Status** | ❌ | ✅ NEW |

### For School Overview:
| Card/Section | Current | Recommended |
|--------------|---------|-------------|
| Devices Connected | ✅ | ✅ |
| **TimeWatch Integration** | ❌ | ✅ NEW (showing count of enabled devices) |

## Security Considerations

1. **API Key Storage:**
   - Store API keys in Directus as "hidden" or "encrypted" fields
   - Never display full API key in UI, only show status indicators
   - Use password input type with show/hide toggle when editing

2. **API Key Display:**
   - Show: "Configured" / "Not Configured" badges
   - Show: Last 4 characters (masked: `****1234`)
   - Show: Enabled/Disabled status

3. **Permissions:**
   - Only admins should be able to edit API keys
   - Regular users should see status only

## Next Steps

1. ✅ Analyze current usage (this document)
2. Add fields to Directus schema (Devices & Schools collections)
3. Update TypeScript types
4. Update TimeWatch service to use device/school-specific keys
5. Add UI components for displaying/editing API keys
6. Update API endpoints to use new key resolution logic
7. Test with multiple devices/schools having different API keys

