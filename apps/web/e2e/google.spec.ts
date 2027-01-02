import { expect, test } from '@playwright/test'

const user = {
	id: 'fixture-user',
	email: 'fixture@example.test',
	displayName: 'Sinh viên thử nghiệm',
	role: 'student',
}
const access = 'fixture-access'
const googlePage = 'https://accounts.google.com/o/oauth2/v2/auth'

test('Google account linking returns to the account and preserves password unlink', async ({
	page,
}) => {
	let linked = false
	let cancelled = true
	let starts = 0
	let completes = 0
	let signIns = 0
	await page.route('**/api/v1/**', async (r) => {
		const request = r.request()
		const path = new URL(request.url()).pathname
		switch (path) {
			case '/api/v1/auth/refresh':
				return r.fulfill({
					json: {
						accessToken: access,
						expiresIn: 900,
						tokenType: 'Bearer',
						user,
					},
				})
			case '/api/v1/auth/me':
				return r.fulfill({ json: user })
			case '/api/v1/auth/providers':
				return r.fulfill({ json: { googleRedirect: true } })
			case '/api/v1/auth/google/authorize':
				signIns++
				return r.abort()
			case '/api/v1/account/google/authorize':
				starts++
				expect(request.headers().authorization).toBe(`Bearer ${access}`)
				expect(request.headers()['x-csrf-protection']).toBe('1')
				expect(request.postDataJSON()).toEqual({})
				return r.fulfill({ json: { authorizationUrl: googlePage } })
			case '/api/v1/account/google/complete':
				completes++
				expect(request.headers().authorization).toBe(`Bearer ${access}`)
				expect(request.postDataJSON()).toEqual({})
				linked = true
				return r.fulfill({ status: 204 })
			case '/api/v1/account/google':
				if (request.method() === 'DELETE') {
					expect(request.postDataJSON()).toEqual({
						password: 'fixture-password-only',
					})
					linked = false
					return r.fulfill({ status: 204 })
				}
				return r.fulfill({ json: { linked } })
			default:
				return r.fulfill({ status: 503, json: {} })
		}
	})
	await page.route('https://accounts.google.com/**', (r) => {
		expect(r.request().url()).toBe(googlePage)
		const result = cancelled ? 'google_cancelled' : 'google_link_pending'
		return r.fulfill({
			status: 303,
			headers: {
				location: new URL(`/account?googleResult=${result}`, page.url()).href,
			},
		})
	})
	await page.goto('/account')
	await page
		.getByRole('button', { name: 'Liên kết Google', exact: true })
		.click()
	await page.getByRole('button', { name: 'Liên kết tài khoản Google' }).click()
	await expect(page.getByText('Bạn đã hủy liên kết Google.')).toBeVisible()
	expect(completes).toBe(0)
	cancelled = false
	await page.getByRole('button', { name: 'Liên kết tài khoản Google' }).click()
	await expect(
		page.getByRole('button', { name: 'Đã liên kết Google' }),
	).toBeVisible()
	await expect(page).toHaveURL(/\/account$/)
	expect(starts).toBe(2)
	expect(completes).toBe(1)
	expect(signIns).toBe(0)
	await page.getByLabel('Mật khẩu HUMG Olympic').fill('fixture-password-only')
	await page.getByRole('button', { name: 'Gỡ liên kết Google' }).click()
	await expect(
		page.getByRole('button', { name: 'Liên kết tài khoản Google' }),
	).toBeVisible()
	expect(linked).toBe(false)
})
