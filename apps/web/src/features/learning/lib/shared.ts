import { getGetDailyPracticeQueryKey } from '@/generated/olympic'
import {
	type QueryClient,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { recentList } from '@/lib/query'
import { api } from '@/lib/api'
import type { User } from '../../identity'
export type Viewer = User | null
export const subjects: Record<string, string> = {
	ALG: 'Đại số tuyến tính',
	CAL: 'Giải tích',
	ENG: 'Tiếng Anh',
}
export const kinds: Record<string, string> = {
	choice: 'Trắc nghiệm',
	number: 'Câu số',
	essay: 'Tự luận',
}
export const levels = ['Khoa', 'Trường', 'Liên trường', 'Toàn quốc', 'Quốc tế']
export const student = (user: Viewer) =>
	user?.role === 'student' || user?.role === 'team_leader'
export const login = (path: string) =>
	`/login?returnTo=${encodeURIComponent(path)}`
export const format = (s: string) =>
	new Intl.DateTimeFormat('vi-VN', {
		timeZone: 'Asia/Ho_Chi_Minh',
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	}).format(new Date(s))
export function countdown(ms: number) {
	const seconds = Math.max(0, Math.ceil(ms / 1000))
	return [
		Math.floor(seconds / 3600),
		Math.floor(seconds / 60) % 60,
		seconds % 60,
	]
		.map((v) => String(v).padStart(2, '0'))
		.join(':')
}
export function useNow(server: string) {
	const [clock, setClock] = useState({ server, elapsed: 0 })
	useEffect(() => {
		const start = Date.now()
		const timer = setInterval(
			() => setClock({ server, elapsed: Date.now() - start }),
			500,
		)
		return () => clearInterval(timer)
	}, [server])
	return Date.parse(server) + (server === clock.server ? clock.elapsed : 0)
}
export function useLoad<T>(url: string, user?: Viewer) {
	return useQuery({
		queryKey:
			url.startsWith('/sets/') || url.startsWith('/practice/round?')
				? ['learning', 'practice', url, user?.id]
				: ['learning', url, user?.id],
		...(url === '/practice/catalog' || url.startsWith('/posts?')
			? recentList
			: {}),
		queryFn: () => api.get<T>(url),
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: 1,
	})
}
// Keep the active exercise stable and refresh its dependents on the next visit.
export function invalidateProgress(client: QueryClient) {
	for (const queryKey of [
		getGetDailyPracticeQueryKey(),
		['learning', '/practice/catalog'],
		['learning', 'practice'],
		['community'],
		['honors'],
	]) {
		void client.invalidateQueries({ queryKey, refetchType: 'none' })
	}
}

export function useCommand() {
	const client = useQueryClient()
	return useMutation({
		mutationFn: ({
			url,
			body,
			key,
		}: {
			url: string
			body?: unknown
			key?: string
		}) => api.post<{ id: string }>(url, body ?? {}, key ?? crypto.randomUUID()),
		onSuccess: (_, { url }) => {
			if (url === '/sets' || url.endsWith('/publish'))
				invalidateProgress(client)
			if (url.startsWith('/exams/') && url.endsWith('/start')) return
			if (url.startsWith('/sets/'))
				return Promise.all([
					client.invalidateQueries({
						queryKey: ['learning', '/practice/catalog'],
					}),
					client.invalidateQueries({ queryKey: ['learning', 'practice', url] }),
				])
			return client.invalidateQueries({ queryKey: ['learning'] })
		},
	})
}
export function validNumber(input: string) {
	return (
		/^[+-]?(\d+([.,]\d*)?|[.,]\d+)([eE][+-]?\d+)?$/.test(input.trim()) &&
		Number.isFinite(Number(input.replace(',', '.')))
	)
}
