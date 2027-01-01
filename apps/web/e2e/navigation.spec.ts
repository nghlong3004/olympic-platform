import { expect, test } from '@playwright/test'

test('feed tabs, study tools and back navigation reuse the current document and recent data', async ({
	page,
}) => {
	const documents: string[] = []
	const api: string[] = []
	page.on('request', (req) => {
		const pathname = new URL(req.url()).pathname
		if (req.resourceType() === 'document') documents.push(pathname)
		if (pathname.startsWith('/api/v1/')) api.push(pathname.substring(7))
	})
	await page.goto('/home')
	await expect(page.locator('.cm-feed .skeleton')).toHaveCount(0)
	await expect(page.locator('.cm-daily .study-hero')).toBeVisible()
	const tabs = page.locator('.cm-feed .view-tabs')
	await tabs.getByRole('link', { name: 'Học cùng' }).click()
	await expect(tabs.getByRole('link', { name: 'Học cùng' })).toHaveAttribute(
		'aria-current',
		'page',
	)
	await expect(
		page.getByRole('heading', { name: 'Học cùng', exact: true }),
	).toBeVisible()
	await page.goBack()
	await expect(tabs.getByRole('link', { name: 'Mới nhất' })).toHaveAttribute(
		'aria-current',
		'page',
	)
	await expect(page.getByRole('heading', { name: 'Bảng tin' })).toBeVisible()
	expect(api).toContain('/practice/daily')
	expect(api).not.toContain('/sets')
	const nav = page.getByRole('navigation', { name: 'Điều hướng chính' })
	await nav.getByRole('link', { name: 'Ôn luyện' }).click()
	await page.getByRole('link', { name: 'Lộ trình', exact: true }).click()
	await expect(page).toHaveURL(/view=roadmap/)
	await nav.getByRole('link', { name: 'Vinh danh' }).click()
	const honorNav = page.getByRole('navigation', { name: 'Vinh danh' })
	await honorNav.getByRole('link', { name: 'Đội tuyển' }).click()
	await expect(page).toHaveURL(/\/teams$/)
	await nav.getByRole('link', { name: 'Trang chủ' }).click()
	await expect(page.locator('.cm-daily .study-hero')).toBeVisible()
	expect(documents).toEqual(['/home'])
	expect(api.filter((url) => url === '/auth/refresh')).toHaveLength(1)
	expect(api).not.toContain('/sets')
	expect(api.filter((url) => url === '/practice/catalog')).toHaveLength(1)
	expect(api.filter((url) => url === '/practice/daily')).toHaveLength(1)
	expect(api.filter((url) => url === '/posts')).toHaveLength(2)
	expect(api.filter((url) => url === '/community-sidebar')).toHaveLength(1)
})

test('home cards share edges and the event link opens the complete schedule', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 })
	await page.goto('/home')
	await expect(page.locator('.study-hero')).toBeVisible()
	const icons = page.locator('.bar nav a svg:visible')
	await expect(icons).toHaveCount(0)
	const cards = page.locator(
		'.cm-overview > :is(section,a), .cm-daily > .study-hero',
	)
	await expect(cards).toHaveCount(3)
	const sizes = await cards.evaluateAll((nodes) =>
		nodes.map((n) => {
			const { width, height, top } = n.getBoundingClientRect()
			return [width, height, top]
		}),
	)
	for (const [width, height, y] of sizes) {
		expect(Math.abs(width - sizes[0][0])).toBeLessThanOrEqual(1)
		expect(height).toEqual(sizes[0][1])
		expect(y).toEqual(sizes[0][2])
	}
	await page.setViewportSize({ width: 320, height: 740 })
	await expect(icons).toHaveCount(4)
	await expect(page.locator('.olympiad-card')).toContainText('Quy Nhơn 2026')
	await page.locator('.olympiad-card').click()
	await expect(page.locator('.olympiad-banner dt')).toHaveCount(4)
	await expect
		.poll(() =>
			page
				.locator('.olympiad-banner img')
				.evaluate((img: HTMLImageElement) => img.naturalWidth),
		)
		.toBeGreaterThan(0)
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
})
