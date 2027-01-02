import { expect, test } from '@playwright/test'

test('shared typography and controls respond to viewport and theme changes', async ({
	page,
}) => {
	await page.goto('/login')
	const email = page.getByLabel('Email', { exact: true })
	const navigation = page.getByRole('navigation')
	const heading = page.getByRole('heading', { level: 1 })
	await expect(email).toBeVisible()
	await expect(navigation).toHaveCSS('font-family', /Be Vietnam Pro/)
	const menuFonts = await page.evaluate(async () => {
		const fonts = await document.fonts.load(
			'500 14px "Be Vietnam Pro"',
			'Ôn luyện',
		)
		return fonts.length
	})
	expect(menuFonts).toBeGreaterThan(0)
	for (const width of [1440, 768, 390]) {
		await page.setViewportSize({ width, height: 844 })
		const header = page.getByRole('banner')
		await expect(header).toHaveCSS('height', width < 768 ? '56px' : '64px')
		const targets = await header
			.locator('button, a')
			.evaluateAll((controls) =>
				controls.map((el) => el.getBoundingClientRect().height),
			)
		expect(Math.min(...targets)).toBeGreaterThanOrEqual(44)
		await expect(navigation).toHaveCSS(
			'position',
			width === 390 ? 'fixed' : 'static',
		)
		const fieldSize = await email.evaluate((el) =>
			parseFloat(getComputedStyle(el).fontSize),
		)
		if (width === 390) expect(fieldSize).toBeGreaterThanOrEqual(16)

		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(width)
	}
	await page.evaluate(() => {
		document.documentElement.style.setProperty('--oh-header-height', '60px')
		document.documentElement.style.setProperty('--oh-font-title', '25px')
		document.documentElement.style.setProperty('--oh-font-size', '15px')
		document.documentElement.style.setProperty('--oh-radius-control', '11px')
	})
	await expect(page.getByRole('banner')).toHaveCSS('height', '60px')
	await expect(heading).toHaveCSS('font-size', '25px')
	await expect(page.locator('body')).toHaveCSS('font-size', '15px')
	await expect(email).toHaveCSS('border-radius', '11px')
	await expect(email).toHaveCSS('font-size', '16px')
})

test('guest pages share the palette and keep the selected theme', async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/login')
	const body = page.locator('body')
	const submit = page.getByRole('button', { name: 'Đăng nhập', exact: true })
	await expect(body).toHaveCSS('background-color', 'rgb(243, 247, 252)')
	await expect(submit).toHaveCSS('background-color', 'rgb(18, 89, 188)')
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	await expect(body).toHaveCSS('background-color', 'rgb(9, 20, 38)')
	await expect(page.locator('.panel')).toHaveCSS(
		'background-color',
		'rgb(18, 37, 62)',
	)
	await page.goto('/home')
	await expect(body).toHaveCSS('color', 'rgb(237, 244, 255)')
	await expect(
		page.getByRole('button', { name: 'Dùng giao diện sáng' }),
	).toBeVisible()
})

test('public introduction renders while the session check is pending', async ({
	page,
}) => {
	const gate = Promise.withResolvers<void>()
	await page.route('**/auth/refresh', async (route) => {
		await gate.promise
		await route.fulfill({ status: 401 })
	})
	await page.goto('/')
	try {
		await expect(
			page.getByRole('heading', { name: /Chinh phục kỳ thi/ }),
		).toBeVisible()
		await expect(page.locator('main')).not.toContainText(
			/Đang tải|Đang kiểm tra phiên/,
		)
	} finally {
		gate.resolve()
	}
})

test('the feed uses a skeleton until its posts arrive', async ({ page }) => {
	const gate = Promise.withResolvers<void>()
	await page.route('**/posts?*', async (route) => {
		await gate.promise
		await route.fulfill({ json: [] })
	})
	await page.goto('/home')
	try {
		await expect(page.locator('.cm-feed .skeleton-post')).toBeVisible()
		await expect(page.locator('main')).not.toContainText(
			/Đang tải|Đang kiểm tra phiên/,
		)
	} finally {
		gate.resolve()
	}
	await expect(page.getByText(/Chưa có bài viết từ cộng đồng/)).toBeVisible()
	await expect(
		page.locator('.cm-feed').getByRole('link', { name: 'Tất cả tin HUMG' }),
	).toHaveAttribute('href', '/humg')
	await expect(page.locator('.cm-feed .skeleton')).toHaveCount(0)
	await expect(page.locator('.cm-feed .view-tabs svg')).toHaveCount(0)
	await expect(page.locator('.cm-feed .view-tabs a')).toHaveCount(4)
})

