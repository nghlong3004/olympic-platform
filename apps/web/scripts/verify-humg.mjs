// Optional manual provenance check. No third-party requests during build or page rendering.
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'

const items = JSON.parse(
	readFileSync(
		new URL('../src/features/university/data/humg.json', import.meta.url),
		'utf8',
	),
)
for (const { url, id, date } of items) {
	if (!/^https:\/\/humg\.edu\.vn\/tin-tuc\/[a-z0-9-]+-\d+$/.test(url))
		throw Error('Unexpected source')
	const response = await fetch(url, {
		signal: AbortSignal.timeout(30000),
		redirect: 'error',
	})
	if (!response.ok) throw Error(`Request failed for ${id} (${response.status})`)
	const { window } = new JSDOM(await response.text())
	try {
		const doc = window.document
		const title = doc.querySelector('article h1')?.textContent.trim()
		const published = [...doc.querySelectorAll('article span')]
			.map((node) => node.textContent.trim())
			.find((text) => /^\d\d\/\d\d\/\d{4}$/.test(text))
		if (
			!title ||
			doc.querySelector('link[rel="canonical"]')?.href !== url ||
			published?.split('/').reverse().join('-') !== date
		)
			throw Error(`Check article ${id} for changes`)
		console.log(id, published, title)
	} finally {
		window.close()
	}
}
