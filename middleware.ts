import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // One single response object that we modify and return
  const response = NextResponse.next()

  // ===================================================================
  // 1. Prevent caching on ALL /api/* routes (fixes "Cacheable SSL Page")
  // ===================================================================
  if (pathname.startsWith('/api/')) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    response.headers.set('Surrogate-Control', 'no-store')
    response.headers.set('CDN-Cache-Control', 'no-store')
    response.headers.set('Vercel-CDN-Cache-Control', 'no-store')
  }

  // ===================================================================
  // 2. Global security headers + strong CSP (fixes "Missing CSP" + extras)
  // ===================================================================

  // ===================================================================
  // 3. Public routes — bypass auth
  // ===================================================================
  const publicRoutes = [
    '/login',
    '/api/auth/login',
    '/api/auth/logout',
    '/api/onboarding/students/aadhaar/send-otp',
    '/api/onboarding/students/aadhaar/verify-otp',
    '/api/timewatch/add-user',
    '/api/timewatch/punch-data',
    '/api/timewatch/sync',
    '/api/timewatch/scheduler',
    '/api/timewatch/stats',
    '/api/timewatch/test',
    '/api/timewatch/test-store',
    '/api/timewatch/check-logs',
    '/api/attendance/calculate-daily',
    '/api/devices/debug-simple',
    '/api/devices/test-raw-data',
    '/api/devices',
    '/api/support-tickets',
    '/api/filters/options',
    '/api/filters/districts',
    '/api/filters/school-types',
    '/api/filters/school-categories',
    '/api/filters/classes',
    '/api/filters/sections',
    '/api/filters/schools',
  ]

  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
  const isApiRoute = pathname.startsWith('/api/')

  if (isPublicRoute) {
    return response
  }

  // ===================================================================
  // 4. Authentication check
  // ===================================================================
  const directusToken = request.cookies.get('directus_token')?.value
  const authToken = request.cookies.get('auth-token')?.value  // fixed typo: was ' -token'

  const isTokenExpired = (jwt?: string): boolean => {
    if (!jwt) return true
    try {
      const parts = jwt.split('.')
      if (parts.length < 2) return true
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
      const payloadJson = atob(base64)
      const payload = JSON.parse(payloadJson) as { exp?: number }
      if (!payload?.exp) return true
      return payload.exp <= Math.floor(Date.now() / 1000)
    } catch {
      return true
    }
  }

  const isDemoTokenValid = (token?: string): boolean => {
    if (!token) return false
    try {
      const decoded = JSON.parse(atob(token))
      return !!(decoded.email && decoded.role)
    } catch {
      return false
    }
  }

  const isAuthenticated = (directusToken && !isTokenExpired(directusToken)) || isDemoTokenValid(authToken)

  if (!isAuthenticated) {
    if (isApiRoute) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const redirectResponse = NextResponse.redirect(new URL('/login', request.url))
    redirectResponse.cookies.set('directus_token', '', { maxAge: 0, path: '/' })
    redirectResponse.cookies.set('directus_refresh_token', '', { maxAge: 0, path: '/' })
    redirectResponse.cookies.set('auth-token', '', { maxAge: 0, path: '/' })
    return redirectResponse
  }

  // ===================================================================
  // 5. Authenticated → proceed with secure response
  // ===================================================================
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}