test('landing and student pages share header colors, edges and control positions', async ({
	page,
}) => {
	const header = page.locator('.site-header')
	const measure = () =>
		header.evaluate((el) => {
			const style = getComputedStyle(el)
			const brand = el.querySelector('.brand')
			const action = el.querySelector('.sign-in')
			if (!brand || !action) throw new Error('Missing guest header controls')
			return [
				style.backgroundColor,
				style.color,
				style.height,
				getComputedStyle(brand).fontSize,
				brand.getBoundingClientRect().left,
				action.getBoundingClientRect().right,
			]
		})
	for (const [width, theme] of [
		[390, 'dark'],
		[1440, 'light'],
	] as const) {
		await page.setViewportSize({ width, height: 844 })
		await page.goto('/')
		await page.evaluate((t) => localStorage.setItem('olympic-theme', t), theme)
		await page.reload()
		await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
		await expect(page.locator('.landing')).toBeVisible()
		await page.evaluate(() => document.fonts.ready)
		const expected = await measure()
		const login = header.locator('.sign-in')
		await expect(login).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
		await expect(login).not.toHaveCSS('box-shadow', 'none')
		await expect(header.locator('.brand-mark')).toHaveCSS(
			'background-color',
			'rgba(0, 0, 0, 0)',
		)
		for (const path of ['/home', '/practice', '/contests', '/honors']) {
			await page
				.getByRole('navigation', { name: 'Điều hướng chính' })
				.locator(`a[href="${path}"]`)
				.click()
			await expect(page.locator('main h1')).toBeVisible()
			await expect(page.locator('main .skeleton')).toHaveCount(0)
			expect(await measure()).toEqual(expected)
			await expect(login).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
			await expect(login).not.toHaveCSS('box-shadow', 'none')
			await expect(header.locator('.brand-mark')).toHaveCSS(
				'background-color',
				'rgba(0, 0, 0, 0)',
			)
			const edges = await page.locator('main').evaluate((main) => {
				const style = getComputedStyle(main)
				const box = main.getBoundingClientRect()
				return [
					box.left + parseFloat(style.paddingLeft),
					box.right - parseFloat(style.paddingRight),
					document.documentElement.scrollWidth,
				]
			})
			expect(edges[0]).toBeCloseTo(Number(expected[4]), 1)
			expect(edges[1]).toBeCloseTo(Number(expected[5]), 1)
			expect(edges[2]).toBeLessThanOrEqual(width)
		}
	}
})

test('authentication reflows at high zoom and keeps the visibility toggle clear of the field icon', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 })
	await page.goto('/login')
	const password = page.getByLabel('Mật khẩu', { exact: true })
	await expect(password).toBeVisible()
	await page.evaluate(() => {
		document.body.style.zoom = '200%'
	})
	await expect(page.locator('.auth-story')).toBeHidden()
	await expect(
		page.getByRole('navigation', { name: 'Điều hướng chính' }),
	).toHaveCSS('position', 'fixed')
	await page.evaluate(() => {
		document.documentElement.dir = 'rtl'
	})
	const icon = await page.locator('.password > svg').boundingBox()
	const eye = page.getByRole('button', { name: 'Hiện mật khẩu' })
	const box = await eye.boundingBox()
	expect(box && icon && box.x + box.width < icon.x).toBe(true)
	await eye.click()
	await expect(password).toHaveAttribute('type', 'text')
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth,
		),
	).toBe(true)
})

test('themed Sonner feedback stays above mobile navigation and can be dismissed', async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: 'dark' })
	await page.setViewportSize({ width: 320, height: 740 })
	await page.route('**/api/v1/auth/login', (r) =>
		r.fulfill({ status: 401, json: { code: 'invalid_credentials' } }),
	)
	await page.goto('/login')
	await page.getByLabel('Email', { exact: true }).fill('test@example.test')
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill('example-test-password')
	await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
	const toast = page.locator('.toaster [data-sonner-toast][data-type=error]')
	await expect(toast).toBeInViewport()
	await expect(toast).toHaveCSS('background-color', 'rgb(18, 37, 62)')
	await expect(toast.locator('[data-icon] svg')).toBeVisible()
	const dismiss = toast.getByRole('button', { name: 'Đóng thông báo' })
	await expect(dismiss).toHaveCSS('height', '44px')
	await expect
		.poll(async () => {
			const box = await toast.boundingBox()
			const bar = await page
				.getByRole('navigation', { name: 'Điều hướng chính' })
				.boundingBox()
			return !!(box && bar && box.y + box.height <= bar.y)
		})
		.toBe(true)
	await dismiss.click()
	await expect(toast).toHaveCount(0)
	await expect(page.getByRole('alert')).toBeVisible()
})

test('landing marks sit directly on both theme surfaces', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/')
	for (const theme of ['tối', 'sáng']) {
		const toggle = page.getByRole('button', { name: `Dùng giao diện ${theme}` })
		await expect(toggle).toBeVisible()
		for (const selector of ['.landing-header .brand-mark', '.foot-brand img']) {
			await expect(page.locator(selector)).toHaveCSS(
				'background-color',
				'rgba(0, 0, 0, 0)',
			)
		}
		await toggle.click()
	}
})

test('HUMG home link keeps its name with a compact mobile mark', async ({
	page,
}) => {
	await page.goto('/login')
	const brand = page.getByRole('link', { name: 'HUMG Olympic · Trang chủ' })
	await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
		'href',
		'/favicon.svg',
	)
	await expect(brand.locator('img')).toHaveAttribute('src', '/mark.svg')
	for (const width of [360, 390, 1440]) {
		await page.setViewportSize({ width, height: 844 })
		await expect(brand).toBeVisible()
		await expect(brand.locator('img')).toBeVisible()
		for (const word of ['HUMG', 'Olympic']) {
			await expect(brand.getByText(word, { exact: true })).toBeVisible({
				visible: width === 1440,
			})
		}
	}
})
