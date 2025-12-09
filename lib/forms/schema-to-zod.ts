import { z } from 'zod'

export function zodForField(field: any): z.ZodTypeAny {
	switch (field.type) {
		case 'string':
		case 'text':
			return z.string()
		case 'integer':
		case 'bigInteger':
		case 'float':
		case 'decimal':
			return z.coerce.number()
		case 'boolean':
			return z.coerce.boolean()
		case 'json':
			return z.any()
		case 'date':
		case 'dateTime':
			return z.string()
		default:
			return z.any()
	}
}

export function buildZodObject(fields: any[]) {
	const shape: Record<string, z.ZodTypeAny> = {}
	for (const f of fields) {
		if (['id', 'user_created', 'date_created', 'user_updated', 'date_updated'].includes(f.field)) continue
		let schema = zodForField(f)
		if (f.required) schema = schema.refine((v) => v !== undefined && v !== null && v !== '', { message: 'Required' })
		shape[f.field] = schema.optional(!f.required)
	}
	return z.object(shape)
}
