import { expect, it } from 'vitest'
import { parseQuestions } from './parseQuestions'
it('keeps Vietnamese prompts, inline choices, multiple lines and question boundaries', () => {
	expect(
		parseQuestions(
			'Câu 1. Tính 1+1? A. 1 B. 2 C. 3 D. 4\r\nCâu 2: Nêu định nghĩa.\nCho ví dụ.',
		).items,
	).toEqual([
		{ text: 'Tính 1+1?', choices: ['1', '2', '3', '4'] },
		{ text: 'Nêu định nghĩa.\nCho ví dụ.', choices: [] },
	])
})
it('does not assume an answer or drop ambiguous options', () => {
	const source = 'What is A. B?\nC. first\nD. last'
	expect(parseQuestions(source).items).toEqual([{ text: source, choices: [] }])
	expect(parseQuestions(' ').items).toEqual([])
})

it('keeps a page heading for reference without appending it to the previous answer', () => {
	expect(
		parseQuestions(
			'Đề thi 2026\nCâu 1: Tổng? A. 2 B. 3\n\nĐề thi 2026\nQuestion 2. Why?',
		),
	).toEqual({
		heading: 'Đề thi 2026',
		items: [
			{ text: 'Tổng?', choices: ['2', '3'] },
			{ text: 'Why?', choices: [] },
		],
	})
})
