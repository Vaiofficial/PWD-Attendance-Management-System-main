import { NextResponse } from 'next/server'
import { directusPost } from '@/lib/directus/client'

export async function POST(request: Request) {
	const payload = await request.json().catch(() => ({}))
	try {
		const data = await directusPost(`/items/Attendance`, payload)
		return NextResponse.json(data)
	} catch (e: any) {
		return NextResponse.json({ error: e.message }, { status: 500 })
	}
}
