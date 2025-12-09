"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewSchoolPage() {
	const router = useRouter()
	const [name, setName] = useState('')
	const [code, setCode] = useState('')
	const [district, setDistrict] = useState('')
	const [error, setError] = useState<string | null>(null)

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		const res = await fetch('/api/directus/items/Schools', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name, code, district }),
		})
		if (!res.ok) {
			const body = await res.json().catch(() => ({}))
			setError(body?.error || 'Failed to create')
			return
		}
		router.replace('/schools')
	}

	return (
		<div className="p-6">
			<h1 className="text-2xl font-semibold mb-4">New School</h1>
			{error && <p className="text-sm text-red-600 mb-4">{error}</p>}
			<form onSubmit={onSubmit} className="space-y-4 max-w-md">
				<div>
					<label className="block text-sm mb-1">Name</label>
					<input className="w-full border px-3 py-2 rounded" value={name} onChange={(e) => setName(e.target.value)} />
				</div>
				<div>
					<label className="block text-sm mb-1">Code</label>
					<input className="w-full border px-3 py-2 rounded" value={code} onChange={(e) => setCode(e.target.value)} />
				</div>
				<div>
					<label className="block text-sm mb-1">District</label>
					<input className="w-full border px-3 py-2 rounded" value={district} onChange={(e) => setDistrict(e.target.value)} />
				</div>
				<button className="bg-black text-white px-4 py-2 rounded" type="submit">Create</button>
			</form>
		</div>
	)
}
