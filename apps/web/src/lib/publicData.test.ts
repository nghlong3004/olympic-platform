import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	PublicDataError,
	fetchPublicJson,
	isHttpsUrl,
	isIsoDate,
	publicDataUrl,
} from './publicData'

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

describe('publicDataUrl', () => {
	it('respects root, subpath, and relative base URLs', () => {
		expect(publicDataUrl('warmups.json', '/')).toBe('/data/warmups.json')
		expect(publicDataUrl('/warmups.json', '/')).toBe('/data/warmups.json')
		expect(publicDataUrl('olympiad.json', '/olympic/')).toBe(
			'/olympic/data/olympiad.json',
		)
		expect(publicDataUrl('humg.json', '/olympic')).toBe(
			'/olympic/data/humg.json',
		)
		expect(publicDataUrl('humg.json', './')).toBe('./data/humg.json')
	})
})

describe('fetchPublicJson', () => {
	it('fetches, parses, and validates JSON from the resolved URL', async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			new Response(JSON.stringify({ ok: true }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' },
			}),
		)
		vi.stubGlobal('fetch', fetchMock)

		const result = await fetchPublicJson(
			'sample.json',
			(raw) => raw as { ok: boolean },
			{ baseUrl: '/sub/' },
		)
		expect(result).toEqual({ ok: true })
		expect(fetchMock).toHaveBeenCalledWith(
			'/sub/data/sample.json',
			expect.objectContaining({
				headers: { Accept: 'application/json' },
			}),
		)
	})

	it('classifies HTTP, malformed JSON, validation, and network errors', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(new Response('Not found', { status: 404 })),
		)
		await expect(
			fetchPublicJson('missing.json', (x) => x),
		).rejects.toMatchObject({
			name: 'PublicDataError',
			kind: 'http',
			status: 404,
		})

		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(
					new Response('<!doctype html><html></html>', { status: 200 }),
				),
		)
		await expect(
			fetchPublicJson('broken.json', (x) => x),
		).rejects.toMatchObject({
			name: 'PublicDataError',
			kind: 'json',
		})

		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValue(
					new Response(JSON.stringify({ bad: true }), { status: 200 }),
				),
		)
		await expect(
			fetchPublicJson('invalid.json', () => {
				throw new Error('bad shape')
			}),
		).rejects.toMatchObject({
			name: 'PublicDataError',
			kind: 'validation',
			message: 'bad shape',
		})

		vi.stubGlobal(
			'fetch',
			vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
		)
		await expect(
			fetchPublicJson('offline.json', (x) => x),
		).rejects.toBeInstanceOf(PublicDataError)
	})
})

describe('primitive validators', () => {
	it('validates ISO dates and HTTPS URLs', () => {
		expect(isIsoDate('2027-03-29')).toBe(true)
		expect(isIsoDate('2027-02-30')).toBe(false)
		expect(isIsoDate('29/03/2027')).toBe(false)
		expect(isHttpsUrl('https://humg.edu.vn/tin-tuc/test-1')).toBe(true)
		expect(isHttpsUrl('http://humg.edu.vn/tin-tuc/test-1')).toBe(false)
		expect(isHttpsUrl('javascript:alert(1)')).toBe(false)
	})
})
