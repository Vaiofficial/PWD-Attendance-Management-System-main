# Security Fixes Checklist
## Immediate Action Items

---

## 🔴 CRITICAL FIXES (Do BEFORE deployment)

### 1. Remove Hardcoded Credentials

#### Fix 1.1: `scripts/get-directus-token.js`
**Current:**
```javascript
const DIRECTUS_URL = 'http://183.82.117.36:8055';
const EMAIL = 'rnd@brihaspathi.com';
const PASSWORD = 'password';
```

**Fixed:**
```javascript
const DIRECTUS_URL = process.env.DIRECTUS_URL;
const EMAIL = process.env.DIRECTUS_EMAIL;
const PASSWORD = process.env.DIRECTUS_PASSWORD;

if (!DIRECTUS_URL || !EMAIL || !PASSWORD) {
  console.error('❌ Missing required environment variables');
  process.exit(1);
}
```

#### Fix 1.2: `lib/config/timewatch.ts` (line 7)
**Current:**
```typescript
apiKey: process.env.TIMEWATCH_API_KEY || 'T!meW@tch#123@',
```

**Fixed:**
```typescript
apiKey: process.env.TIMEWATCH_API_KEY || (() => {
  throw new Error('TIMEWATCH_API_KEY environment variable is required');
})(),
```

#### Fix 1.3: `app/api/timewatch/add-user/route.ts` (lines 46-47)
**Current:**
```typescript
const url = 'http://183.82.117.36:7882/TimeWatchAPI/AddUser'
const apiKey = 'T!meW@tch#123@'
```

**Fixed:**
```typescript
const TIMEWATCH_API_URL = process.env.TIMEWATCH_API_URL;
const TIMEWATCH_API_KEY = process.env.TIMEWATCH_API_KEY;

if (!TIMEWATCH_API_URL || !TIMEWATCH_API_KEY) {
  return NextResponse.json(
    { success: false, message: 'TimeWatch API not configured' },
    { status: 500 }
  );
}

const url = `${TIMEWATCH_API_URL}/AddUser`;
const apiKey = TIMEWATCH_API_KEY;
```

---

### 2. Remove Client-Side Secret Exposure

#### Fix 2.1: Remove `NEXT_PUBLIC_` from sensitive tokens in `.env.local`
**Current:**
```
NEXT_PUBLIC_DIRECTUS_URL=http://161.97.101.130:8055
NEXT_PUBLIC_DIRECTUS_TOKEN=cUimaj67Q8tONl6LYU917QbO8-cyZOha
```

**Fixed:**
```
# REMOVE THESE - They expose secrets to browser
# NEXT_PUBLIC_DIRECTUS_URL=http://161.97.101.130:8055
# NEXT_PUBLIC_DIRECTUS_TOKEN=cUimaj67Q8tONl6LYU917QbO8-cyZOha

# Use these instead (server-side only)
DIRECTUS_URL=http://161.97.101.130:8055
DIRECTUS_STATIC_TOKEN=3RyG5XOdYvfRMK6r3ob3arq8onVBuWvW
```

#### Fix 2.2: `lib/directus/client.ts` (line 4)
**Current:**
```typescript
const DIRECTUS_STATIC_TOKEN = process.env.DIRECTUS_STATIC_TOKEN || process.env.NEXT_PUBLIC_DIRECTUS_TOKEN
```

**Fixed:**
```typescript
const DIRECTUS_STATIC_TOKEN = process.env.DIRECTUS_STATIC_TOKEN;

if (!DIRECTUS_STATIC_TOKEN) {
  throw new Error('DIRECTUS_STATIC_TOKEN environment variable is required');
}
```

#### Fix 2.3: `app/profile/page.tsx` (line 55) - Remove client-side Directus access
**Current:**
```typescript
const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://161.97.101.130:8055"
```

**Fixed:**
```typescript
// Remove direct Directus access
// Use server-side API route instead: /api/profile
// If you need the URL for client-side, create a non-sensitive API endpoint
```

