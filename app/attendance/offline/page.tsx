"use client"

import { enqueue, snapshot, sync } from '@/lib/offline/queue'
import { useEffect, useState } from 'react'

export default function OfflineAttendancePage() {
	const [items, setItems] = useState(snapshot())

	useEffect(() => {
		const id = setInterval(() => setItems(snapshot()), 1000)
		return () => clearInterval(id)
	}, [])

	return (
		<div className="p-6 space-y-4">
			<h1 className="text-2xl font-semibold">Offline Attendance</h1>
			<button
				className="bg-black text-white px-4 py-2 rounded"
				onClick={() => enqueue({ timestamp: Date.now(), status: 'present' })}
			>
				Add sample attendance
			</button>
			<button className="border px-4 py-2 rounded" onClick={async () => await sync()}>Sync now</button>
			<div className="text-sm text-gray-600">Queued: {items.length}</div>
		</div>
	)
}
