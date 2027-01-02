// Runtime loader and lightweight validation for public 2026 warmup exercises.
// Source file: apps/web/public/data/warmups.json (replaceable with an API endpoint later).
import { useQuery } from '@tanstack/react-query'
import {
	fetchPublicJson,
	isNonEmptyString,
	isRecord,
	publicDataQueryOptions,
} from '@/lib/publicData'

export type WarmupSubject = 'ALG' | 'CAL'

export type Warmup = {
	source: string
	page: 1 | 2
	formula: string
	question: string
	answers: [string, string, string]
	correct: 0 | 1 | 2
	hint: string
	solution: string
}

export type WarmupsBySubject = Record<WarmupSubject, Warmup[]>

export const warmupsQueryKey = ['public-data', 'warmups'] as const

function parseWarmupItem(raw: unknown, label: string): Warmup {
	if (!isRecord(raw)) {
		throw new Error(`Invalid warmup record at ${label}`)
	}
	const { source, page, formula, question, answers, correct, hint, solution } =
		raw
	if (!isNonEmptyString(source)) {
		throw new Error(`Invalid warmup source at ${label}`)
	}
	if (page !== 1 && page !== 2) {
		throw new Error(`Invalid warmup page at ${label}`)
	}
	if (!isNonEmptyString(formula)) {
		throw new Error(`Invalid warmup formula at ${label}`)
	}
	if (!isNonEmptyString(question)) {
		throw new Error(`Invalid warmup question at ${label}`)
	}
	if (
		!Array.isArray(answers) ||
		answers.length !== 3 ||
		!answers.every(isNonEmptyString)
	) {
		throw new Error(`Invalid warmup answers at ${label}`)
	}
	if (correct !== 0 && correct !== 1 && correct !== 2) {
		throw new Error(`Invalid warmup correct index at ${label}`)
	}
	if (!isNonEmptyString(hint) || !isNonEmptyString(solution)) {
		throw new Error(`Invalid warmup explanation at ${label}`)
	}
	return {
		source,
		page,
		formula,
		question,
		answers: [answers[0], answers[1], answers[2]],
		correct,
		hint,
		solution,
	}
}

export function parseWarmups(raw: unknown): WarmupsBySubject {
	if (!isRecord(raw)) {
		throw new Error('Warmups dataset must be an object keyed by subject')
	}
	if (!Array.isArray(raw.ALG) || !Array.isArray(raw.CAL)) {
		throw new Error('Warmups dataset must provide ALG and CAL arrays')
	}
	return {
		ALG: raw.ALG.map((item, i) => parseWarmupItem(item, `ALG[${i}]`)),
		CAL: raw.CAL.map((item, i) => parseWarmupItem(item, `CAL[${i}]`)),
	}
}

export function fetchWarmups(signal?: AbortSignal): Promise<WarmupsBySubject> {
	return fetchPublicJson('warmups.json', parseWarmups, { signal })
}

export function useWarmups() {
	return useQuery({
		queryKey: warmupsQueryKey,
		queryFn: ({ signal }) => fetchWarmups(signal),
		...publicDataQueryOptions,
	})
}
