"use client"

import { useId } from 'react'

export default function FieldInput({ field, value, onChange }: { field: any; value: any; onChange: (v: any) => void }) {
	const id = useId()
	const t = field.type
	function input() {
		switch (t) {
			case 'boolean':
				return (
					<input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
				)
			case 'text':
				return (
					<textarea id={id} className="w-full border rounded px-3 py-2" rows={4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
				)
			case 'integer':
			case 'bigInteger':
			case 'float':
			case 'decimal':
				return (
					<input id={id} type="number" className="w-full border rounded px-3 py-2" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
				)
			default:
				return (
					<input id={id} className="w-full border rounded px-3 py-2" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
				)
		}
	}
	return (
		<div>
			<label htmlFor={id} className="block text-sm mb-1">
				{field.field}
				{field.required ? <span className="text-red-600"> *</span> : null}
			</label>
			{input()}
		</div>
	)
}
