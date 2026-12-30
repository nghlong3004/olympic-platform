import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

test('verify registration, restore a session, log out and recover by email', async ({
	page,
	request,
}) => {
	const email = `${randomUUID()}@example.test`
	const password = randomUUID()
	const mailpit = 'http://127.0.0.1:8025/api/v1'
	async function enterCode(action: string) {
		const field = page.getByLabel('Mã xác thực', { exact: true })
		await expect(field).toBeVisible()
		let code = ''
		await expect
			.poll(
				async () => {
					const response = await request.get(`${mailpit}/search`, {
						params: { query: `to:${email}` },
					})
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
				},
				{ timeout: 10000 },
			)
			.toBe(true)
		await field.fill(code)
	}
	const click = (name: string) =>
		page.getByRole('button', { name, exact: true }).click()
	const input = (name: string) => page.getByLabel(name, { exact: true })
	await page.goto('/register')
	await input('Tên hiển thị').fill(`Sinh viên ${email.slice(0, 10)}`)
	await input('Email').fill(email)
	await input('Mật khẩu mới').fill(password)
	await click('Gửi mã xác thực')
	await enterCode('xác nhận đăng ký')
	await click('Xác thực và đăng nhập')
	await expect(page.locator('dd').filter({ hasText: email })).toBeVisible()
	const cookie = async () =>
		(await page.context().cookies()).find(
			(item) => item.name === 'refresh_token',
		)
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
	await expect(page).toHaveURL(/\/home$/)
	await page.setViewportSize({ width: 360, height: 800 })
	await click('Thao tác nhanh')
	await page.getByRole('link', { name: 'Luyện nhanh 5 câu' }).click()
	await expect(page).toHaveURL(/\/practice\/run\/quick$/)
	await page.goto('/account')
	await expect(page.locator('dd').filter({ hasText: email })).toBeVisible()
	await page.getByRole('link', { name: 'Thiết lập hồ sơ' }).click()
	const dialog = page.getByRole('dialog', { name: 'Sửa hồ sơ' })
	await expect(dialog).toBeVisible()
	await dialog
		.locator('input[type=file]')
		.setInputFiles({
			name: 'profile.png',
			mimeType: 'image/png',
			buffer: await page.screenshot(),
		})
	await click('Dùng ảnh này')
	await click('Đêm sao')
	await dialog.getByLabel('Tiểu sử').fill('Luyện tập mỗi ngày')
	await dialog.getByLabel(/Mục tiêu mỗi ngày/).fill('8')
	await click('Lưu thay đổi')
	await expect(dialog).not.toBeVisible()
	await expect(page.getByText('Luyện tập mỗi ngày')).toBeVisible()
	await page.reload()
	await expect(page.locator('.cm-cover')).toHaveAttribute('data-cover', 'night')
	await expect(page.locator('.avatar img')).toHaveJSProperty(
		'naturalWidth',
		160,
	)
	await click('Đổi ảnh đại diện')
	await expect(dialog.getByLabel(/Mục tiêu mỗi ngày/)).toHaveValue('8')
	await click('Hủy')
	await page.goto('/')
	await expect(page).toHaveURL(/\/home$/)
	await page.goto('/admin/users')
	await expect(
		page.getByText('Bạn không có quyền xem nội dung này.'),
	).toBeVisible()
})
