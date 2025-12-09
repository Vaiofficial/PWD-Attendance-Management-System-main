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

const seedsDir = path.join(process.cwd(), 'seeds')
if (!fs.existsSync(seedsDir)) {
	console.error('No seeds directory found at', seedsDir)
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
			body: JSON.stringify({ email: DIRECTUS_EMAIL, password: DIRECTUS_PASSWORD }),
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

async function seedFile(file) {
	const collection = path.basename(file, '.json')
	const raw = fs.readFileSync(file, 'utf8')
	const entries = JSON.parse(raw)
	if (!Array.isArray(entries)) throw new Error(`${file} must export an array`)
	const url = apiUrl(`/items/${collection}`)
	const token = await ensureToken()
	for (const row of entries) {
		const res = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
			body: JSON.stringify(row),
		})
		if (!res.ok) {
			const text = await res.text().catch(() => '')
			console.error(`Failed to seed ${collection}`, text)
		} else {
			const body = await res.json().catch(() => ({}))
			console.log('Inserted into', collection, body?.data?.id ?? '')
		}
	}
}

async function main() {
	const files = fs.readdirSync(seedsDir).filter((f) => f.endsWith('.json')).map((f) => path.join(seedsDir, f))
	for (const f of files) {
		console.log('Seeding', f)
		await seedFile(f)
	}
	console.log('Seeding complete')
}

main().catch((e) => {
	console.error(e)
	process.exit(1)
})
