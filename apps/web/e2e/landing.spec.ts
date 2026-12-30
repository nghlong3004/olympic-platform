import { expect, test } from '@playwright/test'

test('guests can explore the platform and return from the feed', async ({
	page,
}) => {
	await page.goto('/')
	const heading = page.getByRole('heading', {
		level: 1,
		name: /Chinh phục kỳ thi/,
	})
	await expect(heading).toBeVisible()
	await expect(page.locator('.brand')).toContainText('HUMG')
	await expect(
		page.getByRole('link', { name: /Trường Đại học Mỏ/ }),
	).toHaveAttribute('href', 'https://humg.edu.vn/')
	const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
	await demo.getByRole('button', { name: /A\. .*1, 6/ }).click()
	await expect(demo.getByRole('status')).toContainText('Tổng hai nghiệm bằng 5')
	const answer = demo.getByRole('button', { name: /B\. .*2, 3/ })
	await answer.click()
	await expect(demo.getByRole('status')).toContainText('Chính xác')
	await demo.getByRole('button', { name: 'Tính năng tiếp theo' }).click()
	await expect(
		demo.getByRole('link', { name: 'Xem lịch thi' }),
	).toHaveAttribute('href', '/contests')
	await demo.getByRole('button', { name: 'Vinh danh' }).click()
	await expect(demo.getByRole('link')).toHaveAttribute('href', '/honors')
	await demo.getByRole('button', { name: 'Tính năng tiếp theo' }).click()
	await expect(answer).toHaveAttribute('aria-pressed', 'true')
	await expect(demo.getByRole('status')).toContainText('Chính xác')
	for (const width of [320, 390, 768, 1024, 1440, 1920]) {
		await page.setViewportSize({ width, height: 844 })
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(width)
	}
	const main = page.getByRole('main')
	for (const [name, path] of [
		['Bắt đầu ôn luyện', '/practice'],
		['Đăng nhập', '/login'],
		['Tạo tài khoản', '/register'],
		['Mở bảng tin', '/home'],
	] as const) {
		await expect(main.getByRole('link', { name })).toHaveAttribute('href', path)
	}
	await main.getByRole('link', { name: 'Mở bảng tin' }).click()
	await expect(page).toHaveURL(/\/home$/)
	await expect(page.getByRole('heading', { name: 'Bảng tin' })).toBeVisible()
	await page.locator('.brand').click()
	await expect(heading).toBeVisible()
	await main.getByRole('link', { name: 'Bắt đầu ôn luyện' }).click()
	await expect(page).toHaveURL(/\/practice$/)
})

test('explore by keyboard and expand answers independently', async ({
	page,
}) => {
	await page.goto('/')
	await page.getByRole('link', { name: 'Khám phá' }).press('Enter')
	const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
	await expect(demo).toBeInViewport()
	await page.keyboard.press('Tab')
	await expect(demo.getByRole('button', { name: 'Ôn luyện' })).toBeFocused()
	const previous = demo.getByRole('button', { name: 'Tính năng trước' })
	await previous.press('Space')
	await expect(previous).toBeFocused()
	await expect(demo.getByText('Thành tích minh họa')).toBeVisible()
	const first = page.getByText('Chưa có tài khoản, mình làm được gì?')
	const second = page.getByText('Đăng ký dự thi thế nào?')
	await first.press('Enter')
	await second.press('Space')
	await expect(page.getByText(/Bạn có thể đọc bảng tin/)).toBeVisible()
	await expect(
		page.getByText(/Đăng nhập bằng tài khoản sinh viên/),
	).toBeVisible()
	await second.press('Enter')
	await expect(
		page.getByText(/Đăng nhập bằng tài khoản sinh viên/),
	).toBeHidden()
	await expect(second).toBeFocused()
})

test.describe('mobile exploration', () => {
	test.use({
		hasTouch: true,
		viewport: { width: 390, height: 844 },
		reducedMotion: 'reduce',
		colorScheme: 'dark',
	})

	test('touch choices respond immediately without motion', async ({ page }) => {
		await page.goto('/')
		await page.getByRole('link', { name: 'Khám phá' }).tap()
		const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
		for (const name of ['Vinh danh', 'Ôn luyện', 'Cuộc thi']) {
			await demo.getByRole('button', { name }).tap()
		}
		await expect(demo.getByText('Lịch thi minh họa')).toBeVisible()
		await expect(
			demo.getByRole('button', { name: 'Cuộc thi' }),
		).toHaveAttribute('aria-pressed', 'true')
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
		expect(
			await page
				.getByRole('main')
				.evaluate(
					(el) =>
						el
							.getAnimations({ subtree: true })
							.filter((animation) => animation instanceof CSSAnimation).length,
				),
		).toBe(0)
	})
})
