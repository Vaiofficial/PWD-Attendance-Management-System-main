"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import { buildZodObject } from '@/lib/forms/schema-to-zod'
import FieldInput from '@/components/forms/FieldInput'

export default function NewGenericItemPage({ params }: { params: { collection: string } }) {
	const router = useRouter()
	const { collection } = params
	const [json, setJson] = useState('{}')
	const [error, setError] = useState<string | null>(null)
	const [fields, setFields] = useState<any[] | null>(null)
	const [form, setForm] = useState<Record<string, any>>({})
	const [schema, setSchema] = useState<z.ZodObject<any> | null>(null)
	const [issues, setIssues] = useState<Record<string, string>>({})

	useEffect(() => {
		fetch(`/api/directus/schema/${collection}`).then((r) => r.json()).then((r) => {
			const fs = r.fields?.filter((f: any) => !['id', 'user_created', 'date_created', 'user_updated', 'date_updated'].includes(f.field))
			setFields(fs)
			setSchema(buildZodObject(fs))
		}).catch(() => setFields(null))
	}, [collection])

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		setIssues({})
		let payload: any
		if (fields && fields.length && schema) {
			const parsed = schema.safeParse(form)
			if (!parsed.success) {
				const errs: Record<string, string> = {}
				for (const i of parsed.error.issues) {
					const k = (i.path?.[0] as string) || 'form'
					errs[k] = i.message
				}
				setIssues(errs)
				return
			}
			payload = parsed.data
		} else {
			try { payload = JSON.parse(json) } catch { setError('Invalid JSON'); return }
		}
		const res = await fetch(`/api/directus/items/${collection}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		})
		if (!res.ok) {
			const body = await res.json().catch(() => ({}))
			setError(body?.error || 'Failed to create')
			return
		}
		router.replace(`/${collection}`)
	}

	if (fields && fields.length) {
		return (
			<div className="p-6 max-w-2xl">
				<h1 className="text-2xl font-semibold mb-4">New {collection}</h1>
				{error && <div className="text-red-600 mb-2">{error}</div>}
				<form onSubmit={onSubmit} className="space-y-3">
					{fields.map((f) => (
						<div key={f.field}>
							<FieldInput field={f} value={form[f.field]} onChange={(v) => setForm({ ...form, [f.field]: v })} />
							{issues[f.field] && <div className="text-xs text-red-600 mt-1">{issues[f.field]}</div>}
						</div>
					))}
					<button className="bg-black text-white px-4 py-2 rounded" type="submit">Create</button>
				</form>
			</div>
		)
	}

	return (
		<div className="p-6 max-w-2xl">
			<h1 className="text-2xl font-semibold mb-4">New {collection}</h1>
			{error && <div className="text-red-600 mb-2">{error}</div>}
			<form onSubmit={onSubmit} className="space-y-3">
				<textarea className="w-full border rounded p-2 font-mono text-sm" rows={12} value={json} onChange={(e) => setJson(e.target.value)} />
				<button className="bg-black text-white px-4 py-2 rounded" type="submit">Create</button>
			</form>
		</div>
	)
}
