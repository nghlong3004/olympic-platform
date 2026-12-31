import { expect, it } from 'vitest'
import katex from 'katex'
import { papers } from '@/features/materials'
import { warmups } from './warmups'

it('provides renderable formulas and references both original papers for each subject', () => {
	for (const [subject, questions] of Object.entries(warmups)) {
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
