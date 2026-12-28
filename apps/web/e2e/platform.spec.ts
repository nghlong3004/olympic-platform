import { randomUUID } from 'node:crypto'
import { expect, type Page, test } from '@playwright/test'

test.skip(
	!process.env.SEED_PASSWORD,
	'Requires a disposable, seeded development database',
)
test.setTimeout(120000)
async function login(page: Page, account: string, returnTo: string) {
	await page.goto(`/login?returnTo=${encodeURIComponent(returnTo)}`)
	await page
		.getByLabel('Email', { exact: true })
		.fill(`${account}@example.test`)
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
	await expect(page).toHaveURL(new RegExp(`${returnTo}$`))
}
function button(page: Page, name: string) {
	return page.getByRole('button', { name, exact: true })
}
test('public reading, practice, saved exam answers and server grading', async ({
	page,
}) => {
	page.on('dialog', (d) => d.accept())
	await page.goto('/posts/P1')
	await page.locator('a[href^="/sets/S1"]').first().click()
	await expect(
		page.getByRole('heading', { name: 'Ma trận và định thức' }),
	).toBeVisible()
	await login(page, 'dragon', '/practice/run/S1')
	await page.getByRole('radio', { name: /C\. 16/ }).check()
	await button(page, 'Kiểm tra').click()
	await expect(page.getByText(/Chính xác!/)).toBeVisible()
	await page.goto('/sets/S1')
	await button(page, 'Thi thử').click()
	const choice = page.getByRole('radio', { name: /C\. 16/ })
	const saved = page.waitForResponse(
		(r) => r.request().method() === 'PUT' && r.url().endsWith('/exams/mock-S1'),
	)
	await choice.check()
	expect((await saved).status()).toBe(200)
	await expect(page.getByText('Đã lưu', { exact: true })).toBeVisible()
	await page.reload()
	await expect(choice).toBeChecked()
	await button(page, 'Nộp bài').click()
	await expect(page.getByText(/Thi thử · Không tính/)).toBeVisible()
	await page.goto('/manage/admin')
	await expect(page.getByRole('alert')).toHaveText(
		'Bạn không có quyền xem nội dung này.',
	)
})
test('mobile registration, preview and publish a post', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 })
	page.on('dialog', (d) => d.accept())
	await login(page, 'binh', '/contests/C1')
	const toggle = page.getByRole('button', { name: /^(Hủy đăng ký|Đăng ký)$/ })
	const first = await toggle.innerText()
	await toggle.click()
	await expect(toggle).not.toHaveText(first)
	await toggle.click()
	await expect(toggle).toHaveText(first)
	await page.goto('/posts/new')
	const title = `Góc ôn thi ${randomUUID()}`
	await page.getByLabel(/Tiêu đề/).fill(title)
	await page.getByLabel(/Nội dung/).fill('Cùng luyện tập đại số mỗi ngày.')
	await button(page, 'Xem trước').click()
	await button(page, 'Đăng bài').click()
	await expect(page).toHaveURL(/\/posts\/[a-z0-9-]{12,}$/)
	await expect(page.getByRole('heading', { name: title })).toBeVisible()
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= window.innerWidth,
		),
	).toBe(true)
})
test('submit private evidence, review at school and verify public listing', async ({
	page,
	browser,
}) => {
	const event = `Olympic ${randomUUID().slice(0, 8)}`
	await login(page, 'vy', '/claims')
	await page.getByLabel('Tên kỳ thi').fill(event)
	await page.getByLabel('Đơn vị tổ chức').fill('PTIT')
	await page.getByPlaceholder('https://').fill('https://example.org/proof')
	await button(page, 'Xem lại').click()
	await button(page, 'Gửi xét duyệt').click()
	await expect(page.getByText(/Chờ duyệt/).first()).toBeVisible()
	const reviewer = await browser.newPage()
	try {
		await login(reviewer, 'ptit', '/manage/claims')
		const row = reviewer.locator('details').filter({ hasText: event })
		await row.locator('summary').click()
		await row.getByLabel(/Tôi đã đối chiếu/).check()
		await row.getByLabel(/Vy ·/).check()
		await row.getByRole('button', { name: 'Chấp thuận' }).click()
		await expect(row).toContainText('Đã xác thực')
	} finally {
		await reviewer.close()
	}
	await page.goto('/honors')
	await expect(page.getByText(new RegExp(event)).first()).toBeVisible()
	await expect(page.locator('body')).not.toContainText(
		'https://example.org/proof',
	)
})

test('retry contests, switch theme and preserve layout on mobile and desktop', async ({
	page,
}) => {
	await page.route('**/api/v1/contests', (route) => route.abort())
	await page.goto('/contests')
	const retry = button(page, 'Thử lại')
	await expect(retry).toBeVisible()
	await page.unroute('**/api/v1/contests')
	await retry.click()
	await expect(page.getByText('Thi tuần 07 — Ma trận').first()).toBeVisible()
	await button(page, 'Dùng giao diện tối').click()
	await page.reload()
	await expect(button(page, 'Dùng giao diện sáng')).toBeVisible()
	for (const width of [390, 1440]) {
		await page.setViewportSize({ width, height: 844 })
		await expect(page.getByText('Thi tuần 07 — Ma trận').first()).toBeVisible()
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= window.innerWidth,
			),
		).toBe(true)
	}
})

test('lecturer can access their appeals but not the directory', async ({
	page,
}) => {
	await login(page, 'mai', '/manage/contests')
	await page.getByText('Khiếu nại được chuyển đến').click()
	await expect(page.getByText('Không có khiếu nại chờ xử lý.')).toBeVisible()
	await page.goto('/manage/admin')
	await expect(page.getByRole('alert')).toHaveText(
		'Bạn không có quyền xem nội dung này.',
	)
})

test('admin search filters the user directory', async ({ page }) => {
	await login(page, 'admin', '/manage/admin')
	await page.getByLabel('Tìm người dùng').fill('dragon@example.test')
	await button(page, 'Tìm kiếm').click()
	await expect(page.getByLabel('Vai trò của dragon@example.test')).toBeVisible()
	await expect(page.getByLabel('Vai trò của mai@example.test')).toHaveCount(0)
})
