import type { Role } from '@/generated/model'

export const authRoutes = [
	['/login', 'login'],
	['/register', 'register'],
	['/forgot-password', 'forgot'],
] as const

export function authModeFor(path: string) {
	return authRoutes.find(([url]) => url === path)?.[1]
}

const learners = ['student', 'team_leader'] as const
type Access = 'public' | 'member' | readonly Role[]
type Feature =
	| 'documents'
	| 'university'
	| 'community'
	| 'learning'
	| 'honors'
	| 'overview'
	| 'directory'
	| 'lecturers'
	| 'account'

// Route patterns, feature ownership and UI access stay together. The API
// remains authoritative for roles and ownership of individual resources.
export const routes = [
	['/documents', 'documents', 'public'],
	['/humg', 'university', 'public'],
	['/home', 'community', 'public'],
	['/posts/new', 'community', learners],
	['/posts/$id', 'community', 'public'],
	['/users/$id', 'community', 'public'],
	['/notifications', 'community', 'member'],
	['/practice', 'learning', 'public'],
	['/practice/run/$id', 'learning', learners],
	['/sets/$id', 'learning', 'public'],
	['/contests', 'learning', 'public'],
	['/contests/$id', 'learning', 'public'],
	['/exam/$id', 'learning', learners],
	['/results/$id', 'learning', 'public'],
	['/honors', 'honors', 'public'],
	['/honors/ranking', 'honors', 'public'],
	['/honors/$id', 'honors', 'public'],
	['/teams', 'honors', 'public'],
	['/teams/$id', 'honors', 'public'],
	['/claims', 'honors', learners],
	['/collection', 'honors', learners],
	['/points', 'honors', learners],
	['/account', 'account', 'member'],
	['/admin/users', 'directory', ['admin']],
	['/manage/overview', 'overview', ['admin']],
	['/manage/admin', 'directory', ['admin']],
	['/manage/lecturers', 'lecturers', ['admin']],
	['/manage/reports', 'community', ['admin']],
	['/manage/teams', 'community', ['admin']],
	['/manage/claims', 'honors', ['admin', 'school_representative']],
	['/manage/appeals', 'learning', ['admin', 'lecturer']],
	['/manage/contests', 'learning', ['lecturer']],
	['/manage/contests/$id/grade', 'learning', ['lecturer']],
] as const satisfies ReadonlyArray<readonly [string, Feature, Access]>

export type WorkspaceRoute = (typeof routes)[number]
const home = {
	student: '/home',
	team_leader: '/home',
	lecturer: '/manage/contests',
	school_representative: '/manage/claims',
	admin: '/manage/overview',
} as const satisfies Record<Role, WorkspaceRoute[0]>

export function homeFor(role: Role) {
	return home[role]
}

export function canVisit(access: Access, role: Role | undefined) {
	return (
		access === 'public' ||
		Boolean(role && (access === 'member' || access.includes(role)))
	)
}

const paths = routes.map(([pattern]) => pattern.split('/'))
export function safeReturnTo(value: string | null) {
	if (!value || /[\s\\#]/.test(value)) return
	const parts = value.split('?', 1)[0].split('/')
	const matches = paths.some(
		(path) =>
			path.length === parts.length &&
			path.every((part, index) =>
				part === '$id' ? /^[\w-]+$/.test(parts[index]) : part === parts[index],
			),
	)
	return matches ? value : undefined
}
