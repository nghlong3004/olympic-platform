import { expect, it } from 'vitest'
import { readPublicDataJson } from '@/test/publicDataHandlers'
import { parseUniversityNews } from './news'

const rawNews = readPublicDataJson('humg.json')

it('links each editorial summary directly to one dated university article, newest first', () => {
	const news = parseUniversityNews(rawNews)
	const sources = news.map((item) => item.url)
	expect(new Set(sources).size).toBeGreaterThanOrEqual(11)
	expect(new Set(sources).size).toEqual(news.length)
	const dates = news.map((item) => item.date)
	expect(dates).toEqual([...dates].sort().reverse())
	for (const item of news) {
		expect(item.url).toMatch(
			/^https:\/\/humg\.edu\.vn\/tin-tuc\/[a-z0-9-]+-\d+$/,
		)
		expect(item.url.endsWith('-' + item.id)).toBe(true)
		expect(new Date(item.date).toISOString().slice(0, 10)).toBe(item.date)
		expect(item.summary.length).toBeGreaterThan(30)
	}
})

it('rejects malformed university news payloads', () => {
	expect(() => parseUniversityNews({})).toThrow()
	expect(() =>
		parseUniversityNews([
			{
				id: '1',
				date: 'invalid',
				subject: 'Toán học',
				title: 'Test',
				summary: 'Summary',
				url: 'https://humg.edu.vn/tin-tuc/test-1',
			},
		]),
	).toThrow()
	expect(() =>
		parseUniversityNews([
			{
				id: '1',
				date: '2026-04-11',
				subject: 'Toán học',
				title: 'Test',
				summary: 'Summary',
				url: 'http://humg.edu.vn/tin-tuc/test-1',
			},
		]),
	).toThrow()
})
