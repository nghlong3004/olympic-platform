import { randomUUID } from 'node:crypto'
import {
	expect,
	test,
	type APIRequestContext,
	type Page,
} from '@playwright/test'

const mailpit = process.env.MAILPIT_API_URL ?? 'http://127.0.0.1:8025/api/v1'
async function enterCode(
	page: Page,
	request: APIRequestContext,
	email: string,
	action: string,
) {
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
test('verify registration, restore a session, log out and recover by email', async ({
	page,
	request,
}) => {
	const email = `${randomUUID()}@example.test`
	const password = randomUUID()
	const click = (name: string) =>
		page.getByRole('button', { name, exact: true }).click()
	const input = (name: string) => page.getByLabel(name, { exact: true })
	await page.goto('/register')
	await input('Tên hiển thị').fill(`Sinh viên ${email.slice(0, 10)}`)
	await input('Email').fill(email)
	await input('Mật khẩu mới').fill(password)
	await click('Gửi mã xác thực')
	await enterCode(page, request, email, 'xác nhận đăng ký')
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
	await expect(page).toHaveURL(/\/login$/)
	await page.getByRole('link', { name: 'Quên mật khẩu?' }).click()
	expect(await cookie()).toBeUndefined()
	await input('Email').fill(email)
	await click('Gửi mã xác thực')
	await enterCode(page, request, email, 'đặt lại mật khẩu')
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
	await dialog.locator('input[type=file]').setInputFiles({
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

test('registration as a lecturer requires independent approval and another login', async ({
	page,
	request,
	browser,
}) => {
	test.skip(
		!process.env.SEED_PASSWORD,
		'Needs the admin from the isolated seed',
	)
	const email = `${randomUUID()}@example.test`
	const password = randomUUID()
	await page.setViewportSize({ width: 320, height: 700 })
	await page.goto('/register')
	await page.getByRole('button', { name: 'Giảng viên' }).click()
	await expect(page).toHaveURL(/intent=teach/)
	await page.getByLabel('Tên hiển thị').fill(`Giảng viên ${email.slice(0, 8)}`)
	await page.getByLabel('Email', { exact: true }).fill(email)
	await page.getByLabel('Mật khẩu mới', { exact: true }).fill(password)
	await page.getByRole('button', { name: 'Gửi mã xác thực' }).click()
	await enterCode(page, request, email, 'xác nhận đăng ký')
	await page.getByRole('button', { name: 'Xác thực và đăng nhập' }).click()
	await expect(page).toHaveURL(/request=lecturer/)
	await page.getByLabel('Trường hoặc cơ sở đào tạo').fill('HUMG')
	await page.getByLabel(/Khoa, bộ môn/).fill('Bộ môn Đại số và Giải tích')
	await page.getByRole('button', { name: 'Gửi yêu cầu' }).click()
	await expect(page.getByText(/Đang chờ duyệt quyền/)).toBeVisible()
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
	await page.goto('/manage/contests')
	await expect(page.getByRole('alert')).toHaveText(
		'Bạn không có quyền xem nội dung này.',
	)
	const admin = await browser.newPage({ baseURL: new URL(page.url()).origin })
	await admin.goto('/login?returnTo=/manage/lecturers')
	await admin.getByLabel('Email', { exact: true }).fill('admin@example.test')
	await admin
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await admin.getByRole('button', { name: 'Đăng nhập' }).click()
	const row = admin.getByRole('article').filter({ hasText: email })
	await row.getByLabel('Phản hồi cho người gửi').fill('Đã đối chiếu với khoa')
	await row.getByRole('checkbox').check()
	admin.once('dialog', (d) => d.accept())
	await row.getByRole('button', { name: 'Cấp quyền giảng viên' }).click()
	await expect(row).toHaveCount(0)
	await admin.close()
	await page.goto('/login')
	await page.getByLabel('Email', { exact: true }).fill(email)
	await page.getByLabel('Mật khẩu', { exact: true }).fill(password)
	await page.getByRole('button', { name: 'Đăng nhập' }).click()
	await expect(page).toHaveURL(/manage\/contests$/)
	await expect(
		page.getByRole('heading', { name: 'Khu giảng dạy' }),
	).toBeVisible()
	await page.getByRole('combobox', { name: 'Công cụ quản lý' }).click()
	await page
		.getByRole('option', { name: 'Ngân hàng câu hỏi', exact: true })
		.click()
	await expect(
		page.getByRole('heading', { name: 'Ngân hàng câu hỏi' }),
	).toBeVisible()
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
})
