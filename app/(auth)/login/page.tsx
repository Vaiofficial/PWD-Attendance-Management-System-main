import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import LoginClient from './LoginClient'

export default async function LoginPage() {
	const store = await cookies()
	const hasDirectusToken = !!store.get('directus_token')?.value
	const hasAuthToken = !!store.get('auth-token')?.value
	
	// Check if user is already authenticated (either demo or real)
	if (hasDirectusToken || hasAuthToken) {
		redirect('/pwd-dashboard')
	}
	return <LoginClient />
}
