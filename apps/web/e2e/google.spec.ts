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

async function mockGoogle(page: Page) {
	let i = 0
	await page.route(providers, (r) =>
		r.fulfill({ json: { googleClientId: client } satisfies LoginProviders }),
	)
	await page.route('**/api/v1/auth/google/challenge', (r) =>
		r.fulfill({
			json: { nonce: 'challenge-' + ++i } satisfies GoogleChallenge,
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
  button.addEventListener("click",()=>settings.callback({credential:"${credential}"}))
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
	const summary = page.locator('.google-settings summary')
	await expect(summary).toHaveText(/Liên kết Google/)
	await summary.click()
	await page.getByRole('button', { name: googleLabel }).click()
	await expect(summary).toHaveText(/Đã liên kết Google/)
	await page.getByLabel('Mật khẩu HUMG Olympic').fill('test-local-password')
	await page.getByRole('button', { name: 'Gỡ liên kết Google' }).click()
	await expect(summary).toHaveText(/Liên kết Google/)
})
