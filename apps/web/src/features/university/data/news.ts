// Runtime loader and lightweight validation for public HUMG editorial news.
// Source file: apps/web/public/data/humg.json (replaceable with an API endpoint later).
import { useQuery } from '@tanstack/react-query'
import {
	fetchPublicJson,
	isHttpsUrl,
	isIsoDate,
	isNonEmptyString,
	isRecord,
	publicDataQueryOptions,
} from '@/lib/publicData'

export type UniversityNewsItem = {
	id: string
	date: string
	subject: string
	title: string
	summary: string
	url: string
}

export const universityNewsQueryKey = ['public-data', 'humg-news'] as const

function parseNewsItem(raw: unknown, index: number): UniversityNewsItem {
	if (!isRecord(raw)) {
		throw new Error(`Invalid university news record at [${index}]`)
	}
	const { id, date, subject, title, summary, url } = raw
	if (
		!isNonEmptyString(id) ||
		!isNonEmptyString(subject) ||
		!isNonEmptyString(title) ||
		!isNonEmptyString(summary)
	) {
		throw new Error(`Missing required university news fields at [${index}]`)
	}
	if (!isIsoDate(date)) {
		throw new Error(`Invalid university news date at [${index}]`)
	}
	if (!isHttpsUrl(url)) {
		throw new Error(`Invalid university news URL at [${index}]`)
	}
	return { id, date, subject, title, summary, url }
}

export function parseUniversityNews(raw: unknown): UniversityNewsItem[] {
	if (!Array.isArray(raw)) {
		throw new Error('University news dataset must be an array')
	}
	return raw.map((item, index) => parseNewsItem(item, index))
}

export function fetchUniversityNews(
	signal?: AbortSignal,
): Promise<UniversityNewsItem[]> {
	return fetchPublicJson('humg.json', parseUniversityNews, { signal })
}

export function useUniversityNews() {
	return useQuery({
		queryKey: universityNewsQueryKey,
		queryFn: ({ signal }) => fetchUniversityNews(signal),
		...publicDataQueryOptions,
	})
}
