import { useState } from 'react'
import { toast } from 'sonner'
import { guides, papers, type Guide } from '@/features/materials'
import { subjects, type Viewer } from './shared'
function normalize(text: string) {
	return text
		.toLocaleLowerCase('vi')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replaceAll('đ', 'd')
		.trim()
}
export function matchPapers(subject: string, term: string) {
	const query = normalize(term).split(/\s+/)
	return papers.filter((p) => {
		const text = normalize(
			'Đề thi Olympic Toán sinh viên 2026 ' +
				subjects[p.subject] +
				' ' +
				p.title,
		)
		return (
			(!subject || p.subject === subject) &&
			query.every((word) =>
				word === 'a' || word === 'b'
					? word === p.group.toLowerCase()
					: text.includes(word),
			)
		)
	})
}
export function matchGuides(subject: string, term: string) {
	const query = normalize(term)
	return guides.filter(
		(g) =>
			(!subject || g.subject === subject) &&
			normalize(
				[
					subjects[g.subject],
					g.title,
					g.topic,
					g.goal,
					g.formula,
					...g.method,
				].join(' '),
			).includes(query),
	)
}

export function useBookmarks(user: Viewer) {
	const key = 'olympic-guides:' + user?.id
	const [saved, setSaved] = useState(() => {
		try {
			const ids: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
			return new Set(
				guides
					.filter((g) => Array.isArray(ids) && ids.includes(g.id))
					.map((g) => g.id),
			)
		} catch {
			return new Set<string>()
		}
	})
	return {
		has: (guide: Guide) => saved.has(guide.id),
		toggle(guide: Guide) {
			const next = new Set(saved)
			if (!next.delete(guide.id)) next.add(guide.id)
			try {
				localStorage.setItem(key, JSON.stringify([...next]))
				setSaved(next)
				toast.success(
					next.has(guide.id)
						? 'Đã lưu chuyên đề trên trình duyệt này.'
						: 'Đã bỏ lưu chuyên đề.',
				)
			} catch {
				toast.error('Không thể lưu trên trình duyệt này. Bạn có thể tải PDF.')
			}
		},
	}
}
