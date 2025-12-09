import { NextResponse } from 'next/server'
import { directusGet, directusPost } from '@/lib/directus/client'
import { enforceRoles } from '@/lib/auth/roles'
import { cookies } from 'next/headers'

export async function GET(request: Request, { params }: { params: { collection: string } }) {
	const search = new URL(request.url).search
	try {
		// Normalize common collection aliasing
		const aliases: Record<string, string> = {
			'Board_Affiliation': 'Board_Affiliations',
			'board_affiliations': 'Board_Affiliations',
			'school_types': 'School_Types',
			'schools': 'Schools',
			'classes': 'Classes',
			'sections': 'Sections',
			'gender': 'Gender',
			'blood_groups': 'Blood_Groups',
			'religion': 'Religion',
			'caste': 'Caste',
			'category': 'Category',
			'department': 'Department',
			'staff_type': 'Staff_Type',
			'mother_tongue': 'Mother_Tongue',
			'districts': 'Districts',
			'villages': 'Village_City',
			'village_city': 'Village_City',
		}
		const { collection } = await params
		const raw = collection
		const normalized = aliases[raw] || raw
		// Allow unauthenticated read for public lookup collections used in onboarding
		const publicLookups = new Set([
			'School_Types',
			'Board_Affiliations',
			'Board_Affiliation',
			'Districts',
			'Village_City',
			'Schools',
			'Classes',
			'Sections',
			'Staff', // Add Staff to public lookups
			'Students', // Allow read access for onboarding Aadhaar checks
			'Gender',
			'Blood_Groups',
			'Religion',
			'Caste',
			'Category',
			'Department',
			'Staff_Type',
			'Mother_Tongue',
			'Devices', // Add Devices to public lookups
		])
		if (!publicLookups.has(normalized) && !publicLookups.has(raw)) {
			await enforceRoles({ anyOf: ['admin', 'editor', 'viewer', 'Administrator'] })
		}
		// Try normalized first, then fallback to raw if different
		let data: any
		try {
			data = await directusGet(`/items/${normalized}${search}`)
		} catch (err) {
			if (normalized !== raw) {
				data = await directusGet(`/items/${raw}${search}`)
			} else {
				throw err
			}
		}
		return NextResponse.json(data)
	} catch (e: any) {
		const message = String(e?.message || '')
		const status = message.startsWith('Forbidden') ? 403 : message.includes('401') ? 401 : 500
		return NextResponse.json({ error: message }, { status })
	}
}

export async function POST(request: Request, { params }: { params: { collection: string } }) {
	const body = await request.json().catch(() => ({}))

	try {
		// Normalize common collection aliasing - same as GET
		const aliases: Record<string, string> = {
			'Board_Affiliation': 'Board_Affiliations',
			'board_affiliations': 'Board_Affiliations',
			'school_types': 'School_Types',
			'schools': 'Schools',
			'gender': 'Gender',
			'blood_groups': 'Blood_Groups',
			'religion': 'Religion',
			'category': 'Category',
			'department': 'Department',
			'staff_type': 'Staff_Type',
			'mother_tongue': 'Mother_Tongue',
			'districts': 'Districts',
			'villages': 'Village_City',
			'village_city': 'Village_City',
			'staff': 'Staff', // Add Staff collection mapping
		}
		const { collection: rawCollection } = await params
		const collection = aliases[rawCollection] || rawCollection

		// Check if this is a Staff collection request
		if (collection === 'Staff') {
			try {
				// Try to enforce roles for Staff collection
				await enforceRoles({ anyOf: ['admin', 'editor', 'Administrator'] })
			} catch (roleError) {
				// If role check fails, try with a more permissive check
				try {
					await enforceRoles({ anyOf: ['admin', 'Administrator'] })
				} catch (altRoleError) {
					// Return a clear error message
					return NextResponse.json({
						error: 'You need Administrator privileges to create staff records. Please contact your administrator if you believe this is an error.',
						details: 'Role check failed for both primary and fallback role checks.'
					}, { status: 403 })
				}
			}
		} else {
			// For other collections, use normal role checking
			await enforceRoles({ anyOf: ['admin', 'editor', 'Administrator'] })
		}

		const data = await directusPost(`/items/${collection}`, body)
		return NextResponse.json(data)
	} catch (e: any) {
		const msg = String(e?.message || '')
		const status = msg.startsWith('Forbidden') ? 403 : msg.includes('401') ? 401 : 500
		return NextResponse.json({ error: msg }, { status })
	}
}
