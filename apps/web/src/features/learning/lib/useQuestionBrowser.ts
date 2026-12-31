import { useEffect, useState } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { getQuestionPage } from '@/generated/olympic'

type Filters = {
	subject: string
	pending?: boolean
	recent?: string[]
	available?: boolean
	enabled?: boolean
}
export function useQuestionBrowser({
	subject,
	pending = false,
	recent = [],
	available = false,
	enabled = true,
}: Filters) {
	const [term, search] = useState('')
	const [debounced, apply] = useState('')
	const text = term.trim()
	useEffect(() => {
		if (!text) {
			apply('')
			return
		}
		const timer = setTimeout(() => apply(text), 250)
		return () => clearTimeout(timer)
	}, [text])
	const params = {
		subject:
			subject === 'ALG' || subject === 'CAL' || subject === 'ENG'
				? subject
				: undefined,
		search: debounced || undefined,
		pending,
		available,
		recent: recent.join(',') || undefined,
	} as const
	const query = useInfiniteQuery({
		queryKey: ['learning', 'bank', params],
		initialPageParam: 1,
		enabled: enabled && debounced === text,
		queryFn: ({ pageParam, signal }) =>
			getQuestionPage({ ...params, page: pageParam }, signal),
		getNextPageParam: (last, pages) =>
			last.total > pages.length * last.size ? pages.length + 1 : undefined,
		refetchOnWindowFocus: false,
		retry: 1,
	})
	const first = query.data?.pages[0]
	const loading = query.isPending || debounced !== text
	const questions = loading
		? []
		: (query.data?.pages.flatMap((p) => p.questions) ?? [])
	return {
		term,
		search,
		questions,
		loading,
		query,
		total: first?.total ?? 0,
		pending: first?.pending,
	}
}