**Alternative:** Create `/api/config/route.ts`:
```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    // Only expose non-sensitive config
    directusUrl: process.env.NEXT_PUBLIC_DIRECTUS_URL, // Only if URL is public
    // Never expose tokens
  });
}
```

#### Fix 2.4: `app/feedback/page.tsx` (lines 77-84) - Use API route
**Current:**
```typescript
const response = await fetch(`${process.env.NEXT_PUBLIC_DIRECTUS_URL}/items/feedbacks`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(payload),
});
```

**Fixed:**
```typescript
// Use server-side API route
const response = await fetch('/api/feedback', {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    // No need for Authorization header - handled server-side via cookies
  },
  body: JSON.stringify(payload),
});
```

Then create `/app/api/feedback/route.ts`:
```typescript
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { requestJson } from '@/lib/directus/client';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('directus_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate input
    if (!body.subject || !body.message) {
      return NextResponse.json(
        { error: 'Subject and message are required' },
        { status: 400 }
      );
    }

    // Use server-side Directus client
    const result = await requestJson('/items/feedbacks', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Feedback submission error:', error);
    return NextResponse.json(
      { error: 'Failed to submit feedback' },
      { status: 500 }
    );
  }
}
```

---

### 3. Fix Insecure Cookie Configuration

#### Fix 3.1: `app/api/auth/login/route.ts` (line 5)
**Current:**
```typescript
const isSecure = process.env.ALLOW_SECURE_COOKIES === 'true'
```

**Fixed:**
```typescript
// Always use secure cookies in production, allow override for development
const isSecure = process.env.NODE_ENV === 'production' || 
                 process.env.FORCE_SECURE_COOKIES === 'true';
```

**Update `.env.local`:**
```
# Remove this:
# ALLOW_INSECURE_COOKIES=1

# Add this (for production):
NODE_ENV=production
FORCE_SECURE_COOKIES=true

# For development (only):
# FORCE_SECURE_COOKIES=false (or don't set it)
```

---

### 4. Implement Rate Limiting

#### Fix 4.1: Install rate limiting library
```bash
npm install @upstash/ratelimit @upstash/redis
# OR
npm install express-rate-limit
```

#### Fix 4.2: Create rate limiting utility
**Create `lib/rate-limit.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiter (use Redis for production)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
}

export function rateLimit(options: RateLimitOptions) {
  const { windowMs, maxRequests } = options;

  return (request: NextRequest): NextResponse | null => {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    const now = Date.now();
    const record = rateLimitMap.get(ip);

    if (!record || now > record.resetAt) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
      return null; // Allow request
    }

    if (record.count >= maxRequests) {
      return NextResponse.json(
        { 
          error: 'Too many requests', 
          retryAfter: Math.ceil((record.resetAt - now) / 1000) 
        },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((record.resetAt - now) / 1000).toString(),
            'X-RateLimit-Limit': maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': record.resetAt.toString(),
          }
        }
      );
    }

    record.count++;
    return null; // Allow request
  };
}
```

#### Fix 4.3: Apply rate limiting to login endpoint
**Update `app/api/auth/login/route.ts`:**
```typescript
import { rateLimit } from '@/lib/rate-limit';

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // 5 attempts per 15 minutes
});

export async function POST(request: Request) {
  const nextRequest = request as unknown as NextRequest;
  const rateLimitResponse = loginRateLimit(nextRequest);
  
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // ... rest of login code
}
```

#### Fix 4.4: Apply rate limiting to public endpoints
**Update `app/api/timewatch/add-user/route.ts`:**
```typescript
import { rateLimit } from '@/lib/rate-limit';

const addUserRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100, // 100 requests per minute
});

export async function POST(request: Request) {
  const nextRequest = request as unknown as NextRequest;
  const rateLimitResponse = addUserRateLimit(nextRequest);
  
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // ... rest of code
}
```

**Repeat for all public endpoints:**
- `/api/timewatch/punch-data`
- `/api/timewatch/sync`
- `/api/onboarding/students/aadhaar/send-otp`
- `/api/onboarding/students/aadhaar/verify-otp`
- `/api/support-tickets`

