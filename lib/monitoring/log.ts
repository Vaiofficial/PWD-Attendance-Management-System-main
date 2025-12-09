import { directusPost } from '@/lib/directus/client'

export async function logApiPostStatus(entry: any) {
	try {
		await directusPost(`/items/API_Post_Status`, entry)
	} catch (e) {
		// Swallow logging errors
	}
}
