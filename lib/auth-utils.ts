import { toast } from "sonner"

export function handleAuthError(error: unknown): boolean {
  const errorMessage = error instanceof Error ? error.message : String(error)

  if (errorMessage.includes('401') || errorMessage.includes('AUTH_EXPIRED')) {
    toast.error("Session Expired", {
      description: "Your session has expired. Redirecting to login..."
    })
    // Auto redirect to login after a short delay
    setTimeout(() => {
      window.location.href = '/login'
    }, 2000)
    return true // Indicates that auth error was handled
  }

  return false // Not an auth error
}

export function isAuthError(error: unknown): boolean {
  const errorMessage = error instanceof Error ? error.message : String(error)
  return errorMessage.includes('401') || errorMessage.includes('AUTH_EXPIRED')
}
