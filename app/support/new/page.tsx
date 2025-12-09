"use client"

import { useState } from 'react'

export default function NewSupportTicketPage() {
	const [subject, setSubject] = useState('')
	const [message, setMessage] = useState('')
	const [ok, setOk] = useState(false)
	const [error, setError] = useState<string | null>(null)
	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setOk(false)
		setError(null)
		const res = await fetch('/api/directus/items/Support_Tickets', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ subject, message }),
		})
		if (!res.ok) {
			const body = await res.json().catch(() => ({}))
			setError(body?.error || 'Failed to submit')
			return
		}
		setOk(true)
		setSubject('')
		setMessage('')
	}
	return (
		<div className="p-6 max-w-lg">
			<h1 className="text-2xl font-semibold mb-4">New Support Ticket</h1>
			{ok && <div className="text-green-700 mb-2">Submitted</div>}
			{error && <div className="text-red-600 mb-2">{error}</div>}
			<form onSubmit={onSubmit} className="space-y-4">
				<div>
					<label className="block text-sm mb-1">Subject</label>
					<input className="w-full border px-3 py-2 rounded" value={subject} onChange={(e) => setSubject(e.target.value)} />
				</div>
				<div>
					<label className="block text-sm mb-1">Message</label>
					<textarea className="w-full border px-3 py-2 rounded" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
				</div>
				<button className="bg-black text-white px-4 py-2 rounded" type="submit">Send</button>
			</form>
		</div>
	)
}
