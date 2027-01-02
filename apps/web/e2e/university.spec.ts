import { expect, test } from '@playwright/test'

test('university stories stay separate from community awards and are filterable on mobile', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 710 })
	await page.route('**/api/v1/honors', (route) => route.fulfill({ json: [] }))
	await page.goto('/honors')
	await expect(page.getByText(/Chưa có thành tích/)).toBeVisible()
	await page.getByRole('link', { name: 'Tất cả tin HUMG' }).click()
	await expect(page).toHaveURL(/\/humg$/)
	const stories = page.locator('main article')
	await expect(stories).toHaveCount(11)
	await page.getByLabel('Môn Olympic').click()
	await page.getByRole('option', { name: 'Vật lý', exact: true }).click()
	await expect(stories).toHaveCount(4)
	await page.getByLabel('Năm đăng').click()
	await page.getByRole('option', { name: '2023', exact: true }).click()
	await expect(stories).toHaveCount(1)
	await page.reload()
	await expect(stories.getByRole('link')).toHaveAttribute(
		'href',
		/humg.edu.vn\/tin-tuc\/.*-8713$/,
	)
	await expect(stories).toContainText('Nhất toàn đoàn')
	await page.getByLabel('Năm đăng').click()
	await page.getByRole('option', { name: '2026', exact: true }).click()
	await expect(page.getByText('Không có bản tin phù hợp.')).toBeVisible()
	await page.getByRole('button', { name: 'Xóa bộ lọc' }).click()
	await expect(stories).toHaveCount(11)
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
})
