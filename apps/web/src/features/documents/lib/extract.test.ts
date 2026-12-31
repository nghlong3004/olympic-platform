import { expect, it, vi } from 'vitest'
import { extract, interruptible } from './extract'
import { searchPages } from './search'
import type { Source } from './source'

function sample(pages: string[]): Source {
	return {
		file: new File(['%PDF-1.7'], 'test.pdf'),
		count: pages.length,
		kind: 'pdf',
		read: async (n) => pages[n - 1],
		paint: vi.fn(async () => {
			throw new Error('OCR must not start for a text page')
		}),
		close: vi.fn(),
	}
}
it('uses selectable text in the chosen order and reports empty pages', async () => {
	const source = sample(['First', ' ', 'Thứ ba'])
	const signal = new AbortController().signal
	const progress = vi.fn()
	await expect(
		extract(source, [3, 2, 1], 'text', 0, signal, progress),
	).resolves.toEqual({ text: 'Thứ ba\n\nFirst', scans: 0, missed: [2] })
	await expect(
		extract(source, [3, 1], 'auto', 0, signal, progress),
	).resolves.toEqual({ text: 'Thứ ba\n\nFirst', scans: 0, missed: [] })
	expect(progress).toHaveBeenLastCalledWith('Đã đọc · trang 1', 100)
	expect(source.paint).not.toHaveBeenCalled()
})
it('bounds recognition, search and extraction', async () => {
	const source = sample([
		'x'.repeat(180000),
		'y'.repeat(200000),
		'z'.repeat(150000),
	])
	const signal = new AbortController().signal
	await expect(
		extract(source, [1, 2, 3], 'text', 0, signal, vi.fn()),
	).rejects.toThrow('500.000')
	await expect(
		extract(source, Array(11).fill(1), 'auto', 0, signal, vi.fn()),
	).rejects.toThrow('tối đa 10')
	expect(source.paint).not.toHaveBeenCalled()
	const found = await searchPages(
		sample(['A B', 'Địa\n  chất'.normalize('NFD'), 'a']),
		' ĐỊA chất ',
		signal,
		vi.fn(),
	)
	expect(found).toEqual([{ page: 2, snippet: 'Địa chất' }])
})
it('returns immediately on cancellation even if the worker never settles', async () => {
	const controller = new AbortController()
	const waiting = interruptible(
		new Promise<string>(() => {}),
		controller.signal,
	)
	controller.abort()
	await expect(waiting).rejects.toMatchObject({ name: 'AbortError' })
	await expect(
		interruptible(Promise.resolve(0), controller.signal),
	).rejects.toMatchObject({ name: 'AbortError' })
	await expect(
		extract(sample(['X']), [1], 'scan', 0, controller.signal, vi.fn()),
	).rejects.toMatchObject({ name: 'AbortError' })
})
