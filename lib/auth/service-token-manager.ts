/**
 * Service Token Manager
 * Handles dynamic authentication with Directus using email/password
 * Automatically refreshes tokens when they expire
 * Eliminates need for static tokens in most cases
 */

interface TokenCache {
  accessToken: string
  refreshToken: string | null
  expiresAt: number
  lastAuth: number
}

interface AuthResponse {
  access_token: string
  refresh_token?: string
  expires?: number
}

class ServiceTokenManager {
  private tokenCache: TokenCache | null = null
  private authInProgress: Promise<string> | null = null
  private readonly DIRECTUS_URL: string
  private readonly DIRECTUS_EMAIL: string
  private readonly DIRECTUS_PASSWORD: string
  private readonly CACHE_DURATION_MS = 14 * 60 * 1000 // 14 minutes (tokens usually expire in 15 minutes)

  constructor() {
    const DIRECTUS_URL = process.env.DIRECTUS_URL
    const DIRECTUS_EMAIL = process.env.DIRECTUS_EMAIL
    const DIRECTUS_PASSWORD = process.env.DIRECTUS_PASSWORD

    if (!DIRECTUS_URL) {
      throw new Error('DIRECTUS_URL environment variable is required')
    }
    if (!DIRECTUS_EMAIL) {
      throw new Error('DIRECTUS_EMAIL environment variable is required')
    }
    if (!DIRECTUS_PASSWORD) {
      throw new Error('DIRECTUS_PASSWORD environment variable is required')
    }

    this.DIRECTUS_URL = DIRECTUS_URL.replace(/\/$/, '')
    this.DIRECTUS_EMAIL = DIRECTUS_EMAIL
    this.DIRECTUS_PASSWORD = DIRECTUS_PASSWORD
  }

  /**
   * Get a valid access token, refreshing if necessary
   */
  async getAccessToken(): Promise<string> {
    // Check if we have a valid cached token
    if (this.tokenCache && this.isTokenValid()) {
      return this.tokenCache.accessToken
    }

    // If authentication is already in progress, wait for it
    if (this.authInProgress) {
      return await this.authInProgress
    }

    // Start new authentication
    this.authInProgress = this.authenticate()
    
    try {
      const token = await this.authInProgress
      return token
    } finally {
      this.authInProgress = null
    }
  }

  /**
   * Check if cached token is still valid
   */
  private isTokenValid(): boolean {
    if (!this.tokenCache) {
      return false
    }

    const now = Date.now()
    const timeUntilExpiry = this.tokenCache.expiresAt - now
    const buffer = 60000 // 1 minute buffer before expiry

    // Token is valid if it hasn't expired and we have at least 1 minute left
    return timeUntilExpiry > buffer
  }

  /**
   * Authenticate with Directus using email/password
   */
  private async authenticate(): Promise<string> {
    try {
      console.log(`🔐 Authenticating service account: ${this.DIRECTUS_EMAIL}`)
      
      const response = await fetch(`${this.DIRECTUS_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: this.DIRECTUS_EMAIL,
          password: this.DIRECTUS_PASSWORD,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        throw new Error(`Directus authentication failed: ${response.status} - ${errorText}`)
      }

      const data = await response.json() as { data?: AuthResponse; access_token?: string; refresh_token?: string }
      
      // Handle both response formats
      const authData = data.data || data
      const accessToken = authData.access_token || (authData as any).access_token
      const refreshToken = authData.refresh_token || (authData as any).refresh_token

      if (!accessToken) {
        throw new Error('No access token received from Directus')
      }

      // Cache the token
      const now = Date.now()
      this.tokenCache = {
        accessToken,
        refreshToken: refreshToken || null,
        expiresAt: now + this.CACHE_DURATION_MS,
        lastAuth: now,
      }

      console.log('✅ Service authentication successful')
      return accessToken
    } catch (error) {
      console.error('❌ Service authentication failed:', error)
      // Clear cache on error
      this.tokenCache = null
      throw error
    }
  }

  /**
   * Attempt to refresh token using refresh token
   */
  private async refreshToken(): Promise<string | null> {
    if (!this.tokenCache?.refreshToken) {
      return null
    }

    try {
      console.log('🔄 Attempting to refresh service token...')
      
      const response = await fetch(`${this.DIRECTUS_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh_token: this.tokenCache.refreshToken,
        }),
      })

      if (!response.ok) {
        console.warn('Token refresh failed, will re-authenticate')
        return null
      }

      const data = await response.json() as { data?: AuthResponse; access_token?: string; refresh_token?: string }
      const authData = data.data || data
      const accessToken = authData.access_token || (authData as any).access_token
      const refreshToken = authData.refresh_token || (authData as any).refresh_token

      if (accessToken) {
        const now = Date.now()
        this.tokenCache = {
          accessToken,
          refreshToken: refreshToken || this.tokenCache.refreshToken,
          expiresAt: now + this.CACHE_DURATION_MS,
          lastAuth: now,
        }
        console.log('✅ Token refreshed successfully')
        return accessToken
      }
    } catch (error) {
      console.warn('Token refresh error:', error)
    }

    return null
  }

  /**
   * Clear cached token (useful when password changes)
   */
  clearCache(): void {
    this.tokenCache = null
    console.log('🗑️ Service token cache cleared')
  }

  /**
   * Get authorization header
   */
  async getAuthHeader(): Promise<HeadersInit> {
    const token = await this.getAccessToken()
    return { Authorization: `Bearer ${token}` }
  }

  /**
   * Check if service authentication is available
   */
  static isAvailable(): boolean {
    return !!(
      process.env.DIRECTUS_URL &&
      process.env.DIRECTUS_EMAIL &&
      process.env.DIRECTUS_PASSWORD
    )
  }
}

// Singleton instance
let serviceTokenManager: ServiceTokenManager | null = null

/**
 * Get the service token manager instance
 */
export function getServiceTokenManager(): ServiceTokenManager {
  if (!serviceTokenManager) {
    if (!ServiceTokenManager.isAvailable()) {
      throw new Error(
        'Service token manager requires DIRECTUS_URL, DIRECTUS_EMAIL, and DIRECTUS_PASSWORD environment variables'
      )
    }
    serviceTokenManager = new ServiceTokenManager()
  }
  return serviceTokenManager
}

/**
 * Get authentication header using service account
 * Falls back to static token if service auth is not available
 */
export async function getServiceAuthHeader(): Promise<HeadersInit> {
  // First, try service authentication (preferred)
  if (ServiceTokenManager.isAvailable()) {
    try {
      const manager = getServiceTokenManager()
      return await manager.getAuthHeader()
    } catch (error) {
      console.warn('⚠️ Service authentication failed, falling back to static token:', error)
      // Fall through to static token fallback
    }
  }

  // Fallback to static token (for backward compatibility)
  const staticToken = process.env.DIRECTUS_STATIC_TOKEN
  if (staticToken) {
    console.warn('⚠️ Using static token fallback - consider setting DIRECTUS_EMAIL and DIRECTUS_PASSWORD')
    return { Authorization: `Bearer ${staticToken}` }
  }

  throw new Error(
    'No authentication method available. Set either DIRECTUS_EMAIL/DIRECTUS_PASSWORD or DIRECTUS_STATIC_TOKEN'
  )
}

/**
 * Clear service token cache (useful when password changes)
 */
export function clearServiceTokenCache(): void {
  if (serviceTokenManager) {
    serviceTokenManager.clearCache()
  }
}

