import { PDFDocument } from 'pdf-lib'

type SplitJob = { bytes: ArrayBuffer; pages: number[] }
self.onmessage = async ({ data: { bytes, pages } }: MessageEvent<SplitJob>) => {
	try {
		const input = await PDFDocument.load(bytes, { updateMetadata: false })
		const output = await PDFDocument.create()
		const copies = await output.copyPages(
			input,
			pages.map((n) => n - 1),
		)
		for (const page of copies) output.addPage(page)
		const result = await output.save()
		self.postMessage(result, { transfer: [result.buffer] })
	} catch {
		self.postMessage(null)
	}
}
