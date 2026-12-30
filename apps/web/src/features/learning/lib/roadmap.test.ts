import { expect, it } from 'vitest'
import type { LearningQuestion, PracticeSet } from '@/generated/model'
import { filterMistakes, roadmap, quickQuestions } from './roadmap'

const done: LearningQuestion = {
	id: '1',
	subject: 'ALG',
	topic: 'A',
	kind: 'choice',
	text: 'Ma trận',
	state: 'correct',
	options: [],
}
const next = { ...done, id: '2', state: 'wrong' }
const essay = { ...done, id: '3', kind: 'essay', state: '' }
const first: PracticeSet = {
	id: 'a',
	name: 'A',
	goal: '',
	source: '',
	subject: 'ALG',
	topic: 'A',
	saved: true,
	minutes: 10,
	questions: [done, essay],
}
it('groups sets in library order and counts unique graded questions', () => {
	const second = { ...first, id: 'b', topic: 'B', questions: [done, next] }
	const path = roadmap([first, second, { ...first, id: 'c' }])
	expect(
		path.topics.map(([topic, sets]) => [topic, sets.map((s) => s.id)]),
	).toEqual([
		['A', ['a', 'c']],
		['B', ['b']],
	])
	expect(path).toMatchObject({ total: 2, correct: 1, essays: 1, next: second })
	expect(roadmap([first]).next).toBeUndefined()
	expect(roadmap([])).toMatchObject({ total: 0, topics: [] })
})
it('keeps the selected mistakes when starting practice', () => {
	const items = [
		next,
		{ ...next, id: '4', subject: 'CAL' },
		{ ...next, id: '5', topic: 'B' },
	]
	expect(filterMistakes(items, 'ALG', 'A', 'ma trận')).toEqual([next])
	expect(filterMistakes(items, '', '', '')).toEqual(items)
})
it('prioritizes missed questions and skips duplicate, essay and reserved questions', () => {
	const fresh = { ...next, id: '4', state: '' }
	const extra = {
		...first,
		questions: [done, next, fresh, { ...fresh, id: '5', reserved: true }],
	}
	expect(quickQuestions([first, extra], 5)).toEqual([next, fresh, done])
	expect(
		quickQuestions(
			[
				{
					...first,
					questions: Array.from({ length: 12 }, (_, i) => ({
						...fresh,
						id: String(i),
					})),
				},
			],
			10,
		),
	).toHaveLength(10)
})
