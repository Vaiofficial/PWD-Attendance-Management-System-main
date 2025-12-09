// Utility functions for Aadhaar integration and validation

export interface AadhaarAuthRequest {
  aadhaarNumber: string
  biometricData: string // Base64 encoded biometric template
  biometricType: 'face' | 'fingerprint'
  deviceId: string
  timestamp: string
}

export interface AadhaarAuthResponse {
  success: boolean
  authToken?: string
  confidence: number
  errorCode?: string
  errorMessage?: string
}

export interface BiometricTemplate {
  type: 'face' | 'fingerprint'
  template: string // Encrypted template
  quality: number
  deviceId: string
  capturedAt: string
}

// Aadhaar number validation
export function validateAadhaarNumber(aadhaar: string): boolean {
  // Remove spaces and hyphens
  const cleanAadhaar = aadhaar.replace(/[\s-]/g, '')
  
  // Check if it's 12 digits
  if (!/^\d{12}$/.test(cleanAadhaar)) {
    return false
  }
  
  // Verhoeff algorithm for Aadhaar validation
  const verhoeffTable = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
  ]
  
  const permutationTable = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
  ]
  
  let checksum = 0
  const digits = cleanAadhaar.split('').map(Number).reverse()
  
  for (let i = 0; i < digits.length; i++) {
    checksum = verhoeffTable[checksum][permutationTable[i % 8][digits[i]]]
  }
  
  return checksum === 0
}

// Format Aadhaar number for display
export function formatAadhaarNumber(aadhaar: string): string {
  const clean = aadhaar.replace(/[\s-]/g, '')
  if (clean.length === 12) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8, 12)}`
  }
  return aadhaar
}

// Mask Aadhaar number for privacy
export function maskAadhaarNumber(aadhaar: string): string {
  const clean = aadhaar.replace(/[\s-]/g, '')
  if (clean.length === 12) {
    return `XXXX XXXX ${clean.slice(8, 12)}`
  }
  return 'XXXX XXXX XXXX'
}

// Mock Aadhaar authentication (replace with actual UIDAI API)
export async function authenticateWithAadhaar(request: AadhaarAuthRequest): Promise<AadhaarAuthResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  // Validate Aadhaar number
  if (!validateAadhaarNumber(request.aadhaarNumber)) {
    return {
      success: false,
      confidence: 0,
      errorCode: 'INVALID_AADHAAR',
      errorMessage: 'Invalid Aadhaar number format'
    }
  }
  
  // Simulate biometric matching
  const confidence = 95 + Math.random() * 5 // 95-100% confidence
  const success = confidence > 96
  
  if (success) {
    return {
      success: true,
      authToken: generateAuthToken(),
      confidence: Math.round(confidence * 100) / 100
    }
  } else {
    return {
      success: false,
      confidence: Math.round(confidence * 100) / 100,
      errorCode: 'BIOMETRIC_MISMATCH',
      errorMessage: 'Biometric authentication failed'
    }
  }
}

// Generate authentication token
function generateAuthToken(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substr(2, 9)
  return `AUTH_${timestamp}_${random}`.toUpperCase()
}

// Encrypt biometric template (mock implementation)
export function encryptBiometricTemplate(template: string, deviceId: string): string {
  // In production, use proper encryption
  const combined = `${template}:${deviceId}:${Date.now()}`
  return btoa(combined) // Base64 encoding as mock encryption
}

// Decrypt biometric template (mock implementation)
export function decryptBiometricTemplate(encryptedTemplate: string): string {
  try {
    const decoded = atob(encryptedTemplate)
    return decoded.split(':')[0] // Return original template
  } catch {
    throw new Error('Invalid encrypted template')
  }
}

// Validate biometric quality
export function validateBiometricQuality(template: BiometricTemplate): boolean {
  return template.quality >= 70 // Minimum quality threshold
}

// Generate device-specific encryption key
export function generateDeviceKey(deviceId: string): string {
  // Mock key generation - use proper key derivation in production
  return `KEY_${deviceId}_${Date.now().toString(36)}`.toUpperCase()
}
