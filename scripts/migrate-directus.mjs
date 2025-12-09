#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const DIRECTUS_URL = process.env.DIRECTUS_URL
const STATIC_TOKEN = process.env.DIRECTUS_STATIC_TOKEN
const DIRECTUS_EMAIL = process.env.DIRECTUS_EMAIL
const DIRECTUS_PASSWORD = process.env.DIRECTUS_PASSWORD

if (!DIRECTUS_URL) {
	console.error('DIRECTUS_URL not set')
	process.exit(1)
}

const schemasDir = path.join(process.cwd(), 'schemas')
if (!fs.existsSync(schemasDir)) {
	console.error('No schemas directory found at', schemasDir)
	process.exit(1)
}

let accessToken = STATIC_TOKEN || null

function apiUrl(p) {
	return `${DIRECTUS_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`
}

async function ensureToken() {
	if (accessToken) return accessToken
	if (DIRECTUS_EMAIL && DIRECTUS_PASSWORD) {
		const res = await fetch(apiUrl('/auth/login'), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email: DIRECTUS_EMAIL, password: DIRECTUS_PASSWORD })
		})
		if (!res.ok) {
			console.error('Login failed:', await res.text())
			process.exit(1)
		}
		const body = await res.json().catch(() => ({}))
		accessToken = body?.data?.access_token
		if (!accessToken) {
			console.error('Could not obtain access token from Directus login response.')
			process.exit(1)
		}
		return accessToken
	}
	console.error('No DIRECTUS_STATIC_TOKEN set and no DIRECTUS_EMAIL/DIRECTUS_PASSWORD provided')
	process.exit(1)
}

async function api(method, p, body) {
	const token = await ensureToken()
	const res = await fetch(apiUrl(p), {
		method,
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
		body: body ? JSON.stringify(body) : undefined,
	})
	return res
}

async function upsertCollection(def) {
	const name = def.collection
	let exists = false
	let res = await api('GET', `/collections/${name}`)
	exists = res.ok
	if (!exists) {
		console.log('Creating collection', name)
		res = await api('POST', '/collections', { collection: name, meta: def.meta || {} })
		if (!res.ok) {
			console.error('Failed to create collection', name, await res.text())
			process.exit(1)
		}
	}
	for (const f of def.fields || []) {
		await upsertField(name, f)
	}
}

async function upsertField(collection, fieldDef) {
	const { field, type } = fieldDef
	const meta = fieldDef.meta || {}
	const schema = fieldDef.schema || {}
	let res = await api('GET', `/fields/${collection}/${field}`)
	if (res.ok) {
		console.log('Updating field', `${collection}.${field}`)
		res = await api('PATCH', `/fields/${collection}/${field}`, { type, meta, schema })
	} else {
		console.log('Creating field', `${collection}.${field}`)
		res = await api('POST', `/fields/${collection}`, { field, type, meta, schema })
	}
	if (!res.ok) {
		console.error('Failed to upsert field', `${collection}.${field}`, await res.text())
		process.exit(1)
	}
}

async function main() {
	const files = fs.readdirSync(schemasDir).filter((f) => f.endsWith('.json')).map((f) => path.join(schemasDir, f))
	for (const file of files) {
		console.log('Applying schema', file)
		const def = JSON.parse(fs.readFileSync(file, 'utf8'))
		await upsertCollection(def)
	}
	console.log('Schema migration complete')
}

main().catch((e) => {
	console.error(e)
	process.exit(1)
})
