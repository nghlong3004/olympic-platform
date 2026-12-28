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
	const terrain = page.locator('.terrain')
	await expect(terrain).toBeVisible()
	await terrain.hover({ position: { x: 40, y: 40 } })
	await expect(page.locator('.terrain-land')).not.toHaveCSS(
		'transform',
		'matrix(1, 0, 0, 1, 0, 0)',
	)
	for (const width of [320, 390, 768, 1440]) {
		await page.setViewportSize({ width, height: 844 })
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(width)
	}
	const main = page.getByRole('main')
	for (const [name, path] of [
		['Bắt đầu ôn luyện', '/practice'],
		['Xem lịch thi', '/contests'],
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
