import type { RecognitionUpdate } from './ocr.worker'
import { type Source, FileIssue } from './source'
import { scanLimit } from './pages'

type Progress = (status: string, percent: number) => void
export type Mode = 'auto' | 'scan' | 'text'

// Tesseract may leave a pending job when its worker terminates. Race each job
// against cancellation and release event handlers as soon as it settles.
export function interruptible<T>(
	work: Promise<T>,
	signal: AbortSignal,
): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		const interrupt = () => reject(signal.reason)
		if (signal.aborted) interrupt()
		else signal.addEventListener('abort', interrupt, { once: true })
		work
			.then(resolve, reject)
			.finally(() => signal.removeEventListener('abort', interrupt))
	})
}

// createWorker does not expose its child before initialization completes.
// Owning the worker tree lets us stop a failed or cancelled language download.
function ocrSession(
	parent: AbortSignal,
	report: (status: string, fraction: number) => void,
) {
	let worker: Worker | undefined
	async function recognize(canvas: HTMLCanvasElement, signal: AbortSignal) {
		const image = await new Promise<Blob>((resolve, reject) => {
			canvas.toBlob((blob) =>
				blob
					? resolve(blob)
					: reject(new FileIssue('Không đọc được ảnh của trang này.')),
			)
		})
		signal.throwIfAborted()
		worker ??= new Worker(new URL('./ocr.worker.ts', import.meta.url), {
			type: 'module',
		})
		const current = worker
		return new Promise<string>((resolve, reject) => {
			const fail = () =>
				reject(
					new FileIssue(
						'Không tải được bộ nhận dạng. Kiểm tra kết nối và thử lại.',
					),
				)
			current.onerror = fail
			current.onmessageerror = fail
			current.onmessage = ({ data }: MessageEvent<RecognitionUpdate>) => {
				if (signal.aborted) return
				switch (data.type) {
					case 'progress':
						report('Nhận dạng chữ', data.progress)
						break
					case 'result':
						resolve(data.text)
						break
					case 'unavailable':
						fail()
						break
					case 'unreadable':
						reject(
							new FileIssue('Không đọc được ảnh. Hãy kiểm tra tệp và thử lại.'),
						)
				}
			}
			current.postMessage(image)
		})
	}
	return {
		async read(canvas: HTMLCanvasElement) {
			const deadline = AbortSignal.timeout(120000)
			const stop = AbortSignal.any([parent, deadline])
			try {
				report(worker ? 'Nhận dạng chữ' : 'Chuẩn bị nhận dạng', 0)
				return await interruptible(recognize(canvas, stop), stop)
			} catch (err) {
				if (deadline.aborted)
					throw new FileIssue(
						'Nhận dạng quá thời gian. Hãy chọn ảnh nhỏ hơn và thử lại.',
					)
				throw err
			}
		},
		close() {
			worker?.terminate()
		},
	}
}

export async function extract(
	source: Source,
	numbers: number[],
	mode: Mode,
	angle: number,
	signal: AbortSignal,
	progress: Progress,
) {
	if (numbers.length > scanLimit && mode !== 'text')
		throw new FileIssue(
			'Chọn tối đa ' +
				scanLimit +
				' trang mỗi lượt nhận dạng, hoặc chọn “Chỉ lấy chữ có sẵn”.',
		)
	let active = 0
	let scans = 0
	let characters = 0
	const lines: string[] = []
	const missed: number[] = []
	function report(label: string, fraction: number) {
		if (!signal.aborted)
			progress(
				`${label} · trang ${numbers[active]}`,
				Math.round((100 * (active + Math.min(1, fraction))) / numbers.length),
			)
	}
	const session = ocrSession(signal, report)
	try {
		for (const n of numbers) {
			signal.throwIfAborted()
			report('Đọc nội dung', 0)
			let line =
				mode === 'scan'
					? ''
					: (await interruptible(source.read(n), signal)).trim()
			signal.throwIfAborted()
			if (!line && mode !== 'text') {
				const canvas = await source.paint(n, angle, 2000, signal)
				try {
					signal.throwIfAborted()
					line = await session.read(canvas)
					scans++
				} finally {
					canvas.width = 0
					canvas.height = 0
				}
			}
			if (!line) missed.push(n)
			else {
				characters += line.length + (lines.length ? 2 : 0)
				if (characters > 500000)
					throw new FileIssue(
						'Kết quả vượt quá 500.000 ký tự. Hãy chọn ít trang hơn.',
					)
				lines.push(line)
			}
			report('Đã đọc', 1)
			active++
		}
		return { text: lines.join('\n\n'), missed, scans }
	} finally {
		session.close()
	}
}
