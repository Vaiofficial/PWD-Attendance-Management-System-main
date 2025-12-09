import { NextResponse } from 'next/server'

export async function POST() {
	const res = NextResponse.json({ ok: true })
	// Clear both demo and real authentication tokens
	res.cookies.set('directus_token', '', { httpOnly: true, path: '/', maxAge: 0 })
	res.cookies.set('directus_refresh_token', '', { httpOnly: true, path: '/', maxAge: 0 })
	res.cookies.set('auth-token', '', { httpOnly: true, path: '/', maxAge: 0 })
	return res
}
