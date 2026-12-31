export const fileLimit = 25 * 1024 * 1024
export const pageLimit = 300
export const scanLimit = 10
export const accept = 'application/pdf,image/jpeg,image/png,image/webp'
export function pageNumbers(raw: string, total: number): number[] {
	const pages = new Set<number>()
	const rangeError =
		total === 1
			? 'Tài liệu chỉ có 1 trang. Nhập 1 hoặc để trống.'
			: `Nhập trang từ 1 đến ${total}, ví dụ 1-${Math.min(3, total)}.`
	if (
		!Number.isInteger(total) ||
		total < 1 ||
		total > pageLimit ||
		raw.length > 1400
	)
		throw new Error(rangeError)
	for (const section of raw.split(',')) {
		const match = /^\s*(\d{1,3})\s*(?:[-–]\s*(\d{1,3}))?\s*$/.exec(section)
		if (!match) throw new Error(rangeError)
		const a = Number(match[1])
		const b = match[2] ? Number(match[2]) : a
		if (a < 1 || b > total || a > b) throw new Error(rangeError)
		for (let n = a; n <= b; n++) pages.add(n)
	}
	return Array.from(pages)
}

export function outputName(name: string, suffix: string) {
	return (
		(name
			.replace(/\.[^.]+$/, '')
			.replace(/[<>:"/\\|?*]/g, '-')
			.trim()
			.slice(0, 80) || 'tai-lieu') +
		'-' +
		suffix
	)
}

export function download(blob: Blob, name: string) {
	const url = URL.createObjectURL(blob)
	const a = document.createElement('a')
	a.href = url
	a.download = name
	a.click()
	setTimeout(() => URL.revokeObjectURL(url), 30000)
}

export async function detectFile(file: File) {
	if (!file.size) throw new Error('Tệp trống. Hãy chọn tệp khác.')
	if (file.size > fileLimit)
		throw new Error('Tệp vượt quá 25 MB. Hãy chọn tệp nhỏ hơn.')
	const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
	const starts = (...values: number[]) => values.every((v, i) => bytes[i] === v)
	const header = String.fromCharCode(...bytes)
	if (header.startsWith('%PDF-')) return 'application/pdf'
	if (starts(0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10)) return 'image/png'
	if (starts(255, 216, 255)) return 'image/jpeg'
	if (header.startsWith('RIFF') && header.slice(8) === 'WEBP')
		return 'image/webp'
	throw new Error('Tệp không đúng định dạng. Hãy chọn PDF, JPG, PNG hoặc WebP.')
}
