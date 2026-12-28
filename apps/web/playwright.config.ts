import { defineConfig } from '@playwright/test'

export default defineConfig({
	testDir: './e2e',
	timeout: 90_000,
	expect: { timeout: 15_000 },
	workers: 1,
	use: { baseURL: 'http://localhost:5173', channel: process.env.CI ? 'chrome' : undefined },
	webServer: [
		{ command: 'go run ./cmd/api', cwd: '../api', url: 'http://127.0.0.1:8080/ready' },
		{ command: 'pnpm dev', url: 'http://localhost:5173' },
	],
})
