import { expect, type Page, test } from '@playwright/test'
import type {
	GoogleChallenge,
	GoogleCredential,
	GoogleLink,
	LoginProviders,
} from '../src/generated/model'

const providers = '**/api/v1/auth/providers'
const sdk = 'https://accounts.google.com/gsi/client**'
const client = '123-browser-test.apps.googleusercontent.com'
const credential = 'google-test-only'
const googleLabel = 'Tiếp tục với Google'

async function mockGoogle(page: Page, duplicate = false) {
	let i = 0
	await page.route(providers, (r) =>
		r.fulfill({ json: { googleClientId: client } satisfies LoginProviders }),
	)
	await page.route('**/api/v1/auth/google/challenge', (r) =>
		r.fulfill({
			json: { nonce: `challenge-${++i}` } satisfies GoogleChallenge,
		}),
	)
	await page.route(sdk, (r) =>
		r.fulfill({
			contentType: 'application/javascript',
			body: `
 let settings;
 window.google = {accounts:{id:{
 initialize: options=>{settings=options},
 renderButton: (node, options)=>{
  const button=document.createElement("button")
  button.textContent="${googleLabel}"
  button.dataset.nonce=settings.nonce
  button.dataset.id=settings.client_id
  button.dataset.text=options.text
  button.dataset.theme=options.theme
  button.dataset.shape=options.shape
  button.addEventListener("click",()=>{
   settings.callback({credential:"${credential}"})
   if (${duplicate}) settings.callback({credential:"${credential}"})
  })
  node.append(button)
 }
 }}}
 `,
		}),
	)
}

test('disabled or unavailable Google leaves the email form functional', async ({
	page,
}) => {
	await page.route(providers, (r) =>
		r.fulfill({ json: { googleClientId: '' } satisfies LoginProviders }),
	)
	await page.goto('/login')
	await expect(page.getByLabel('Email', { exact: true })).toBeVisible()
	await expect(page.locator('script[src*="accounts.google"]')).toHaveCount(0)
	await page.route(providers, (r) =>
		r.fulfill({ json: { googleClientId: client } satisfies LoginProviders }),
	)
	await page.route(sdk, (r) => r.abort())
	await page.reload()
	await expect(page.getByRole('alert')).toContainText(
		'Không thể kết nối với Google',
	)
	await expect(
		page.getByRole('button', { name: 'Đăng nhập', exact: true }),
	).toBeEnabled()
})

test('Google uses a fresh challenge after an error and keeps the return URL', async ({
	page,
}) => {
	test.skip(!process.env.SEED_PASSWORD, 'Needs the isolated seed')
	await mockGoogle(page)
	await page.setViewportSize({ width: 320, height: 720 })
	let attempts = 0
	await page.route('**/api/v1/auth/google', async (r) => {
		expect(r.request().postDataJSON()).toEqual({
			credential,
		} satisfies GoogleCredential)
		expect(r.request().headers()['x-csrf-protection']).toBe('1')
		if (attempts++ === 0)
			return r.fulfill({ status: 409, json: { code: 'google_link_required' } })
		// The external identity provider is mocked. Obtain a real session for route and cookie checks.
		const response = await r.fetch({
			url: new URL('/api/v1/auth/login', page.url()).href,
			postData: {
				email: 'dragon@example.test',
				password: process.env.SEED_PASSWORD,
			},
		})
		await r.fulfill({ response })
	})
	await page.goto('/login?returnTo=%2Fpractice')
	const button = page.getByRole('button', { name: googleLabel })
	await expect(button).toHaveAttribute('data-id', client)
	await expect(button).toHaveAttribute('data-text', 'signin_with')
	const nonce = await button.getAttribute('data-nonce')
	await button.click()
	await expect(page.getByRole('alert')).toContainText('đăng nhập bằng mật khẩu')
	await page.getByRole('button', { name: 'Thử lại với Google' }).click()
	await expect(button).toBeVisible()
	await expect(button).not.toHaveAttribute('data-nonce', nonce ?? '')
	await button.click()
	await expect(page).toHaveURL(/\/practice$/)
	const saved = await page.evaluate(() =>
		JSON.stringify([localStorage, sessionStorage, location.href]),
	)
	expect(saved).not.toContain(credential)
	await page.reload()
	await expect(
		page.getByRole('button', { name: 'Thao tác nhanh' }),
	).toBeVisible()
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true)
})

test('account owner explicitly links and unlinks Google', async ({ page }) => {
	test.skip(!process.env.SEED_PASSWORD, 'Needs the isolated seed')
	await mockGoogle(page)
	let linked = false
	await page.route('**/api/v1/account/google', async (r) => {
		const request = r.request()
		expect(request.headers().authorization).toMatch(/^Bearer /)
		if (request.method() === 'GET')
			return r.fulfill({ json: { linked } satisfies GoogleLink })
		if (request.method() === 'POST') {
			expect(request.postDataJSON()).toEqual({ credential })
			linked = true
		} else {
			expect(request.method()).toBe('DELETE')
			expect(request.postDataJSON()).toEqual({
				password: 'test-local-password',
			})
			linked = false
		}
		return r.fulfill({ status: 204 })
	})
	await page.goto('/login?returnTo=/account')
	await page.getByLabel('Email', { exact: true }).fill('binh@example.test')
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
	const summary = page
		.locator('.google-settings')
		.getByRole('button', { name: /^(Đã liên kết Google|Liên kết Google)$/ })
	await expect(summary).toHaveText(/Liên kết Google/)
	await summary.click()
	await page.getByRole('button', { name: googleLabel }).click()
	await expect(summary).toHaveText(/Đã liên kết Google/)
	await page.getByLabel('Mật khẩu HUMG Olympic').fill('test-local-password')
	await page.getByRole('button', { name: 'Gỡ liên kết Google' }).click()
	await expect(summary).toHaveText(/Liên kết Google/)
})

