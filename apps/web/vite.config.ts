import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { readerAssets } from './readerAssets.ts'

// Serve MSW's service worker only when explicitly opted into during local dev.
function devMockWorker(): Plugin {
	const workerPath = fileURLToPath(
		new URL('./src/mocks/mockServiceWorker.js', import.meta.url),
	)
	return {
		name: 'olympic-dev-mock-worker',
		apply: 'serve',
		configureServer(server) {
			server.middlewares.use('/mockServiceWorker.js', async (_req, res, next) => {
				try {
					const script = await readFile(workerPath, 'utf8')
					res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
					res.setHeader('Cache-Control', 'no-store')
					res.end(script)
				} catch (err) {
					next(err)
				}
			})
		},
	}
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
	server: {
		port: 5173,
		strictPort: true,
		proxy: { '/api': 'http://127.0.0.1:8080' },
	},
	devtools: { enabled: false },
	// Document workers are outside Vite's initial dependency scan.
	optimizeDeps: { include: ['pdf-lib', 'tesseract.js'] },
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{ name: 'icons', test: /node_modules\/lucide-react\// },
						{ name: 'react-dom', test: /node_modules\/react-dom\// },
						{ name: 'tanstack', test: /node_modules\/@tanstack\// },
					],
				},
			},
		},
	},
	resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
	plugins: [
		readerAssets(),
		command === 'serve' &&
			process.env.VITE_ENABLE_MSW === 'true' &&
			devMockWorker(),
		tailwindcss(),
		react(),
		// Keep React Compiler for shipped code. Vite already transpiles development modules.
		command === 'build' &&
			babel({
				presets: [reactCompilerPreset()],
				exclude: [/node_modules/, /src[\\/]generated[\\/]/],
			}),
	],
}))