---

### 5. Fix CORS Configuration

#### Fix 5.1: `onboarding-students/server.js` (line 8)
**Current:**
```javascript
app.use(cors());
```

**Fixed:**
```javascript
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://yourdomain.com'],
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 hours
};

app.use(cors(corsOptions));
```

**Update `.env.local`:**
```
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

---

### 6. Fix Token Validation

#### Fix 6.1: Use proper JWT validation
**Install JWT library:**
```bash
npm install jsonwebtoken @types/jsonwebtoken
```

**Update `middleware.ts`:**
```typescript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

const isDemoTokenValid = (token?: string): boolean => {
  if (!token) return false;
  try {
    // Use proper JWT verification instead of base64 decode
    const decoded = jwt.verify(token, JWT_SECRET) as { email?: string; role?: string; exp?: number };
    
    // Check expiration
    if (decoded.exp && decoded.exp <= Math.floor(Date.now() / 1000)) {
      return false;
    }
    
    return !!(decoded.email && decoded.role);
  } catch {
    return false;
  }
};
```

**Update `app/api/auth/login/route.ts` to create proper JWT:**
```typescript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Replace base64 encoding with JWT
const sessionData = {
  email,
  role: user.role,
};

const token = jwt.sign(sessionData, JWT_SECRET, {
  expiresIn: '7d',
});

response.cookies.set('auth-token', token, {
  httpOnly: true,
  secure: isSecure,
  sameSite: 'strict',
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: '/',
});
```

**Update `.env.local`:**
```
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

---

### 7. Remove Demo Credentials or Secure Them

#### Fix 7.1: Remove or secure demo credentials
**Option 1: Remove (Recommended for production)**
```typescript
// Comment out or remove
// const DEMO_CREDENTIALS = { ... };
```

**Option 2: Move to environment variables**
```typescript
const DEMO_CREDENTIALS = {
  [process.env.DEMO_EMAIL_1 || '']: {
    password: process.env.DEMO_PASSWORD_1 || '',
    role: 'school',
    redirect: '/pwd-dashboard'
  },
  // ... only in development
};
```

**Only enable in development:**
```typescript
if (process.env.NODE_ENV === 'production') {
  // Skip demo credentials in production
}
```

---

## 🟠 HIGH PRIORITY FIXES

### 8. Add Input Validation

#### Fix 8.1: Install validation library
```bash
npm install zod
```

#### Fix 8.2: Create validation schemas
**Create `lib/validation/schemas.ts`:**
```typescript
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email().min(1).max(255),
  password: z.string().min(8).max(255),
});

export const feedbackSchema = z.object({
  subject: z.string().min(1).max(255),
  message: z.string().min(1).max(2000),
  name: z.string().optional(),
  email: z.string().email().optional(),
});

export const timewatchAddUserSchema = z.object({
  UserID: z.string().min(1).max(100),
  Name: z.string().min(1).max(255),
  DeviceID: z.string().min(1).max(100),
  AccessTimeFrom: z.string().optional(),
  AccessTimeTo: z.string().optional(),
  Card: z.string().optional(),
  FaceTemplate: z.string().optional(),
});
```

#### Fix 8.3: Apply validation to endpoints
**Example for login:**
```typescript
import { loginSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const rawBody = await request.json().catch(() => null);
    
    const validation = loginSchema.safeParse(rawBody);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }
    
    const { email, password } = validation.data;
    // ... rest of code
  }
}
```

---

### 9. Fix Information Disclosure

#### Fix 9.1: Generic error messages
**Replace all detailed error messages with generic ones:**
```typescript
// Before
return NextResponse.json(
  { error: `Directus API Error: ${directusRes.status}`, details: errorBody },
  { status: directusRes.status }
);

// After
console.error('Directus API Error:', directusRes.status, errorBody);
return NextResponse.json(
  { error: 'An error occurred. Please try again later.' },
  { status: 500 }
);
```

