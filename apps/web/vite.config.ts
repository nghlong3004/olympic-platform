import { fileURLToPath } from 'node:url'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { readerAssets } from './readerAssets.ts'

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
