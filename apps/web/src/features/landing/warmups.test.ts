import katex from 'katex'
import { expect, it } from 'vitest'
import { papers } from '@/features/materials'
import { readPublicDataJson } from '@/test/publicDataHandlers'
import { parseWarmups } from './warmups'

const rawWarmups = readPublicDataJson('warmups.json')

it('provides valid renderable formulas and references both original papers for each subject', () => {
	const warmups = parseWarmups(rawWarmups)
	for (const [subject, questions] of Object.entries(warmups)) {
		expect(questions).toHaveLength(8)
		const groups = new Set<string>()
		for (const q of questions) {
			expect(katex.renderToString(q.formula, { throwOnError: true })).toContain(
				'<math',
			)
			expect(new Set(q.answers).size).toBe(3)
			expect(q.answers[q.correct]).toBeTruthy()
			const paper = papers.find(
				(p) => p.subject === subject && p.group === q.source[0],
			)
			expect(paper).toBeDefined()
			groups.add(q.source[0])
		}
		expect(groups).toEqual(new Set(['A', 'B']))
	}
})

it('rejects malformed warmups payloads', () => {
	expect(() => parseWarmups(null)).toThrow()
	expect(() => parseWarmups({ ALG: [] })).toThrow()
	expect(() =>
		parseWarmups({
			ALG: [{ source: 'A.1', page: 3 }],
			CAL: [],
		}),
	).toThrow()
})
