import { NextResponse } from 'next/server'
import { directusGet } from '@/lib/directus/client'

function toCsv(rows: any[]): string {
	if (!rows.length) return ''
	const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))))
	const escape = (v: any) => {
		const s = v == null ? '' : String(v)
		return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
	}
	return [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n')
}

export async function GET() {
	const res = await directusGet<{ data: any[] }>(`/items/Attendance?limit=-1`)
	const csv = toCsv(res.data)
	return new NextResponse(csv, {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': 'attachment; filename="attendance.csv"',
		},
	})
}
