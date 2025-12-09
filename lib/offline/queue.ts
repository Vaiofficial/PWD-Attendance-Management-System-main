"use client"

type QueueItem = { id: string; payload: any; createdAt: number }

const KEY = 'offline_attendance_queue'

function load(): QueueItem[] {
	if (typeof window === 'undefined') return []
	try {
		return JSON.parse(localStorage.getItem(KEY) || '[]')
	} catch {
		return []
	}
}

function save(items: QueueItem[]) {
	localStorage.setItem(KEY, JSON.stringify(items))
}

export function enqueue(payload: any) {
	const items = load()
	items.push({ id: crypto.randomUUID(), payload, createdAt: Date.now() })
	save(items)
}

export function snapshot() {
	return load()
}

export async function sync(): Promise<{ synced: number }> {
	const items = load()
	let synced = 0
	for (const item of items) {
		const res = await fetch('/api/attendance/sync', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(item.payload),
		})
		if (res.ok) synced++
	}
	if (synced === items.length) save([])
	return { synced }
}
