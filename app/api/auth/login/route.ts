import { NextResponse } from 'next/server'

const DIRECTUS_URL = process.env.DIRECTUS_URL!
const isProd = process.env.NODE_ENV === 'production'
const isSecure = process.env.ALLOW_SECURE_COOKIES === 'true'

// Demo credentials for testing
const DEMO_CREDENTIALS = {
	'school@demo.com': { password: 'demo123', role: 'school', redirect: '/pwd-dashboard' },
	'district@demo.com': { password: 'demo123', role: 'district', redirect: '/pwd-dashboard' },
	'admin@demo.com': { password: 'admin123', role: 'admin', redirect: '/pwd-dashboard' },
}

// DTO Schema: Define ONLY allowed fields for login
interface LoginRequestDTO {
	email: string
	password: string
}

// Validation function to ensure only allowed fields are processed
function validateLoginRequest(body: any): { valid: boolean; data?: LoginRequestDTO; error?: string } {
	// Check if body is an object
	if (!body || typeof body !== 'object') {
		return { valid: false, error: 'Invalid request body' }
	}

	// Extract ONLY allowed fields (whitelist approach)
	const { email, password } = body

	// Validate required fields
	if (!email || typeof email !== 'string' || email.trim() === '') {
		return { valid: false, error: 'Valid email is required' }
	}

	if (!password || typeof password !== 'string' || password.trim() === '') {
		return { valid: false, error: 'Valid password is required' }
	}

	// Email format validation
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	if (!emailRegex.test(email)) {
		return { valid: false, error: 'Invalid email format' }
	}

	// Return ONLY the validated, whitelisted fields
	return {
		valid: true,
		data: {
			email: email.trim().toLowerCase(),
			password: password
		}
	}
}

// Sanitize user data before sending to client (never expose sensitive fields)
function sanitizeUserData(email: string, role: string) {
	return {
		email,
		role,
		// Only include safe, public fields here
		// Never include: password, tokens, internal IDs, permissions arrays, etc.
	}
}

export async function POST(request: Request) {
	try {
		// Parse request body
		const rawBody = await request.json().catch(() => null)

		// Validate and extract ONLY allowed fields
		const validation = validateLoginRequest(rawBody)
		
		if (!validation.valid || !validation.data) {
			return NextResponse.json(
				{ error: validation.error || 'Invalid request' },
				{ status: 400 }
			)
		}

		// Use validated DTO - guaranteed to contain ONLY email and password
		const { email, password } = validation.data

		// Check for demo credentials first
		if (DEMO_CREDENTIALS[email as keyof typeof DEMO_CREDENTIALS]) {
			const user = DEMO_CREDENTIALS[email as keyof typeof DEMO_CREDENTIALS]
			
			if (user.password === password) {
				// Create demo session with sanitized data
				const response = NextResponse.json({
					ok: true,
					redirect: user.redirect,
					user: sanitizeUserData(email, user.role)
				})

				// Create session token with ONLY necessary fields
				const sessionData = {
					email,
					role: user.role,
					// Never include password or other sensitive data in tokens
				}

				response.cookies.set('auth-token', btoa(JSON.stringify(sessionData)), {
					httpOnly: true,
					secure: isSecure,
					sameSite: 'strict',
					maxAge: 60 * 60 * 24 * 7, // 7 days
					path: '/',
				})

				return response
			} else {
				// Use generic error message to prevent user enumeration
				return NextResponse.json(
					{ error: 'Invalid credentials' },
					{ status: 401 }
				)
			}
		}

		// Fall back to Directus authentication
		if (!DIRECTUS_URL) {
			return NextResponse.json(
				{ error: 'Authentication service unavailable' },
				{ status: 500 }
			)
		}
		
		const url = `${DIRECTUS_URL.replace(/\/$/, '')}/auth/login`
		
		// Send ONLY validated fields to Directus (no extra fields can be injected)
		const res = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, password }) // Only whitelisted fields
		})

		const body = await res.json().catch(() => ({}))
		
		if (!res.ok) {
			// Generic error message to prevent information disclosure
			return NextResponse.json(
				{ error: 'Invalid credentials' },
				{ status: 401 }
			)
		}

		// Extract ONLY necessary tokens (whitelist approach)
		const accessToken = body?.data?.access_token as string | undefined
		const refreshToken = body?.data?.refresh_token as string | undefined

		const response = NextResponse.json({
			ok: true,
			redirect: '/pwd-dashboard'
			// Don't expose full Directus response - only what's needed
		})

		// Set tokens with secure settings
		if (accessToken) {
			response.cookies.set('directus_token', accessToken, {
				httpOnly: true,
				sameSite: 'strict',
				secure: isSecure,
				path: '/',
				maxAge: 15 * 60 // 15 minutes
			})
		}

		if (refreshToken) {
			response.cookies.set('directus_refresh_token', refreshToken, {
				httpOnly: true,
				sameSite: 'strict',
				secure: isSecure,
				path: '/',
				maxAge: 7 * 24 * 60 * 60 // 7 days for refresh token
			})
		}

		return response

	} catch (error) {
		// Log error server-side but don't expose details to client
		console.error('Login error:', error)
		return NextResponse.json(
			{ error: 'An error occurred during login' },
			{ status: 500 }
		)
	}
}