test('Google follows the active theme and size without issuing a new challenge', async ({
	page,
}) => {
	await mockGoogle(page)
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/login')
	const button = page.getByRole('button', { name: googleLabel })
	await expect(button).toHaveAttribute('data-theme', 'outline')
	await expect(button).toHaveAttribute('data-shape', 'pill')
	const challenge = await button.getAttribute('data-nonce')
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	await expect(button).toHaveAttribute('data-theme', 'filled_black')
	await page.setViewportSize({ width: 320, height: 740 })
	await expect(button).toHaveAttribute('data-nonce', challenge ?? '')
	await expect(button).toBeInViewport()
	const field = await page.getByLabel('Email', { exact: true }).boundingBox()
	const slot = await page.locator('.google-button').boundingBox()
	expect(slot?.width).toBeCloseTo(field?.width ?? 0, 0)
	expect(slot?.x).toBeCloseTo(field?.x ?? 0, 0)
	await page.getByRole('link', { name: 'Đăng ký', exact: true }).click()
	await expect(button).toHaveAttribute('data-text', 'signup_with')
	await expect(button).toHaveAttribute('data-theme', 'filled_black')
})

test('a delayed Google frame cannot move the form or cause a second layout pass', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1366, height: 840 })
	const providersReady = Promise.withResolvers<void>()
	await page.route(providers, async (r) => {
		await providersReady.promise
		await r.fulfill({
			json: { googleClientId: client } satisfies LoginProviders,
		})
	})
	await page.route('**/api/v1/auth/google/challenge', (r) =>
		r.fulfill({ json: { nonce: 'layout-test' } satisfies GoogleChallenge }),
	)
	await page.route(sdk, (r) =>
		r.fulfill({
			contentType: 'application/javascript',
			body: `
 window.google={accounts:{id:{initialize:()=>{},renderButton: node=>{
   // Google momentarily renders the placeholder and the iframe on separate lines.
   const fallback=document.createElement('div')
   fallback.style.height='40px'
   node.append(fallback)
   const iframe=document.createElement('iframe')
   iframe.style.cssText='display:block;height:44px;width:100%;margin-block:-2px'
   iframe.title='Google'
   node.append(iframe)
 }}}}
 `,
		}),
	)
	await page.goto('/login')
	const email = page.getByLabel('Email', { exact: true })
	await expect(email).toBeVisible()
	await page.evaluate(() => document.fonts.ready)
	const panel = page.locator('.auth-form')
	const initial = await panel.boundingBox()
	const start = await email.boundingBox()
	providersReady.resolve()
	const target = page.locator('.google-button')
	await expect(target.locator('iframe')).toBeAttached()
	await expect(target.locator('iframe')).toBeHidden()
	expect((await target.boundingBox())?.height).toBe(40)
	expect(await email.boundingBox()).toEqual(start)
	expect(await panel.boundingBox()).toEqual(initial)
	await target
		.locator('div')
		.first()
		.evaluate((el) => el.remove())
	await expect(target.locator('iframe')).toBeVisible()
	expect(await email.boundingBox()).toEqual(start)
	expect(await panel.boundingBox()).toEqual(initial)
})

for (const width of [320, 1366]) {
	test(`Google verification, failure and retry keep form positions at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 850 })
		await mockGoogle(page, true)
		const gate = Promise.withResolvers<void>()
		let attempts = 0
		await page.route('**/api/v1/auth/google', async (r) => {
			attempts++
			await gate.promise
			await r.fulfill({ status: 409, json: { code: 'google_link_required' } })
		})
		await page.goto('/login')
		const button = page.getByRole('button', { name: googleLabel })
		await expect(button).toBeVisible()
		await page.evaluate(() => document.fonts.ready)
		const boxes = () =>
			page.evaluate(() =>
				[
					'.auth-form',
					'.google-entry',
					'.auth-divider',
					'input[type=email]',
					'.auth-form .primary',
				].map((selector) => {
					const rect = document.querySelector(selector)?.getBoundingClientRect()
					if (!rect) throw Error(selector)
					return [rect.x, rect.y, rect.width, rect.height]
				}),
			)
		const before = await boxes()
		expect(before[1][3]).toBe(40)
		try {
			await button.click()
			await expect(page.getByText('Xác minh với Google…')).toBeVisible()
			await expect.poll(() => attempts).toBe(1)
			expect(await boxes()).toEqual(before)
		} finally {
			gate.resolve()
		}
		const retry = page.getByRole('button', { name: 'Thử lại với Google' })
		await expect(retry).toBeVisible()
		await expect(page.getByRole('alert')).toContainText(
			'đăng nhập bằng mật khẩu',
		)
		expect(await boxes()).toEqual(before)
		await retry.click()
		await expect(button).toBeVisible()
		expect(await boxes()).toEqual(before)
		await expect(page.getByRole('alert')).toHaveCount(0)
		expect(attempts).toBe(1)
	})
}
