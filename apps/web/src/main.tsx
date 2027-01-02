import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

async function prepare() {
	// Opt-in development mocking only; tree-shaken out of production builds.
	if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW === 'true') {
		const { startMockWorker } = await import('./mocks/browser')
		await startMockWorker()
	}
}

const root = document.getElementById('root')
if (!root) {
	throw new Error('Missing #root mount element')
}

void prepare().then(() => {
	createRoot(root).render(
		<StrictMode>
			<App />
		</StrictMode>,
	)
})
