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
	await expect(
		demo.locator('.trail-chapter').first().getByRole('status'),
	).toContainText('Tổng hai nghiệm bằng 5')
	const answer = demo.getByRole('button', { name: /B\. .*2, 3/ })
	await answer.click()
	await expect(
		demo.locator('.trail-chapter').first().getByRole('status'),
	).toContainText('Chính xác')
	for (const [name, href] of [
		['Xem lịch thi', '/contests'],
		['Xem vinh danh', '/honors'],
	]) {
		const link = demo.getByRole('link', { name })
		await link.scrollIntoViewIfNeeded()
		await expect(link).toBeInViewport()
		await expect(link).toHaveAttribute('href', href)
	}
	await answer.scrollIntoViewIfNeeded()
	await expect(answer).toBeInViewport()
	await expect(answer).toHaveAttribute('aria-pressed', 'true')
	await expect(
		demo.locator('.trail-chapter').first().getByRole('status'),
	).toContainText('Chính xác')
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
	const change = demo.getByRole('button', { name: 'Đổi câu' })
	await expect(change).toBeFocused()
	await change.press('Space')
	await expect(demo.getByText(/Đạo hàm của f/)).toBeVisible()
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
		await demo.getByRole('button', { name: /B\. .*2, 3/ }).tap()
		await expect(demo.getByText(/Chính xác/)).toBeVisible()
		await demo.getByText('Lịch thi minh họa').scrollIntoViewIfNeeded()
		await expect(page.locator('.landing-summit .night-sky')).toHaveCSS(
			'opacity',
			'1',
		)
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

test('scrolling draws the trail through registration and rewinds on reversal', async ({
	page,
}) => {
	await page.goto('/')
	const chapters = page.locator('.trail-chapter')
	const reached = page.locator('[data-reached="true"]')
	const header = page.locator('.landing-header')
	const progress = page.locator('#trail-progress rect')
	await expect(chapters).toHaveCount(7)
	await expect(page.locator('.trail-line .trail-center')).toHaveCount(7)
	await expect(
		page.locator('.trail-line .trail-flag, .trail-line .pennant'),
	).toHaveCount(0)
	await expect(reached).toHaveCount(0)
	for (let index = 0; index < 7; index++) {
		await chapters
			.nth(index)
			.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
		await expect(reached).toHaveCount(index + 1)
		await expect(header).not.toBeInViewport()
	}
	await expect(page.locator('.trail-controls, .landing-subjects')).toHaveCount(
		0,
	)
	await chapters
		.nth(1)
		.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
	await expect(reached).toHaveCount(2)
	await expect(header).toBeInViewport()
	const revealed = () =>
		progress.evaluate((el) => (el as SVGRectElement).getBBox().height)
	const target = await page
		.locator('.trail-line')
		.evaluate((el) => innerHeight * 0.56 - el.getBoundingClientRect().top)
	await expect.poll(revealed).toBeCloseTo(target, 0)
	await page.evaluate(() => window.scrollBy({ top: 80, behavior: 'instant' }))
	await expect.poll(revealed).toBeCloseTo(target + 80, 0)
	await page.evaluate(() => {
		window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })
		requestAnimationFrame(() =>
			window.scrollTo({ top: 0, behavior: 'instant' }),
		)
	})
	await expect(reached).toHaveCount(0)
	await expect.poll(revealed).toBe(0)
})

test('sample answers persist across questions and the empty feed offers tips', async ({
	page,
}) => {
	await page.route('**/posts', (route) => route.fulfill({ json: [] }))
	await page.goto('/')
	const change = page.getByRole('button', { name: 'Đổi câu' })
	await change.click()
	const twelve = page.getByRole('button', { name: 'C. 12' })
	await twelve.click()
	await expect(page.getByText(/3 × 2² = 12/)).toBeVisible()
	await change.click()
	await change.click()
	await change.click()
	await expect(twelve).toHaveAttribute('aria-pressed', 'true')
	await page.getByRole('button', { name: 'Nội dung tiếp theo' }).click()
	await expect(page.getByText('Hỏi về một bước cụ thể')).toBeInViewport()
})

test('mobile sky changes from flocks above the title to twinkling stars and a plane', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const hero = page.locator('.landing-summit')
	const birds = hero.locator('.bird-flock')
	const sun = hero.locator('.summit-sun')
	const sky = hero.locator('.night-sky')
	await expect(sun).toHaveCSS('opacity', '1')
	await expect(sky).toHaveCSS('opacity', '0')
	await expect(birds).toHaveCount(2)
	const top = await page
		.getByRole('heading', { level: 1 })
		.evaluate((node) => node.getBoundingClientRect().top)
	for (const flock of await birds.all()) {
		expect(
			await flock.evaluate((el) => el.getBoundingClientRect().bottom),
		).toBeLessThan(top)
		await expect(flock).toHaveCSS('animation-name', /cross-sky/)
	}
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	await expect(sky).toHaveCSS('opacity', '1')
	await expect(sun).toHaveCSS('opacity', '0')
	await expect(birds.first()).toHaveCSS('opacity', '0')
	await expect(sky.locator('.sky-star').first()).toHaveCSS(
		'animation-name',
		'twinkle',
	)
	await expect(
		page.locator('.night-sky .constellations, .night-sky polyline'),
	).toHaveCount(0)
	await expect(hero.locator('.plane-sky').first()).toHaveCSS('opacity', '1')
	await page.getByRole('button', { name: 'Dùng giao diện sáng' }).click()
	await expect(sky).toHaveCSS('opacity', '0')
	await expect(sun).toHaveCSS('opacity', '1')
})

test('the flag bird flies away on request and returns', async ({ page }) => {
	await page.goto('/')
	const perch = page.getByRole('button', {
		name: 'Cho chim trên cột cờ bay đi',
	})
	await perch.click()
	await expect(perch).toHaveAttribute('aria-disabled', 'true')
	await expect(perch.locator('svg')).toHaveCSS('animation-name', 'takeoff')
	await expect(perch).toBeEnabled()
})

test('the blinking wing light cannot change a flight path', async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: 'dark' })
	await page.goto('/')
	const sky = page.locator('.landing-summit .plane-sky').first()
	const smoke = sky.locator('.contrail').first()
	const plane = sky.locator('.night-plane')
	await expect(plane).toHaveCSS('animation-name', 'pilot')
	const path = (await smoke.getAttribute('d')) ?? ''
	await expect(plane).toHaveCSS('offset-path', /path/)
	await sky
		.locator('.wing-light')
		.dispatchEvent('animationiteration', {
			animationName: 'twinkle',
			bubbles: true,
		})
	await expect(smoke).toHaveAttribute('d', path)
	await plane.dispatchEvent('animationiteration', {
		animationName: 'pilot',
		bubbles: true,
	})
	await expect(smoke).not.toHaveAttribute('d', path)
})
