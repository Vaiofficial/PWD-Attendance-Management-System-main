import { NextResponse } from 'next/server'
import { getFields } from '@/lib/directus/schema'

export async function GET(_: Request, { params }: { params: { collection: string } }) {
	const fields = await getFields(params.collection)
	return NextResponse.json({ fields })
}
