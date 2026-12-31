// Run from apps/web. Only the two numbered scans for each paper are inputs.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'
import { papers } from '../src/features/materials/papers.ts'

await mkdir('public/study/2026', { recursive: true })
for (const paper of papers) {
	const folder = paper.subject === 'ALG' ? 'Daisotuyentinh' : 'Giaitich'
	const pdf = await PDFDocument.create()
	pdf.setTitle('Olympic Toán sinh viên 2026 · ' + paper.title)
	pdf.setAuthor('Hội Toán học Việt Nam')
	for (const page of [1, 2]) {
		const jpeg = await readFile(
			`../../docs/data/${folder}/2026/${paper.group}_${page}.jpg`,
		)
		const image = await pdf.embedJpg(jpeg)
		const sheet = pdf.addPage([595, 842])
		const { width, height } = image.scaleToFit(595, 842)
		sheet.drawImage(image, {
			width,
			height,
			x: (595 - width) / 2,
			y: (842 - height) / 2,
		})
	}
	await writeFile('public' + paper.path, await pdf.save())
}
