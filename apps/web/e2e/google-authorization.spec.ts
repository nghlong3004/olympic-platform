import { appendFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const authorization = '**/api/v1/auth/google/authorize'
const providers = '**/api/v1/auth/providers'
const googlePage = 'https://accounts.google.com/o/oauth2/v2/auth'
const reports = process.env.GOOGLE_BROWSER_EVIDENCE

for (const [width, mode] of [
	[1440, 'login'],
	[390, 'register'],
] as const) {
	test(`Google redirect is immediate and recoverable on ${mode} at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 })
		await page.emulateMedia({
			colorScheme: width === 390 ? 'dark' : 'light',
			reducedMotion: 'reduce',
		})
		let discovered = false
		let requests = 0
		let external = 0
		let scripts = 0
		const discovery = Promise.withResolvers<void>()
		await page.addInitScript(() => {
			let batch = 0
			const observer = new MutationObserver(() => {
				batch++
				const startTime = performance.now()
				for (const [mark, selector] of [
					['email-control', 'input[type=email]'],
					['google-control', '.google-redirect-button'],
				]) {
					if (
						!performance.getEntriesByName(mark).length &&
						document.querySelector(selector)
					)
						performance.mark(mark, { startTime, detail: batch })
				}
			})
			observer.observe(document, { childList: true, subtree: true })
		})
		await page.route('**/api/v1/auth/refresh', (r) =>
			r.fulfill({ status: 401, json: { code: 'unauthenticated' } }),
		)
		await page.route(providers, async (r) => {
			await discovery.promise
			discovered = true
			await r.fulfill({
				json: { googleClientId: 'fixture', googleRedirect: true },
			})
		})
		await page.route('https://accounts.google.com/**', (r) => {
			if (r.request().url() !== googlePage) {
				scripts++
				return r.abort()
			}
			external++
			return r.fulfill({
				status: 303,
				headers: {
					location: new URL(
						`/${mode}?googleResult=google_cancelled`,
						page.url(),
					).href,
				},
			})
		})
		const exchange = Promise.withResolvers<void>()
		await page.route(authorization, async (r) => {
			requests++
			const input = r.request().postDataJSON()
			expect(input.mode).toBe(mode)
			if (requests === 1) {
				expect(input.returnTo).toBe('/practice')
				expect(input.teach).toBe(mode === 'register')
				await exchange.promise
				await r.abort()
			} else {
				await r.fulfill({ json: { authorizationUrl: googlePage } })
			}
		})
		await page.goto(`/${mode}?returnTo=%2Fpractice&intent=teach`)
		const email = page.getByRole('textbox', { name: 'Email', exact: true })
		const button = page.locator('.google-redirect-button')
		await expect(email).toBeVisible()
		await expect(button).toHaveText(
			mode === 'register' ? 'Đăng ký với Google' : 'Đăng nhập với Google',
		)
		expect(discovered).toBe(false)
		const timing = await page.evaluate(() =>
			['email-control', 'google-control'].map((name) => {
				const mark = performance.getEntriesByName(name)[0] as PerformanceMark
				return { ms: Math.round(mark.startTime), batch: mark.detail as number }
			}),
		)
		expect(timing[1].batch).toBe(timing[0].batch)
		if (reports)
			await appendFile(
				`${reports}/first-render.ndjson`,
				JSON.stringify({
					mode,
					width,
					emailMs: timing[0].ms,
					googleMs: timing[1].ms,
				}) + '\n',
			)
		if (reports)
			await page.screenshot({ path: `${reports}/${mode}-${width}.png` })
		const initialBox = await email.boundingBox()
		await button.focus()
		await expect(button).toBeFocused()
		await page.keyboard.press('Enter')
		await expect(button).toHaveAttribute('aria-disabled', 'true')
		await expect(email).toBeEnabled()
		expect(requests).toBe(0)
		discovery.resolve()
		await expect.poll(() => requests).toBe(1)
		await page.keyboard.press('Enter')
		await expect(button).toHaveText('Đang mở Google…')
		expect(requests).toBe(1)
		exchange.resolve()
		await expect(button).toHaveText('Thử lại với Google')
		expect(await email.boundingBox()).toEqual(initialBox)
		await button.press('Enter')
		await expect(
			page.getByText('Bạn đã hủy đăng nhập với Google.').first(),
		).toBeAttached()
		await expect(page).toHaveURL(new RegExp(`/${mode}$`))
		await expect(email).toBeEnabled()
		expect(external).toBe(1)
		expect(scripts).toBe(0)
		if (reports)
			await page.screenshot({ path: `${reports}/cancelled-${width}.png` })
	})
}

test('Google redirect preserves disabled and client-ID-only provider behavior', async ({
	page,
}) => {
	let configured = false
	await page.route('**/api/v1/auth/refresh', (r) =>
		r.fulfill({ status: 401, json: { code: 'unauthenticated' } }),
	)
	await page.route(providers, (r) =>
		r.fulfill({ json: { googleClientId: configured ? 'fixture' : '' } }),
	)
	await page.route('**/api/v1/auth/google/challenge', (r) =>
		r.fulfill({ json: { nonce: 'fixture' } }),
	)
	await page.route('https://accounts.google.com/gsi/client**', (r) =>
		r.fulfill({
			contentType: 'text/javascript',
			body: `window.google={accounts:{id:{initialize:()=>{},renderButton:target=>{
			const button=document.createElement('button')
			button.textContent='Tiếp tục với Google'
			target.append(button)
		}}}}`,
		}),
	)
	await page.goto('/login')
	await expect(
		page.getByRole('textbox', { name: 'Email', exact: true }),
	).toBeEnabled()
	await expect(page.locator('.google-redirect-button')).toHaveCount(0)
	configured = true
	await page.reload()
	await expect(page.locator('.google-button').getByRole('button')).toHaveText(
		'Tiếp tục với Google',
	)
	await expect(page.locator('.google-redirect-button')).toHaveCount(0)
})

test('browser blocking at the provider can return to the email form', async ({
	page,
}) => {
	await page.route('**/api/v1/auth/refresh', (r) =>
		r.fulfill({ status: 401, json: { code: 'unauthenticated' } }),
	)
	await page.route(providers, (r) =>
		r.fulfill({ json: { googleClientId: 'fixture', googleRedirect: true } }),
	)
	await page.route(authorization, (r) =>
		r.fulfill({ json: { authorizationUrl: googlePage } }),
	)
	await page.route('https://accounts.google.com/**', (r) =>
		r.abort('blockedbyclient'),
	)
	await page.goto('/login')
	const blocked = page.waitForEvent(
		'requestfailed',
		(request) => request.url() === googlePage,
	)
	await page.getByRole('button', { name: 'Đăng nhập với Google' }).click()
	expect((await blocked).failure()?.errorText).toBe(
		'net::ERR_BLOCKED_BY_CLIENT',
	)
	await page
		.waitForEvent('framenavigated', { timeout: 5000 })
		.catch(() => undefined)
	await page.goBack({ waitUntil: 'domcontentloaded' })
	await expect(
		page.getByRole('button', { name: 'Đăng nhập với Google' }),
	).toBeEnabled()
	await expect(
		page.getByRole('textbox', { name: 'Email', exact: true }),
	).toBeEnabled()
})

test.describe('Google authorization on a touch viewport', () => {
	test.use({
		viewport: { width: 390, height: 844 },
		isMobile: true,
		hasTouch: true,
		reducedMotion: 'reduce',
	})

	test('touch area starts authorization and a simulated exchange restores the session', async ({
		page,
	}) => {
		let session = false
		let starts = 0
		await page.route(providers, (r) =>
			r.fulfill({ json: { googleClientId: 'fixture', googleRedirect: true } }),
		)
		await page.route('**/api/v1/auth/refresh', (r) =>
			session
				? r.fulfill({
						json: {
							accessToken: 'browser-fixture-access',
							expiresIn: 900,
							tokenType: 'Bearer',
							user: {
								id: 'fixture-user',
								email: 'fixture@example.test',
								displayName: 'Sinh viên thử nghiệm',
								role: 'student',
							},
						},
					})
				: r.fulfill({ status: 401, json: { code: 'unauthenticated' } }),
		)
		await page.route('**/api/v1/**', async (r) => {
			const path = new URL(r.request().url()).pathname
			if (path === '/api/v1/auth/refresh' || path === '/api/v1/auth/providers')
				return r.fallback()
			if (path === '/api/v1/auth/google/authorize') {
				starts++
				return r.fulfill({ json: { authorizationUrl: googlePage } })
			}
			if (path === '/api/v1/auth/google/callback') {
				session = true
				return r.fulfill({
					status: 303,
					headers: { location: '/login?returnTo=%2Fpractice' },
				})
			}
			return r.fulfill({ status: 503, json: {} })
		})
		await page.route('https://accounts.google.com/**', (r) =>
			r.fulfill({
				contentType: 'text/html',
				body: `<script>location.replace(${JSON.stringify(new URL('/api/v1/auth/google/callback', page.url()).href)})</script>`,
			}),
		)
		await page.goto('/login?returnTo=%2Fpractice')
		const button = page.locator('.google-redirect-button')
		await expect(button).toBeVisible()
		const rect = await button.boundingBox()
		expect(rect?.height).toBe(40)
		if (!rect) throw Error('Google button has no geometry')
		await page.touchscreen.tap(rect.x + rect.width / 2, rect.y - 1)
		await expect(page).toHaveURL(/\/practice$/)
		expect(starts).toBe(1)
		expect(
			await page.evaluate(() =>
				JSON.stringify([localStorage, sessionStorage, location.href]),
			),
		).not.toContain('browser-fixture-access')
	})
})
