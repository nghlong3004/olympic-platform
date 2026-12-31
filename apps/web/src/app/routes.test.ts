import { describe, expect, it } from 'vitest'
import type { Role } from '@/generated/model'
import { canVisit, homeFor, routes, safeReturnTo } from './routes'

const roles: Role[] = [
	'student',
	'team_leader',
	'lecturer',
	'school_representative',
	'admin',
]
describe('workspace routing', () => {
	it('gives every role a single accessible start page', () => {
		expect(roles.map(homeFor)).toEqual([
			'/home',
			'/home',
			'/manage/contests',
			'/manage/claims',
			'/manage/overview',
		])
		for (const role of roles) {
			const route = routes.find(([path]) => path === homeFor(role))
			expect(route && canVisit(route[2], role)).toBe(true)
		}
		expect(new Set(routes.map(([path]) => path)).size).toBe(routes.length)
	})
	it.each([
		['/manage/admin', ['admin']],
		['/admin/users', ['admin']],
		['/manage/contests/$id/grade', ['lecturer']],
		['/manage/claims', ['school_representative', 'admin']],
		['/manage/appeals', ['lecturer', 'admin']],
		['/exam/$id', ['student', 'team_leader']],
		['/posts/new', ['student', 'team_leader']],
		['/account', roles],
	] as const)('limits %s to the relevant roles', (path, allowed) => {
		const route = routes.find(([url]) => url === path)
		if (!route) throw new Error(path)
		expect(canVisit(route[2], undefined)).toBe(false)
		expect(roles.filter((role) => canVisit(route[2], role))).toEqual(allowed)
	})
	it('preserves filters and allows only known local destinations after login', () => {
		for (const path of [
			'/practice/run/S1?resume=1',
			'/users/x-1?edit=1',
			'/home?search=%C4%91%E1%BB%81+thi&feed=study',
			'/manage/claims',
			'/admin/users',
		]) {
			expect(safeReturnTo(path)).toBe(path)
		}
		for (const path of [
			null,
			'',
			'/login',
			'/unknown',
			'/home/x',
			'/home/../bad',
			'//example.org',
			'/\\example.org',
			'/users/%2funsafe',
			'/users/..',
			'/users/a\nb',
			'https://example.org',
		]) {
			expect(safeReturnTo(path)).toBeUndefined()
		}
	})
})
