import { NextResponse } from 'next/server'
import { directusDelete } from '@/lib/directus/client'

export async function POST(_: Request, { params }: { params: { id: string } }) {
	try {
		await directusDelete(`/items/Schools/${params.id}`)
		return NextResponse.redirect(new URL('/schools', _.url))
	} catch (e: any) {
		return NextResponse.json({ error: e.message }, { status: 500 })
	}
}
