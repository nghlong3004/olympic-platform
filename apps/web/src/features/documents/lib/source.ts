import type { PDFDocumentProxy } from 'pdfjs-dist'
import { detectFile, pageLimit } from './pages'

export type Source = {
	file: File
	kind: 'image' | 'pdf'
	count: number
	read: (number: number) => Promise<string>
	paint: (
		number: number,
		angle: number,
		width: number,
		signal: AbortSignal,
	) => Promise<HTMLCanvasElement>
	close: () => void
}

export class FileIssue extends Error {}

function surface(width: number, height: number, desired: number) {
	if (!Number.isFinite(width * height) || width <= 0 || height <= 0)
		throw new FileIssue('Kích thước trang không hợp lệ.')
	const scale = Math.min(
		desired / width,
		Math.sqrt(5400000 / (width * height)),
		4096 / width,
		4096 / height,
	)
	const canvas = document.createElement('canvas')
	canvas.width = Math.max(1, Math.floor(width * scale))
	canvas.height = Math.max(1, Math.floor(height * scale))
	const context = canvas.getContext('2d', { alpha: false })
	if (!context)
		throw new FileIssue(
			'Trình duyệt không tạo được vùng xem. Hãy đóng bớt tài liệu rồi thử lại.',
		)
	context.fillStyle = 'white'
	context.fillRect(0, 0, canvas.width, canvas.height)
	return { canvas, context, scale }
}

async function openImage(
	file: File,
	type: string,
	signal: AbortSignal,
): Promise<Source> {
	const url = URL.createObjectURL(file.slice(0, file.size, type))
	const image = new Image()
	image.src = url
	const close = () => {
		image.src = ''
		URL.revokeObjectURL(url)
	}
	signal.addEventListener('abort', close, { once: true })
	try {
		await image.decode()
		signal.throwIfAborted()
		const { naturalWidth: w, naturalHeight: h } = image
		if (!w || !h || w * h > 32000000)
			throw new FileIssue('Chọn ảnh có độ phân giải tối đa 32 megapixel.')
		return {
			file,
			kind: 'image',
			count: 1,
			read: async () => '',
			close,
			async paint(_number, angle, width, abort) {
				abort.throwIfAborted()
				const swap = angle % 180 !== 0
				const { canvas, context } = surface(swap ? h : w, swap ? w : h, width)
				context.translate(canvas.width / 2, canvas.height / 2)
				context.rotate((angle * Math.PI) / 180)
				const dw = swap ? canvas.height : canvas.width
				const dh = swap ? canvas.width : canvas.height
				context.drawImage(image, -dw / 2, -dh / 2, dw, dh)
				return canvas
			},
		}
	} catch (error) {
		close()
		throw error
	}
}

async function textContent(doc: PDFDocumentProxy, number: number) {
	const page = await doc.getPage(number)
	const { items } = await page.getTextContent()
	let output = ''
	let y: number | undefined
	for (const item of items) {
		if (!('str' in item)) continue
		if (
			y !== undefined &&
			Math.abs(item.transform[5] - y) > Math.max(item.height * 0.72, 3) &&
			!output.endsWith('\n')
		)
			output += '\n'
		if (output && item.str && !/\s$/u.test(output) && !/^\s/u.test(item.str))
			output += ' '
		output += item.str
		if (item.hasEOL) output += '\n'
		y = item.transform[5]
		if (output.length > 200000)
			throw new FileIssue(
				'Trang có quá nhiều chữ. Hãy trích từng phần nhỏ hơn.',
			)
	}
	return output.replace(/[ \t]+\n/g, '\n').trim()
}

export async function openSource(
	file: File,
	signal: AbortSignal,
): Promise<Source> {
	const type = await detectFile(file)
	signal.throwIfAborted()
	try {
		if (type !== 'application/pdf') return await openImage(file, type, signal)
		const [pdf, worker, buffer] = await Promise.all([
			import('pdfjs-dist'),
			import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
			file.arrayBuffer(),
		])
		signal.throwIfAborted()
		pdf.GlobalWorkerOptions.workerSrc = worker.default
		const task = pdf.getDocument({
			data: new Uint8Array(buffer),
			maxImageSize: 32000000,
			cMapUrl: '/reader/cmaps/',
			cMapPacked: true,
			standardFontDataUrl: '/reader/standard_fonts/',
			wasmUrl: '/reader/wasm/',
			enableXfa: false,
			useSystemFonts: true,
			isOffscreenCanvasSupported: false,
		})
		let closed = false
		function close() {
			if (closed) return
			closed = true
			void task.destroy().catch(() => {})
		}
		signal.addEventListener('abort', close, { once: true })
		try {
			const doc = await task.promise
			signal.throwIfAborted()
			if (doc.numPages > pageLimit)
				throw new FileIssue(`Chỉ hỗ trợ PDF tối đa ${pageLimit} trang.`)
			return {
				file,
				kind: 'pdf',
				count: doc.numPages,
				close,
				read: (number) => textContent(doc, number),
				async paint(number, angle, width, abort) {
					const page = await doc.getPage(number)
					abort.throwIfAborted()
					const rotation = (page.rotate + angle) % 360
					const original = page.getViewport({ scale: 1, rotation })
					const { canvas, scale } = surface(
						original.width,
						original.height,
						width,
					)
					const viewport = page.getViewport({ scale, rotation })
					const render = page.render({ canvas, viewport })
					const cancel = () => render.cancel()
					abort.addEventListener('abort', cancel, { once: true })
					try {
						await render.promise
						return canvas
					} finally {
						abort.removeEventListener('abort', cancel)
						page.cleanup()
					}
				},
			}
		} catch (error) {
			close()
			if (error instanceof Error && error.name === 'PasswordException')
				throw new FileIssue(
					'PDF được bảo vệ bằng mật khẩu. Hãy mở một bản có thể đọc được.',
				)
			throw error
		}
	} catch (error) {
		if (error instanceof FileIssue || signal.aborted) throw error
		throw new FileIssue(
			'Không mở được tài liệu. Hãy kiểm tra tệp có bị hỏng hoặc thiếu trang không.',
		)
	}
}

export async function split(file: File, pages: number[], signal: AbortSignal) {
	signal.throwIfAborted()
	const bytes = await file.arrayBuffer()
	signal.throwIfAborted()
	const worker = new Worker(new URL('./split.worker.ts', import.meta.url), {
		type: 'module',
	})
	const timeout = AbortSignal.timeout(60_000)
	const stop = AbortSignal.any([timeout, signal])
	try {
		return await new Promise<Blob>((resolve, reject) => {
			const fail = () =>
				reject(
					new FileIssue(
						'Không tách được tệp. Hãy thử PDF khác hoặc ít trang hơn.',
					),
				)
			stop.addEventListener(
				'abort',
				() =>
					reject(
						signal.aborted
							? signal.reason
							: new FileIssue('Tách tệp quá thời gian. Hãy chọn ít trang hơn.'),
					),
				{ once: true },
			)
			worker.onerror = fail
			worker.onmessageerror = fail
			worker.onmessage = ({
				data,
			}: {
				data: Uint8Array<ArrayBuffer> | null
			}) => {
				if (data?.byteLength)
					resolve(new Blob([data], { type: 'application/pdf' }))
				else fail()
			}
			worker.postMessage({ bytes, pages }, [bytes])
		})
	} finally {
		worker.terminate()
	}
}
