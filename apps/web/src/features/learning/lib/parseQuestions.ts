export interface QuestionText {
	text: string
	choices: string[]
}

function parseOne(text: string): QuestionText {
	const options = Array.from(text.matchAll(/(?:^|\s)([A-F])[.)]\s+/g))
	const fallback = { text, choices: [] }
	if (options.length < 2 || options.some((m, i) => m[1] !== 'ABCDEF'[i]))
		return fallback
	const prompt = text.slice(0, options[0].index).trim()
	const choices = options.map((m, i) =>
		text.slice(m.index + m[0].length, options[i + 1]?.index).trim(),
	)
	if (!prompt || choices.some((value) => !value || value.length > 1000))
		return fallback
	return { text: prompt, choices }
}

// Keep unnumbered documents intact. A repeated page title is not a question
// or part of the preceding choice. Keep it available to the reviewer.
export function parseQuestions(raw: string) {
	const text = raw.replace(/\r\n?/g, '\n').trim()
	const sections = text.split(
		/^[ \t]*(?:Câu|Question)[ \t]+\d{1,4}[ \t]*[.):–-][ \t]*/imu,
	)
	const heading = sections.length > 1 ? (sections.shift()?.trim() ?? '') : ''
	const items = sections
		.map((section, i) => {
			let content = section.trim()
			if (
				heading &&
				i + 1 < sections.length &&
				content.endsWith(`\n${heading}`)
			) {
				content = content.slice(0, -heading.length).trim()
			}
			return content
		})
		.filter(Boolean)
		.map(parseOne)
	return { heading, items }
}
