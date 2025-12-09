import { NextResponse } from 'next/server'
import { directusPatch } from '@/lib/directus/client'

export async function POST(request: Request, { params }: { params: { collection: string; id: string } }) {
	const form = await request.formData()
	let jsonStr = String(form.get('json') || '{}')
	let payload: any
	try {
		payload = JSON.parse(jsonStr)
	} catch (e: any) {
		return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
	}
	await directusPatch(`/items/${params.collection}/${params.id}`, payload)
	return NextResponse.redirect(new URL(`/${params.collection}`, request.url))
}
