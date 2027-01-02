/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { HttpResponse, http } from 'msw'

const publicDataDir = resolve(process.cwd(), 'public/data')
const allowedFiles = new Set(['warmups.json', 'olympiad.json', 'humg.json'])

export function readPublicDataText(fileName: string): string {
	return readFileSync(resolve(publicDataDir, fileName), 'utf8')
}

export function readPublicDataJson(fileName: string): unknown {
	return JSON.parse(readPublicDataText(fileName))
}

export const publicDataHandlers = [
	http.get('*/data/:file', ({ params }) => {
		const file = String(params.file ?? '')
		if (!allowedFiles.has(file)) {
			return HttpResponse.text('Not Found', { status: 404 })
		}
		return HttpResponse.text(readPublicDataText(file), {
			headers: { 'Content-Type': 'application/json' },
		})
	}),
]
