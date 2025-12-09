import { NextResponse } from 'next/server'
import { logApiPostStatus } from '@/lib/monitoring/log'

const TARGET = process.env.SAMAJ_SEVARTH_URL

async function postWithRetry(url: string, payload: any, attempts = 3) {
	let last: any
	for (let i = 0; i < attempts; i++) {
		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			})
			if (res.ok) return await res.json().catch(() => ({}))
			last = await res.text()
		} catch (e: any) {
			last = e?.message
		}
		await new Promise((r) => setTimeout(r, 1000 * (i + 1)))
	}
	throw new Error(typeof last === 'string' ? last : 'Failed after retries')
}

export async function POST(request: Request) {
	if (!TARGET) return NextResponse.json({ error: 'SAMAJ_SEVARTH_URL not set' }, { status: 500 })
	const payload = await request.json().catch(() => ({}))
	try {
		const result = await postWithRetry(TARGET, payload, 3)
		await logApiPostStatus({ system: 'samaj-sevarth', status: 'success', payload, result })
		return NextResponse.json({ ok: true, result })
	} catch (e: any) {
		await logApiPostStatus({ system: 'samaj-sevarth', status: 'error', payload, error: String(e?.message || e) })
		return NextResponse.json({ error: e?.message || 'Failed' }, { status: 502 })
	}
}
