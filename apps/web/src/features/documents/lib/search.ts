import type { Source } from './source'

export type Match = { page: number; snippet: string }
// PDF text often includes line breaks in the middle of a sentence.
function normalize(text: string) {
	return text.normalize('NFC').replace(/\s+/g, ' ').trim()
}
export async function searchPages(
	source: Source,
	term: string,
	signal: AbortSignal,
	progress: (label: string, percent: number) => void,
) {
	const key = normalize(term).toLocaleLowerCase('vi')
	const matches: Match[] = []
	if (!key) return matches
	for (let page = 1; page <= source.count; page++) {
		signal.throwIfAborted()
		progress(
			`Tìm trong trang ${page}`,
			Math.round((100 * (page - 1)) / source.count),
		)
		const text = normalize(await source.read(page))
		signal.throwIfAborted()
		const start = text.toLocaleLowerCase('vi').indexOf(key)
		if (start === -1) continue
		const a = Math.max(0, start - 45)
		const b = start + key.length + 55
		matches.push({
			page,
			snippet:
				(a > 0 ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : ''),
		})
	}
	return matches
}
