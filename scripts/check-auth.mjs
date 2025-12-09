#!/usr/bin/env node
const DIRECTUS_URL = process.env.DIRECTUS_URL
const DIRECTUS_EMAIL = process.env.DIRECTUS_EMAIL
const DIRECTUS_PASSWORD = process.env.DIRECTUS_PASSWORD

if (!DIRECTUS_URL || !DIRECTUS_EMAIL || !DIRECTUS_PASSWORD) {
	console.error('Please set DIRECTUS_URL, DIRECTUS_EMAIL, and DIRECTUS_PASSWORD in .env.local')
	process.exit(1)
}

async function main() {
	console.log(`Attempting to log in as ${DIRECTUS_EMAIL}...`)
	const loginRes = await fetch(`${DIRECTUS_URL}/auth/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: DIRECTUS_EMAIL, password: DIRECTUS_PASSWORD }),
	})

	if (!loginRes.ok) {
		console.error('Login failed!', await loginRes.text())
		process.exit(1)
	}

	const loginBody = await loginRes.json()
	const token = loginBody.data.access_token

	console.log('Login successful. Checking user role...')
	const meRes = await fetch(`${DIRECTUS_URL}/users/me?fields=email,role.name`, {
		headers: { Authorization: `Bearer ${token}` },
	})

	if (!meRes.ok) {
		console.error('Failed to fetch user details!', await meRes.text())
		process.exit(1)
	}

	const meBody = await meRes.json()
	console.log('---')
	console.log(`✅ Script authenticated successfully!`)
	console.log(`   Email: ${meBody.data.email}`)
	console.log(`   Role: ${meBody.data.role.name}`)
	console.log('---')
	if (meBody.data.role.name !== 'Administrator') {
		console.error("Error: This user's role is not 'Administrator'. Please use credentials for an admin user.")
		process.exit(1)
	}
}

main().catch((e) => console.error(e))
