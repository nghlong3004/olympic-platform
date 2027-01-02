// Runtime loader for intentionally public static JSON datasets in public/data/.
// Replace individual feature fetchers with API calls when backend endpoints exist.

export type PublicDataErrorKind = 'network' | 'http' | 'json' | 'validation'

export class PublicDataError extends Error {
	readonly kind: PublicDataErrorKind
	readonly status?: number

	constructor(kind: PublicDataErrorKind, message: string, status?: number) {
		super(message)
		this.name = 'PublicDataError'
		this.kind = kind
		this.status = status
	}
}

export const publicDataQueryOptions = {
	staleTime: 60_000,
	gcTime: 5 * 60_000,
	retry: false,
} as const

export function publicDataUrl(
	fileName: string,
	baseUrl: string = import.meta.env.BASE_URL ?? '/',
): string {
	const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
	const normalizedFile = fileName.replace(/^\/+/, '')
	return `${normalizedBase}data/${normalizedFile}`
}

export async function fetchPublicJson<T>(
	fileName: string,
	validate: (raw: unknown) => T,
	options?: { signal?: AbortSignal; baseUrl?: string },
): Promise<T> {
	const url = publicDataUrl(fileName, options?.baseUrl)
	let response: Response
	try {
		response = await fetch(url, {
			headers: { Accept: 'application/json' },
			signal: options?.signal,
		})
	} catch (error) {
		if (error instanceof DOMException && error.name === 'AbortError') {
			throw error
		}
		throw new PublicDataError(
			'network',
			`Unable to fetch ${fileName}: ${error instanceof Error ? error.message : 'network error'}`,
		)
	}

	if (!response.ok) {
		throw new PublicDataError(
			'http',
			`Failed to load ${fileName} (HTTP ${response.status})`,
			response.status,
		)
	}

	let raw: unknown
	try {
		raw = await response.json()
	} catch {
		throw new PublicDataError('json', `Malformed JSON response in ${fileName}`)
	}

	try {
		return validate(raw)
	} catch (error) {
		throw new PublicDataError(
			'validation',
			error instanceof Error
				? error.message
				: `Invalid data schema in ${fileName}`,
		)
	}
}

export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isNonEmptyString(value: unknown): value is string {
	return typeof value === 'string' && value.trim().length > 0
}

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDate(value: unknown): value is string {
	if (typeof value !== 'string' || !isoDatePattern.test(value)) return false
	const parsed = new Date(`${value}T00:00:00Z`)
	return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function isHttpsUrl(value: unknown): value is string {
	if (typeof value !== 'string') return false
	try {
		const parsed = new URL(value)
		return parsed.protocol === 'https:'
	} catch {
		return false
	}
}
