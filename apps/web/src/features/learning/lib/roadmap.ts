import type { LearningQuestion, PracticeSummary } from '@/generated/model'

export function progress(
	questions: Pick<LearningQuestion, 'kind' | 'state'>[],
) {
	const graded = questions.filter((q) => q.kind !== 'essay')
	return {
		total: graded.length,
		correct: graded.filter((q) => q.state === 'correct').length,
		essays: questions.length - graded.length,
	}
}

export function roadmap(sets: PracticeSummary[]) {
	const topics = new Map<string, PracticeSummary[]>()
	const questions = new Map<string, PracticeSummary['questions'][number]>()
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
