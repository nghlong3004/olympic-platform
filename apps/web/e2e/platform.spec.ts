import { randomUUID } from 'node:crypto'
import { expect, type Page, test } from '@playwright/test'

test.skip(
	!process.env.SEED_PASSWORD,
	'Requires a disposable, seeded development database',
)
test.setTimeout(120000)
async function enterCredentials(page: Page, account: string) {
	await page
		.getByLabel('Email', { exact: true })
		.fill(`${account}@example.test`)
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
}
async function login(page: Page, account: string, returnTo: string) {
	await page.goto(`/login?returnTo=${encodeURIComponent(returnTo)}`)
	await enterCredentials(page, account)
	await expect(page).toHaveURL(new RegExp(`${returnTo}$`))
}
function button(page: Page, name: string) {
	return page.getByRole('button', { name, exact: true })
}
test('public reading, practice, saved exam answers and server grading', async ({
	page,
}) => {
	page.on('dialog', (dialog) =>
		dialog.message().includes('câu trả lời chưa lưu')
			? dialog.dismiss()
			: dialog.accept(),
	)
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
	await expect(choice).toBeVisible()
	const answered = page.getByRole('progressbar', { name: 'Số câu đã trả lời' })
	await expect(answered).toHaveJSProperty('value', 0)
	const saved = page.waitForResponse(
		(r) => r.request().method() === 'PUT' && r.url().endsWith('/exams/mock-S1'),
	)
	await page.route(
		'**/api/v1/exams/mock-S1',
		async (route) => {
			if (route.request().method() === 'PUT') await route.abort()
			else await route.continue()
		},
		{ times: 1 },
	)
	await choice.check()
	await expect(page.getByText('Lỗi lưu bài')).toBeVisible()
	const leave = page.waitForEvent('dialog', { timeout: 5000 })
	await page.locator('.site-header .brand').click()
	expect((await leave).message()).toContain('câu trả lời chưa lưu')
	await expect(page).toHaveURL(/\/exam\/mock-S1$/)
	await expect(choice).toBeChecked()
	await button(page, 'Thử lưu lại').click()
	expect((await saved).status()).toBe(200)
	await expect(page.getByText('Đã lưu', { exact: true })).toBeVisible()
	await page.reload()
	await expect(choice).toBeChecked()
	await expect(answered).toHaveJSProperty('value', 1)
	await button(page, 'Nộp bài').click()
	await expect(page.getByText(/Thi thử · Không tính/)).toBeVisible()
	await page.goto('/manage/admin')
	await expect(page.getByRole('alert')).toHaveText(
		'Bạn không có quyền xem nội dung này.',
	)
})
test('home reflects daily progress and resumes at the next question without reloading', async ({
	page,
}) => {
	await login(page, 'an', '/home')
	const challenge = page.locator('.cm-daily')
	await challenge.getByRole('link', { name: 'Giải ngay' }).click()
	await page.getByRole('radio', { name: /C\. 16/ }).check()
	await button(page, 'Kiểm tra').click()
	await expect(page.getByText(/Chính xác!/)).toBeVisible()
	await page.locator('.site-header .brand').click()
	await expect(challenge.getByText('Đã hoàn thành')).toBeVisible()
	const loading = Promise.withResolvers<void>()
	await page.route(
		'**/api/v1/sets/S1',
		async (route) => {
			await loading.promise
			await route.continue()
		},
		{ times: 1 },
	)
	await challenge.getByRole('link', { name: /Tiếp tục luyện/ }).click()
	try {
		await expect(page.locator('main .skeleton')).toBeVisible()
		await expect(page.getByRole('radio', { name: /C\. 16/ })).toHaveCount(0)
	} finally {
		loading.resolve()
	}

	await expect(page).toHaveURL(/practice\/run\/S1\?resume=1/)
	await expect(page.getByText(/Tính định thức của ma trận/)).toBeVisible()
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
		const pending = reviewer.getByLabel('Chỉ hiện hồ sơ chờ duyệt')
		await pending.check()
		await expect(
			reviewer
				.locator('main [data-slot="collapsible-trigger"]')
				.filter({ hasText: 'Đã xác thực' }),
		).toHaveCount(0)
		await pending.uncheck()
		const row = reviewer
			.locator('[data-slot="collapsible"]')
			.filter({ hasText: event })
		await row.getByRole('button', { name: new RegExp(event) }).click()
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
	const banks: string[] = []
	page.on('request', (r) => {
		if (r.url().endsWith('/api/v1/questions')) banks.push(r.url())
	})
	await login(page, 'mai', '/manage/contests')
	await expect(page.getByText('Câu chờ duyệt')).toBeVisible()
	expect(banks).toHaveLength(0)
	await page.setViewportSize({ width: 390, height: 844 })
	await button(page, 'Thao tác nhanh').click()
	const sheet = page.getByRole('dialog')
	await expect(sheet.getByText('Tạo kỳ thi')).toBeVisible()
	await expect(sheet.getByText('Quản lý người dùng')).toHaveCount(0)
	await sheet.getByText('Thao tác khác').click()
	await expect(sheet.getByText('Xử lý khiếu nại')).toBeVisible()
	await page.keyboard.press('Escape')
	await page.setViewportSize({ width: 1280, height: 800 })
	await page.getByRole('link', { name: 'Khiếu nại được chuyển đến' }).click()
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

test('save a set, follow its roadmap and discuss the attached set', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await login(page, 'binh', '/practice')
	const title = 'Ma trận và định thức'
	await button(page, 'Lưu ' + title).click()
	await expect(button(page, 'Bỏ lưu ' + title)).toBeVisible()
	await page.getByRole('link', { name: 'Lộ trình', exact: true }).click()
	await button(page, 'Chỉ bộ đề đã lưu').click()
	await expect(button(page, 'Chỉ bộ đề đã lưu')).toHaveAttribute(
		'aria-pressed',
		'true',
	)
	await page.getByRole('link', { name: 'Bắt đầu học' }).click()
	await page.getByRole('radio', { name: /C\. 16/ }).check()
	await button(page, 'Kiểm tra').click()
	await expect(page.getByText(/Chính xác!/)).toBeVisible()
	await page.getByRole('link', { name: 'Lộ trình', exact: true }).click()
	await expect(
		page.getByRole('progressbar', { name: 'Tiến độ lộ trình' }),
	).toHaveAttribute('value', '1')
	await page.getByRole('link', { name: 'Học tiếp' }).click()
	await expect(page.getByText(/Tính định thức của ma trận/)).toBeVisible()
	await page.goto('/sets/S1')
	await button(page, 'Bỏ lưu').click()
	await expect(button(page, 'Lưu bộ đề')).toBeVisible()
	await page.getByRole('link', { name: 'Rủ bạn học cùng' }).click()
	await expect(page.getByLabel(/Loại bài/)).toHaveText('Thảo luận')
	await expect(page.getByLabel(/Bộ đề đính kèm/)).toHaveText(
		'Ma trận và định thức',
	)
	const discussion = 'Cùng giải ' + randomUUID()
	await page.getByLabel(/Tiêu đề/).fill(discussion)
	await page.getByLabel(/Nội dung/).fill('Cùng trao đổi cách tính định thức.')
	await button(page, 'Xem trước').click()
	await button(page, 'Đăng bài').click()
	await expect(page.getByRole('heading', { name: discussion })).toBeVisible()
	await page.getByRole('link', { name: 'Học cùng', exact: true }).click()
	await page.getByLabel('Môn thảo luận').click()
	await page
		.getByRole('option', { name: 'Đại số tuyến tính', exact: true })
		.click()
	await expect(page.getByRole('link', { name: discussion })).toBeVisible()
	await expect(page.getByText(/Bạn nhớ giới từ/)).toHaveCount(0)
})

test('open a study note and a team member from public standings', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 740 })
	await page.goto('/practice?view=notes')
	await expect(
		page.getByRole('link', { name: /Mình ghi lại lỗi sai/ }),
	).toBeVisible()
	await page.getByRole('searchbox').fill(randomUUID())
	await expect(page.getByText('Chưa có tài liệu phù hợp.')).toBeVisible()
	await page.getByRole('searchbox').fill('đạo hàm không tồn tại')
	await expect(
		page.getByRole('link', { name: 'Đạo hàm và tích phân', exact: true }),
	).toBeVisible()
	await expect(page.getByText('Chưa có ghi chép phù hợp.')).toBeVisible()
	await page.getByRole('searchbox').fill('đổi biến')
	await page.getByRole('link', { name: 'Đọc bài' }).click()
	await expect(page).toHaveURL(/posts\/P2$/)
	await page.goto('/honors/ranking')
	await page
		.getByRole('link', { name: 'Đội tuyển', exact: true })
		.last()
		.click()
	await page.getByRole('link', { name: 'Đội Olympic PTIT' }).click()
	await expect(
		page.getByRole('link', { name: 'Ma trận và định thức' }),
	).toBeVisible()
	await page.getByRole('link', { name: 'Vy', exact: true }).click()
	await expect(page).toHaveURL(/users\//)
	await expect(page.getByRole('heading', { name: /Vy/ })).toBeVisible()
	await expect(button(page, 'Sửa hồ sơ')).toHaveCount(0)
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(320)
})

