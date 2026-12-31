import { expect, it } from 'vitest'
import { findGuide, guidePath, guides, mathSamples } from './index'

it('uses each sourced public exercise exactly once under the correct subject', () => {
	for (const [subject, name] of [
		['ALG', 'Đại số tuyến tính'],
		['CAL', 'Giải tích'],
	] as const) {
		const questions = guides
			.filter((g) => g.subject === subject)
			.flatMap((g) => g.questions)
		expect(new Set(questions)).toEqual(new Set(mathSamples[name]))
		expect(questions).toHaveLength(mathSamples[name].length)
	}
})
it('distinguishes default practice, a handout alone and an explicit shared set', () => {
	const guide = guides[0]
	for (const set of [undefined, '', 'a&b=3']) {
		const params = new URL(guidePath(guide, set), 'https://example.org')
			.searchParams
		expect(findGuide(params.get('guide'))).toBe(guide)
		expect(params.get('set')).toBe(set ?? null)
	}
	expect(findGuide('../ma-tran')).toBeUndefined()
})
