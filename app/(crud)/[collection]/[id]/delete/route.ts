import { NextResponse } from 'next/server'
import { directusDelete } from '@/lib/directus/client'

export async function POST(_: Request, { params }: { params: { collection: string; id: string } }) {
	await directusDelete(`/items/${params.collection}/${params.id}`)
	return NextResponse.redirect(new URL(`/${params.collection}`, _.url))
}
