import { directusGet } from '@/lib/directus/client'

export type CollectionSchema = {
	collection: string
	display_template?: string | null
}

export type FieldSchema = {
	collection: string
	field: string
	required?: boolean
	type: string
	meta?: { interface?: string; options?: any; display?: string; display_options?: any } | null
}

let cache: { collections?: any[]; fields?: any[] } = {}

export async function getCollections() {
	if (!cache.collections) {
		const res = await directusGet<{ data: any[] }>(`/collections`)
		cache.collections = res.data
	}
	return cache.collections
}

export async function getFields(collection?: string) {
	if (!cache.fields) {
		const res = await directusGet<{ data: any[] }>(`/fields?limit=-1`)
		cache.fields = res.data
	}
	return collection ? cache.fields.filter((f) => f.collection === collection) : cache.fields
}