test('keep the discussion subject through guest sign-in', async ({ page }) => {
	await page.goto('/home?feed=study&course=ENG')
	await page.getByRole('link', { name: 'Mở thảo luận' }).click()
	await enterCredentials(page, 'vy')
	await expect(page.getByLabel(/Loại bài/)).toHaveText('Thảo luận')
	await expect(page.getByLabel('Môn *')).toHaveText('Tiếng Anh')
})

test('admin opens a role-filtered directory and can navigate from a small screen', async ({
	page,
}) => {
	await page.goto('/login')
	await enterCredentials(page, 'admin')
	await expect(
		page.getByRole('heading', { name: 'Tổng quan quản trị' }),
	).toBeVisible()
	await page.getByRole('link', { name: /^Giảng viên \d+/ }).click()
	await expect(page.getByLabel('Lọc theo vai trò')).toHaveText('Giảng viên')
	await expect(page.getByLabel('Vai trò của mai@example.test')).toBeVisible()
	await expect(page.getByLabel('Vai trò của dragon@example.test')).toHaveCount(
		0,
	)
	await page.setViewportSize({ width: 320, height: 724 })
	await expect
		.poll(() =>
			page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
		)
		.toBe(true)
	await page.getByRole('combobox', { name: 'Công cụ quản lý' }).click()
	await page.getByRole('option', { name: 'Tổng quan', exact: true }).click()
	await expect(
		page.getByRole('heading', { name: 'Nhật ký phân quyền' }),
	).toBeVisible()
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true)
})
