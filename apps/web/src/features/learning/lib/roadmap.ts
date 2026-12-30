import type { LearningQuestion, PracticeSet } from '@/generated/model'

export function progress(questions: LearningQuestion[]) {
	const graded = questions.filter((q) => q.kind !== 'essay')
	return {
		total: graded.length,
		correct: graded.filter((q) => q.state === 'correct').length,
		essays: questions.length - graded.length,
	}
}

export function roadmap(sets: PracticeSet[]) {
	const topics = new Map<string, PracticeSet[]>()
	const questions = new Map<string, LearningQuestion>()
	for (const set of sets) {
		const group = topics.get(set.topic) ?? []
		group.push(set)
		topics.set(set.topic, group)
		for (const q of set.questions) questions.set(q.id, q)
	}
	return {
		topics: [...topics],
		...progress([...questions.values()]),
		next: [...topics.values()]
			.flat()
			.find((s) =>
				s.questions.some((q) => q.kind !== 'essay' && q.state !== 'correct'),
			),
	}
}

export function filterMistakes(
	items: LearningQuestion[],
	subject: string,
	topic: string,
	term: string,
) {
	return items.filter(
		(q) =>
			(!subject || q.subject === subject) &&
			(!topic || q.topic === topic) &&
			q.text.toLocaleLowerCase('vi').includes(term),
	)
}

export function quickQuestions(sets: PracticeSet[], limit: 5 | 10) {
	const items = new Map<string, LearningQuestion>()
	for (const { questions } of sets) {
		for (const q of questions)
			if (!q.reserved && q.kind !== 'essay') items.set(q.id, q)
	}
	const priority = (q: LearningQuestion) =>
		q.state === 'wrong' ? 0 : q.state === 'correct' ? 2 : 1
	return [...items.values()]
		.sort((a, b) => priority(a) - priority(b))
		.slice(0, limit)
}
