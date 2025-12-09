import { cookies } from 'next/headers'
import { getServiceAuthHeader } from '@/lib/auth/service-token-manager'

const DIRECTUS_URL = process.env.DIRECTUS_URL!

if (!DIRECTUS_URL) {
	throw new Error('DIRECTUS_URL is not set')
}

async function getAuthHeader(): Promise<HeadersInit> {
  // Priority 1: Use user's session token from cookies (for authenticated user requests)
  try {
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get('directus_token')?.value
    
    if (sessionToken) {
      // Use the user's session token (preferred for authenticated requests)
      return { Authorization: `Bearer ${sessionToken}` }
    }
  } catch (error) {
    // If cookies() fails (e.g., in some edge cases), fall through to service auth
    console.warn('⚠️ Could not access cookies, falling back to service authentication')
  }

  // Priority 2: Use service account authentication (dynamic, auto-refreshing)
  // This authenticates with DIRECTUS_EMAIL/DIRECTUS_PASSWORD and handles token refresh
  // Falls back to static token if service auth not available (backward compatibility)
  try {
    return await getServiceAuthHeader()
  } catch (error) {
    console.error('❌ Authentication failed:', error)
    throw new Error(
      'No authentication available. Set DIRECTUS_EMAIL/DIRECTUS_PASSWORD (preferred) ' +
      'or DIRECTUS_STATIC_TOKEN in .env.local'
    )
  }
}

async function requestJson<T>(path: string, init?: RequestInit, retryCount = 0): Promise<T> {
	const headers: HeadersInit = {
		'Content-Type': 'application/json',
		...(await getAuthHeader()),
		...init?.headers,
	}
	const url = `${DIRECTUS_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
	
	try {
		const res = await fetch(url, { ...init, headers, cache: 'no-store' })
		
		// Handle retryable errors (503, 502, 504, 429)
		if (!res.ok && shouldRetry(res.status) && retryCount < 3) {
			const delay = Math.pow(2, retryCount) * 1000 + Math.random() * 1000 // Exponential backoff with jitter
			console.warn(`🔄 Directus request failed with ${res.status}, retrying in ${delay}ms (attempt ${retryCount + 1}/3)`)
			await new Promise(resolve => setTimeout(resolve, delay))
			return requestJson<T>(path, init, retryCount + 1)
		}
		
		if (!res.ok) {
			const contentType = res.headers.get('content-type') || ''
			let errorText = ''
			
			if (contentType.includes('application/json')) {
				const errorData = await res.json().catch(() => null)
				errorText = errorData?.errors?.[0]?.message || JSON.stringify(errorData)
			} else {
				errorText = await res.text().catch(() => 'No error details available')
			}
			
			if (res.status === 401) {
				throw new Error(`AUTH_EXPIRED: Session expired. Please log in again.`)
			}
			if (res.status === 503) {
				throw new Error(`SERVICE_UNAVAILABLE: Directus service is temporarily unavailable. Please try again later.`)
			}
			throw new Error(`Directus ${init?.method || 'GET'} ${url} failed ${res.status}: ${errorText.substring(0, 200)}`)
		}
		
		const contentType = res.headers.get('content-type') || ''
		if (!contentType.includes('application/json')) {
			const text = await res.text().catch(() => '')
			throw new Error(`Expected JSON response but got ${contentType}. Response: ${text.substring(0, 200)}`)
		}
		
		return (await res.json()) as T
	} catch (error) {
		// Handle network errors with retry
		if (retryCount < 3 && (error instanceof TypeError || (error as any).message === 'Failed to fetch')) {
			const delay = Math.pow(2, retryCount) * 1000 + Math.random() * 1000
			console.warn(`🔄 Network error, retrying in ${delay}ms (attempt ${retryCount + 1}/3)`)
			await new Promise(resolve => setTimeout(resolve, delay))
			return requestJson<T>(path, init, retryCount + 1)
		}
		throw error
	}
}

function shouldRetry(status: number): boolean {
	return [502, 503, 504, 429].includes(status)
}

export async function directusGet<T>(path: string, init?: RequestInit): Promise<T> {
	return requestJson<T>(path, { ...init, method: init?.method || 'GET' })
}

export async function directusPost<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
	return requestJson<T>(path, { ...init, method: 'POST', body: body != null ? JSON.stringify(body) : undefined })
}

export async function directusPatch<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
	return requestJson<T>(path, { ...init, method: 'PATCH', body: body != null ? JSON.stringify(body) : undefined })
}

export async function directusDelete<T>(path: string, init?: RequestInit): Promise<T> {
	return requestJson<T>(path, { ...init, method: 'DELETE' })
}

export type ListParams = {
	fields?: string[]
	filter?: Record<string, unknown>
	limit?: number
	offset?: number
	sort?: string[]
}

function toSearchParams(params?: ListParams): string {
	if (!params) return ''
	const sp = new URLSearchParams()
	if (params.fields?.length) sp.set('fields', params.fields.join(','))
	if (params.sort?.length) sp.set('sort', params.sort.join(','))
	if (params.limit != null) sp.set('limit', String(params.limit))
	if (params.offset != null) sp.set('offset', String(params.offset))
	if (params.filter) sp.set('filter', JSON.stringify(params.filter))
	const qs = sp.toString()
	return qs ? `?${qs}` : ''
}

export async function listItems<T>(collection: string, params?: ListParams): Promise<{ data: T[]; meta?: any }> {
	const qs = toSearchParams(params)
	return directusGet<{ data: T[]; meta?: any }>(`/items/${collection}${qs}`)
}

export async function createItem<T>(collection: string, data: any): Promise<{ data: T }> {
	return directusPost<{ data: T }>(`/items/${collection}`, data)
}

export async function updateItem<T>(collection: string, id: string | number, data: any): Promise<{ data: T }> {
	return directusPatch<{ data: T }>(`/items/${collection}/${id}`, data)
}

export async function deleteItem(collection: string, id: string | number): Promise<{ data: { id: string | number } }> {
	return directusDelete<{ data: { id: string | number } }>(`/items/${collection}/${id}`)
}

export async function getCurrentUser(): Promise<any> {
	return directusGet(`/users/me`)
}
