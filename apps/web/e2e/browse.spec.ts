import { expect, test } from '@playwright/test'

test('ranking preview and mobile standings request only the selected page', async ({
	page,
}) => {
	const requests: URL[] = []
	page.on('request', (req) => {
		if (req.url().includes('/api/v1/rankings'))
			requests.push(new URL(req.url()))
	})
	await page.setViewportSize({ width: 320, height: 780 })
	await page.goto('/')
	await expect(page.locator('#honors-ranking li')).toHaveCount(3)
	expect(requests[0].searchParams.get('size')).toBe('3')
	await page.goto('/honors/ranking?page=2')
	await page.getByRole('button', { name: 'Về trang đầu' }).click()
	const board = page.getByRole('table', { name: 'Bảng xếp hạng cá nhân' })
	await expect(board).toBeVisible()
	await page.getByRole('combobox', { name: 'Môn', exact: true }).click()
	await page.getByRole('option', { name: 'Giải tích', exact: true }).click()
	await expect(page).toHaveURL(/subject=CAL/)
	await page.getByRole('combobox', { name: 'Điểm', exact: true }).click()
	await page.getByRole('option', { name: 'XP', exact: true }).click()
	await expect(page).toHaveURL(/metric=XP/)
	await expect(board).toBeVisible()
	await expect(
		page.getByRole('combobox', { name: 'Môn', exact: true }),
	).toHaveCount(0)
	expect(
		requests.every((u) => u.pathname === '/api/v1/rankings/individual'),
	).toBe(true)
	expect(requests.at(-1)?.searchParams.has('subject')).toBe(false)
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
})

test('practice loads a catalog, one set and a quick round without fetching the full library', async ({
	page,
}) => {
	const paths: string[] = []
	page.on('request', (r) => paths.push(new URL(r.url()).pathname))
	await page.goto('/practice')
	await expect(
		page.getByRole('heading', { name: 'Ôn luyện', exact: true }),
	).toBeVisible()
	await page.locator('a[href="/sets/S1"]').first().click()
	await expect(
		page.getByRole('heading', { name: 'Ma trận và định thức' }),
	).toBeVisible()
	await page.goto('/login?returnTo=/practice/run/quick')
	await page.getByLabel('Email', { exact: true }).fill('dragon@example.test')
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
	await expect(page.getByRole('radio').first()).toBeVisible()
	expect(paths).toContain('/api/v1/sets/S1')
	expect(paths).toContain('/api/v1/practice/catalog')
	expect(paths).toContain('/api/v1/practice/round')
	expect(paths).not.toContain('/api/v1/sets')
})