---

### 10. Fix CSP in next.config.mjs

#### Fix 10.1: Remove unsafe-inline and unsafe-eval
**Current:**
```javascript
"script-src 'self' 'unsafe-eval' 'unsafe-inline' https:; "
```

**Fixed:**
```javascript
"script-src 'self' https:; " + // Remove unsafe-inline and unsafe-eval
"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " + // unsafe-inline required for CSS
```

**Note:** If you must use `unsafe-inline`, use nonce-based CSP instead.

---

## 🔵 VERIFICATION STEPS

After implementing fixes:

1. **Verify no hardcoded credentials:**
   ```bash
   grep -r "password\|secret\|api_key\|token" --include="*.js" --include="*.ts" | grep -v "node_modules" | grep -v ".env"
   ```

2. **Verify no NEXT_PUBLIC_ tokens:**
   ```bash
   grep -r "NEXT_PUBLIC_.*TOKEN\|NEXT_PUBLIC_.*PASSWORD\|NEXT_PUBLIC_.*SECRET" --include="*.env*"
   ```

3. **Check .env.local is in .gitignore:**
   ```bash
   cat .gitignore | grep ".env"
   ```

4. **Verify rate limiting works:**
   - Test login endpoint with >5 requests
   - Should return 429 after 5 attempts

5. **Test secure cookies:**
   - Check cookies in browser dev tools
   - Verify `Secure` flag is set in production

6. **Verify CORS:**
   - Test from unauthorized origin
   - Should be blocked

---

## 📝 ENVIRONMENT VARIABLES CHECKLIST

Update your `.env.local`:

```env
# === REMOVE THESE (expose secrets to browser) ===
# NEXT_PUBLIC_DIRECTUS_URL=http://161.97.101.130:8055
# NEXT_PUBLIC_DIRECTUS_TOKEN=...
# ALLOW_INSECURE_COOKIES=1

# === ADD/UPDATE THESE ===
# Server-side only
DIRECTUS_URL=http://161.97.101.130:8055
DIRECTUS_STATIC_TOKEN=3RyG5XOdYvfRMK6r3ob3arq8onVBuWvW
DIRECTUS_EMAIL=rnd@brihaspathi.com
DIRECTUS_PASSWORD=password
DIRECTUS_ADMIN_ROLE_ID=e1b9d174-adb4-4473-a795-6da3303a6344

# TimeWatch (no fallback values!)
TIMEWATCH_API_URL=http://161.97.101.130:7882/TimeWatchAPI
TIMEWATCH_API_KEY=T!meW@tch#123@

# Surepass API
SUREPASS_API_KEY=Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
GENERATE_OTP_URL=https://aadharverification.womenrider.com/aadhar/send-otp
SUBMIT_OTP_URL=https://aadharverification.womenrider.com/aadhar/verifi-otp

# Security
NODE_ENV=production
FORCE_SECURE_COOKIES=true
JWT_SECRET=your-super-secret-jwt-key-change-this
ALLOWED_ORIGINS=https://yourdomain.com

# Support
NEXT_PUBLIC_SUPPORT_EMAIL=support@pwds.gov.in
NEXT_PUBLIC_SUPPORT_PHONE=1800-123-4567
```

---

## ✅ FINAL CHECKLIST BEFORE DEPLOYMENT

- [ ] All hardcoded credentials removed
- [ ] No NEXT_PUBLIC_ tokens or secrets
- [ ] Rate limiting implemented on all public endpoints
- [ ] CORS properly configured
- [ ] Secure cookies enabled in production
- [ ] Input validation on all endpoints
- [ ] Error messages don't disclose system information
- [ ] CSP headers configured properly
- [ ] JWT implemented with proper signing
- [ ] Demo credentials removed or secured
- [ ] All environment variables set correctly
- [ ] Security audit passed
- [ ] Penetration testing completed

---

**Last Updated:** $(date)  
**Status:** 🔴 NOT PRODUCTION READY - Critical fixes required

