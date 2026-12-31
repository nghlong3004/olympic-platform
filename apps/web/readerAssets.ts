import { createReadStream, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

// Serve an explicit inventory in development and emit the same paths for nginx.
// The browser fetches a language model or a PDF font only when it is needed.
export function readerAssets(): Plugin {
	const modules = fileURLToPath(new URL('./node_modules/', import.meta.url))
	const files = new Map<string, string>()
	function add(name: string, location: string) {
		files.set(`reader/${name}`, resolve(modules, location))
	}
	function include(dest: string, dir: string, match: RegExp) {
		for (const name of readdirSync(resolve(modules, dir))) {
			if (match.test(name)) add(`${dest}/${name}`, `${dir}/${name}`)
		}
	}
	include('cmaps', 'pdfjs-dist/cmaps', /\.bcmap$/)
	include('standard_fonts', 'pdfjs-dist/standard_fonts', /\.(pfb|ttf)$/)
	include('wasm', 'pdfjs-dist/wasm', /^(?:jbig2|openjpeg|qcms).*\.(?:wasm|js)$/)
	for (const pkg of [
		'pdfjs-dist',
		'tesseract.js',
		'tesseract.js-core',
		'pdf-lib',
		'@tesseract.js-data/eng',
		'@tesseract.js-data/vie',
	]) {
		include(`licenses/${pkg}`, pkg, /^(?:license|notice)(?:\..*)?$/i)
	}
	for (const folder of ['cmaps', 'standard_fonts', 'wasm'])
		include(`licenses/${folder}`, `pdfjs-dist/${folder}`, /^license/i)
	add('ocr/worker.min.js', 'tesseract.js/dist/worker.min.js')
	add(
		'ocr/worker.min.js.LICENSE.txt',
		'tesseract.js/dist/worker.min.js.LICENSE.txt',
	)
	include(
		'ocr/core',
		'tesseract.js-core',
		/^tesseract-core-(?:(?:relaxedsimd|simd)-)?lstm\.wasm\.js$/,
	)
	for (const lang of ['vie', 'eng'])
		add(
			`ocr/lang/${lang}.traineddata.gz`,
			'@tesseract.js-data/' +
				lang +
				'/4.0.0_best_int/' +
				lang +
				'.traineddata.gz',
		)
	return {
		name: 'reader-assets',
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				const key = (req.url ?? '').split('?')[0].slice(1)
				const file = files.get(key)
				if (!file) return next()
				res.setHeader(
					'Content-Type',
					key.endsWith('.js')
						? 'text/javascript'
						: key.endsWith('.wasm')
							? 'application/wasm'
							: 'application/octet-stream',
				)
				createReadStream(file).on('error', next).pipe(res)
			})
		},
		generateBundle() {
			for (const [fileName, file] of files) {
				this.emitFile({ type: 'asset', fileName, source: readFileSync(file) })
			}
		},
	}
}
