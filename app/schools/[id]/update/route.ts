import { NextResponse } from 'next/server'
import { directusPatch } from '@/lib/directus/client'

export async function POST(request: Request, { params }: { params: { id: string } }) {
	const form = await request.formData()
	const body: any = {
		name: form.get('name') || undefined,
		code: form.get('code') || undefined,
		district: form.get('district') || undefined,
	}
	try {
		await directusPatch(`/items/Schools/${params.id}`, body)
		return NextResponse.redirect(new URL('/schools', request.url))
	} catch (e: any) {
		return NextResponse.json({ error: e.message }, { status: 500 })
	}
}
