import { NextResponse } from 'next/server'
import { directusGet, directusPatch, directusDelete } from '@/lib/directus/client'
import { enforceRoles } from '@/lib/auth/roles'

export async function GET(_: Request, { params }: { params: { collection: string; id: string } }) {
	try {
		await enforceRoles({ anyOf: ['admin', 'editor', 'viewer', 'Administrator'] })
		const data = await directusGet(`/items/${params.collection}/${params.id}`)
		return NextResponse.json(data)
	} catch (e: any) {
		const status = String(e?.message || '').startsWith('Forbidden') ? 403 : 500
		return NextResponse.json({ error: e.message }, { status })
	}
}

export async function PATCH(request: Request, { params }: { params: { collection: string; id: string } }) {
	const body = await request.json().catch(() => ({}))
	try {
		await enforceRoles({ anyOf: ['admin', 'editor'] })
		const data = await directusPatch(`/items/${params.collection}/${params.id}`, body)
		return NextResponse.json(data)
	} catch (e: any) {
		const status = String(e?.message || '').startsWith('Forbidden') ? 403 : 500
		return NextResponse.json({ error: e.message }, { status })
	}
}

export async function DELETE(_: Request, { params }: { params: { collection: string; id: string } }) {
	try {
		await enforceRoles({ anyOf: ['admin'] })
		const data = await directusDelete(`/items/${params.collection}/${params.id}`)
		return NextResponse.json(data)
	} catch (e: any) {
		const status = String(e?.message || '').startsWith('Forbidden') ? 403 : 500
		return NextResponse.json({ error: e.message }, { status })
	}
}
