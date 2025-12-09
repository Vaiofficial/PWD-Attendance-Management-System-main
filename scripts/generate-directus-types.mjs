#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const DIRECTUS_URL = process.env.DIRECTUS_URL
const TOKEN = process.env.DIRECTUS_STATIC_TOKEN

if (!DIRECTUS_URL) {
	console.error('DIRECTUS_URL not set')
	process.exit(1)
}

async function fetchJson(url) {
	const res = await fetch(url, { headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {} })
	if (!res.ok) throw new Error(`Fetch failed ${res.status}`)
	return res.json()
}

function tsTypeFor(field) {
	switch (field.type) {
		case 'string':
		case 'text':
		case 'uuid':
		case 'dateTime':
			return 'string'
		case 'integer':
		case 'bigInteger':
		case 'float':
		case 'decimal':
			return 'number'
		case 'boolean':
			return 'boolean'
		case 'json':
			return 'any'
		default:
			return 'any'
	}
}

function generateInterfaces(collections, fields) {
	const byCollection = {}
	for (const f of fields) {
		(byCollection[f.collection] ||= []).push(f)
	}
	let out = `// Auto-generated from Directus schema\n\n`
	for (const c of collections) {
		const name = c.collection
		const iface = `export interface ${name} {\n${(byCollection[name] || [])
			.map((f) => `\t${f.field}${f.required ? '' : '?'}: ${tsTypeFor(f)};`)
			.join('\n')}\n}`
		out += iface + '\n\n'
	}
	return out
}

async function main() {
	const base = DIRECTUS_URL.replace(/\/$/, '')
	const { data: collections } = await fetchJson(`${base}/collections`)
	const { data: fields } = await fetchJson(`${base}/fields?limit=-1`)
	const dts = generateInterfaces(collections, fields)
	const target = path.join(process.cwd(), 'types', 'directus.d.ts')
	fs.mkdirSync(path.dirname(target), { recursive: true })
	fs.writeFileSync(target, dts)
	console.log('Wrote', target)
}

main().catch((e) => {
	console.error(e)
	process.exit(1)
})
