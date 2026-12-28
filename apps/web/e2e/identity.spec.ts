import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

test('verify registration, restore a session, log out and recover by email', async ({ page, request }) => {
	const email = `${randomUUID()}@example.test`
	const password = randomUUID()
	const mailpit = 'http://127.0.0.1:8025/api/v1'
	async function enterCode(action: string) {
		const field = page.getByLabel('Mã xác thực', { exact: true })
		await expect(field).toBeVisible()
		let code = ''
		await expect.poll(async () => {
			const response = await request.get(`${mailpit}/search`, { params: { query: `to:${email}` } })
			const { messages } = await response.json()
			for (const { ID } of messages) {
				const message = await request.get(`${mailpit}/message/${ID}`)
				const { Text } = await message.json()
				if (Text.includes(action)) {
					code = Text.match(/\b[0-9]{6}\b/)?.[0] ?? ''
					return Boolean(code)
				}
			}
			return false
		}, { timeout: 10000 }).toBe(true)
		await field.fill(code)
	}
	const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
	const input = (name: string) => page.getByLabel(name, { exact: true })
	await page.goto('/register')
	await input('Tên hiển thị').fill(`Sinh viên ${email.slice(0, 10)}`)
	await input('Email').fill(email)
	await input('Mật khẩu mới').fill(password)
	await click('Gửi mã xác thực')
	await enterCode('xác nhận đăng ký')
	await click('Xác thực và đăng nhập')
	await expect(page.locator('dd').filter({ hasText: email })).toBeVisible()
	const cookie = async () => (await page.context().cookies()).find(item => item.name === 'refresh_token')
	const original = await cookie()
	expect(original?.httpOnly).toBe(true)
	await page.reload()
	await expect(page.locator('dd').filter({ hasText: email })).toBeVisible()
	const renewed = await cookie()
	expect(renewed?.httpOnly).toBe(true)
	expect(renewed?.value !== original?.value).toBe(true)
	await click('Đăng xuất')
	await page.getByRole('link', { name: 'Quên mật khẩu?' }).click()
	expect(await cookie()).toBeUndefined()
	await input('Email').fill(email)
	await click('Gửi mã xác thực')
	await enterCode('đặt lại mật khẩu')
	const replacement = randomUUID()
	await input('Mật khẩu mới').fill(replacement)
	await click('Lưu mật khẩu mới')
	await page.getByRole('link', { name: 'Đăng nhập', exact: true }).click()
	await input('Email').fill(email)
	await input('Mật khẩu').fill(replacement)
	await click('Đăng nhập')
	await expect(page.locator('dd').filter({ hasText: email })).toBeVisible()
	await page.goto('/')
	await expect(page).toHaveURL(/\/home$/)
	await page.goto('/admin/users')
	await expect(page.getByText('Bạn không có quyền xem nội dung này.')).toBeVisible()
})
