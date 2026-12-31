import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation } from '@tanstack/react-router'
import { recentList } from '@/lib/query'
import type { User } from '@/features/identity'
import { api } from '@/lib/api'

export type Viewer = { user: User | null }
export const student = (user: User | null) =>
	user?.role === 'student' || user?.role === 'team_leader'
export const subjects: Record<string, string> = {
	ALG: 'Đại số tuyến tính',
	CAL: 'Giải tích',
	ENG: 'Tiếng Anh',
}
export function rank(value: number) {
	const index = [1000, 1200, 1400, 1600, 1900, 2200, 2500].filter(
		(x) => value >= x,
	).length
	return [
		'Bronze',
		'Silver',
		'Gold',
		'Platinum',
		'Diamond',
		'Master',
		'Grandmaster',
		'Legend',
	][index]
}
export function date(value: string) {
	return new Date(value).toLocaleString('vi-VN', {
		timeZone: 'Asia/Ho_Chi_Minh',
		hour: '2-digit',
		minute: '2-digit',
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
	})
}
export function param(name: string) {
	return new URLSearchParams(location.search).get(name) || ''
}
export function useFilters() {
	const { pathname, searchStr } = useLocation()
	const params = new URLSearchParams(searchStr)
	function filter(values: Record<string, string>) {
		const query = new URLSearchParams(searchStr)
		for (const [name, value] of Object.entries(values))
			if (value) query.set(name, value)
			else query.delete(name)
		return `${pathname}?${query}`
	}
	return { param: (key: string) => params.get(key) || '', filter }
}
export function login(to = location.pathname + location.search) {
	return `/login?returnTo=${encodeURIComponent(to)}`
}
export function useRead<T>(url: string, user: User | null, enabled = true) {
	return useQuery({
		queryKey: ['community', user?.id, url],
		...(/^\/(posts\?|profiles\/|community-sidebar\?)/.test(url)
			? recentList
			: {}),
		queryFn: () => api.get<T>(url),
		enabled,
	})
}
export function useRefresh() {
	const client = useQueryClient()
	return () => client.invalidateQueries({ queryKey: ['community'] })
}
export function length(min: number, max: number) {
	return (value: string) => {
		const n = Array.from(value.trim()).length
		return (n >= min && n <= max) || `Vui lòng nhập từ ${min} đến ${max} ký tự.`
	}
}

// Feed activity only affects posts, including the saved reading list.
export function useRefreshPosts() {
	const client = useQueryClient()
	return () =>
		client.invalidateQueries({
			predicate: ({ queryKey: [scope, resource, url] }) =>
				(scope === 'community' &&
					typeof url === 'string' &&
					url.startsWith('/posts')) ||
				(scope === 'learning' &&
					typeof resource === 'string' &&
					resource.startsWith('/posts?')),
		})
}
