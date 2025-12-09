# Dynamic Authentication Implementation
## Eliminating Static Tokens

This document describes the implementation of dynamic authentication to replace static tokens throughout the application.

---

## ✅ What Has Been Implemented

### 1. Service Token Manager (`lib/auth/service-token-manager.ts`)

A new service that:
- ✅ Authenticates with Directus using `DIRECTUS_EMAIL` and `DIRECTUS_PASSWORD`
- ✅ Automatically caches tokens with expiration handling
- ✅ Refreshes tokens when they expire (14-minute cache with 1-minute buffer)
- ✅ Handles password changes by re-authenticating
- ✅ Falls back to static token for backward compatibility (if service auth not available)

**Key Features:**
- Singleton pattern for efficient token caching
- Thread-safe authentication (prevents multiple simultaneous auth requests)
- Automatic token refresh logic
- Clear cache method for password changes

### 2. Updated Core Files

#### ✅ `lib/directus/client.ts`
- Now uses dynamic service authentication instead of static tokens
- Priority: User session token → Service auth → Static token (fallback)
- No breaking changes for existing code

#### ✅ `lib/api/timewatch.ts`
- Updated to use dynamic authentication
- Automatically refreshes tokens when needed

#### ✅ `lib/scheduler/timewatch-sync.ts`
- Updated `loadSyncState()` and `saveSyncState()` to use dynamic auth
- No longer depends on static tokens

#### ✅ `lib/api/bulk-sync.ts`
- Updated performance metrics to use dynamic authentication

#### ✅ API Routes Updated:
- `app/api/devices/route.ts` - Dynamic auth
- `app/api/devices/[id]/route.ts` - Dynamic auth
- `app/api/timewatch/sync/route.ts` - Dynamic auth
- `app/api/support-tickets/route.ts` - Dynamic auth

---

## 🔧 How It Works

### Authentication Priority

1. **User Session Token** (from cookies)
   - Used for authenticated user requests
   - Automatically handled by middleware

2. **Service Account Authentication** (dynamic)
   - Authenticates using `DIRECTUS_EMAIL` / `DIRECTUS_PASSWORD`
   - Caches token for 14 minutes
   - Automatically refreshes when expired
   - Handles password changes gracefully

3. **Static Token** (fallback only)
   - Only used if service auth is not configured
   - Backward compatibility

### Token Lifecycle

```
1. Request arrives → Check cache
2. If cache valid → Use cached token
3. If cache expired → Re-authenticate with Directus
4. On auth failure → Clear cache and retry
5. On password change → Clear cache manually (via API)
```

---

## 📝 Environment Variables Required

### Required (for dynamic authentication):
```env
DIRECTUS_URL=http://161.97.101.130:8055
DIRECTUS_EMAIL=rnd@brihaspathi.com
DIRECTUS_PASSWORD=password
```

### Optional (fallback only):
```env
DIRECTUS_STATIC_TOKEN=3RyG5XOdYvfRMK6r3ob3arq8onVBuWvW
```

**Note:** If `DIRECTUS_EMAIL` and `DIRECTUS_PASSWORD` are set, static token is NOT needed.

---

## 🔄 Handling Password Changes During Tests

The system automatically handles password changes:

1. **Automatic Re-authentication:**
   - When token expires (14 minutes), system re-authenticates
   - If password changed, new authentication will use new password
   - Cache is automatically cleared on auth failure

2. **Manual Cache Clear (API endpoint):**
   ```typescript
   import { clearServiceTokenCache } from '@/lib/auth/service-token-manager'
   
   // Clear cache when password changes
   clearServiceTokenCache()
   ```

3. **Create API endpoint for password change:**
   ```typescript
   // app/api/admin/clear-auth-cache/route.ts
   import { clearServiceTokenCache } from '@/lib/auth/service-token-manager'
   import { NextResponse } from 'next/server'
   
   export async function POST() {
     clearServiceTokenCache()
     return NextResponse.json({ success: true, message: 'Auth cache cleared' })
   }
   ```

---

## ✅ Benefits

1. **Security:**
   - No static tokens exposed in code
   - Tokens automatically expire and refresh
   - Password changes handled gracefully

2. **Flexibility:**
   - Works with changing passwords
   - No need to update static tokens manually
   - Automatic token refresh

3. **Reliability:**
   - Handles token expiration automatically
   - Retries authentication on failure
   - Thread-safe concurrent requests

4. **Backward Compatibility:**
   - Falls back to static token if service auth not available
   - Existing code continues to work
   - Gradual migration possible

---

## 🚀 Testing

### Test Authentication Flow:

1. **Start application:**
   ```bash
   npm run dev
   ```

2. **Check authentication:**
   - All API calls should use dynamic authentication
   - Check logs for: `🔐 Authenticating service account: rnd@brihaspathi.com`
   - Should see: `✅ Service authentication successful`

3. **Test password change:**
   - Change password in Directus
   - Wait 14 minutes (or clear cache)
   - System should re-authenticate with new password

4. **Test token refresh:**
   - Wait for token to expire (14 minutes)
   - Next request should automatically re-authenticate
   - Should see: `🔄 Attempting to refresh service token...`

---

## 📋 Remaining Work

### Still Using Static Tokens (to be updated):
- `app/api/announcements/route.ts` - Multiple occurrences
- `app/api/certifications/route.ts` - One occurrence
- Scripts in `/scripts/` folder - Can keep static tokens for scripts

### Client-Side Exposure (CRITICAL - to be fixed):
- `app/profile/page.tsx` - Uses `NEXT_PUBLIC_DIRECTUS_URL`
- `app/feedback/page.tsx` - Uses `NEXT_PUBLIC_DIRECTUS_URL` and localStorage tokens
- Remove `NEXT_PUBLIC_` prefix from sensitive tokens in `.env.local`

---

## 🔒 Security Improvements

### ✅ Completed:
- Dynamic authentication implemented
- Automatic token refresh
- Password change handling
- Thread-safe authentication

### ⚠️ Still Needed:
- Remove `NEXT_PUBLIC_DIRECTUS_TOKEN` from `.env.local`
- Update client-side code to use API routes instead of direct Directus access
- Remove hardcoded credentials from scripts
- Implement rate limiting
- Fix CORS configuration

---

## 📚 Usage Examples

### Using in New Code:

```typescript
import { getServiceAuthHeader } from '@/lib/auth/service-token-manager'

// Get auth header
const authHeader = await getServiceAuthHeader()

// Use in fetch request
const response = await fetch(`${DIRECTUS_URL}/items/collection`, {
  headers: {
    'Content-Type': 'application/json',
    ...authHeader,
  },
})
```

### Using in Existing Code:

```typescript
import { requestJson } from '@/lib/directus/client'

// Automatically uses dynamic authentication
const data = await requestJson('/items/collection')
```

---

## 🐛 Troubleshooting

### Authentication Fails:
1. Check `DIRECTUS_EMAIL` and `DIRECTUS_PASSWORD` are set correctly
2. Verify Directus URL is correct
3. Check Directus service is running
4. Clear cache: `clearServiceTokenCache()`

### Token Not Refreshing:
- Tokens are cached for 14 minutes
- Wait for expiration or clear cache manually
- Check logs for refresh attempts

### Password Changed During Test:
- System will automatically re-authenticate on next request
- If needed, clear cache manually
- No static token update required!

---

**Implementation Date:** $(date)  
**Status:** ✅ Core functionality implemented, some API routes still need updating

