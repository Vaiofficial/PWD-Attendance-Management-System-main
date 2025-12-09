import { directusGet } from '@/lib/directus/client'

export type RoleCheck = {
	anyOf?: string[]
	allOf?: string[]
}

export async function getCurrentUserWithRoles(): Promise<any> {
	// Request both plural and singular role relations
	const me = await directusGet<any>(`/users/me?fields=*,roles.*,role.*`)
	return me?.data || me
}

export async function enforceRoles(check: RoleCheck) {
	const me = await getCurrentUserWithRoles()

	// Support either roles[] or role {}
	const pluralRoles = Array.isArray(me?.roles) ? me.roles : []
	const singleRole = me?.role ? [me.role] : []
	const merged = [...pluralRoles, ...singleRole]
	const roles: string[] = merged.map((r: any) => r?.name || r?.id).filter(Boolean)

	if (check.anyOf && !check.anyOf.some((r) => roles.includes(r))) {
		throw new Error(`Forbidden: missing required role. Required: ${check.anyOf.join(', ')}, Available: ${roles.join(', ')}`)
	}
	if (check.allOf && !check.allOf.every((r) => roles.includes(r))) {
		throw new Error(`Forbidden: missing required roles. Required: ${check.allOf.join(', ')}, Available: ${roles.join(', ')}`)
	}

	return me
}
