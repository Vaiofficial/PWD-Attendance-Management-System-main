import { NextResponse } from 'next/server'

export async function POST(request: Request) {
	const event = await request.json().catch(() => ({}))
	// TODO: Optionally verify with shared secret header
	console.log('Directus webhook event', event?.event, event?.collection, event?.payload?.id)
	return NextResponse.json({ ok: true })
}
