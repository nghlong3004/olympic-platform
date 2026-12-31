import { expect, it } from 'vitest'
import { pageNumbers, detectFile, outputName } from './pages'
it('keeps the requested order and omits duplicate pages', () => {
	expect(pageNumbers('3, 1 – 2, 2,  5-6 ', 6)).toEqual([3, 1, 2, 5, 6])
	expect(outputName('Đề ôn tập.pdf', 'trang-2.pdf')).toBe(
		'Đề ôn tập-trang-2.pdf',
	)
})
it('rejects malformed or out of bounds ranges before doing any work', () => {
	for (const s of [
		'',
		'1,',
		'2-1',
		'1.5',
		'-1',
		'0',
		'1-7',
		'1-1-1',
		'2e2',
		'999999',
		'1 2',
	])
		expect(() => pageNumbers(s, 6)).toThrow()
})
it('identifies by signature, independent of filename or client MIME', async () => {
	await expect(detectFile(new File(['%PDF-1.7'], 'doc'))).resolves.toEqual(
		'application/pdf',
	)
	await expect(
		detectFile(new File(['<svg/>'], 'doc.pdf', { type: 'application/pdf' })),
	).rejects.toThrow('định dạng')
	await expect(detectFile(new File([], 'doc'))).rejects.toThrow('trống')
})

it('limits file size before reading any bytes and accepts supported image signatures', async () => {
	const bytes = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])
	const png = new File([bytes], 'scan')
	await expect(detectFile(png)).resolves.toBe('image/png')
	await expect(
		detectFile(new File([new Uint8Array([255, 216, 255])], 'photo')),
	).resolves.toBe('image/jpeg')
	await expect(detectFile(new File(['RIFF0000WEBP'], 'photo'))).resolves.toBe(
		'image/webp',
	)
	Object.defineProperty(png, 'size', { value: 25 * 1024 * 1024 + 1 })
	await expect(detectFile(png)).rejects.toThrow('25 MB')
})
