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
		await expect(header).toHaveCSS('height', width < 768 ? '48px' : '56px')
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
	await expect(body).toHaveCSS('background-color', 'rgb(241, 250, 255)')
	await expect(submit).toHaveCSS('background-color', 'rgb(36, 107, 193)')
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	await expect(body).toHaveCSS('background-color', 'rgb(17, 17, 17)')
	await expect(page.locator('.panel')).toHaveCSS(
		'background-color',
		'rgb(34, 34, 34)',
	)
	await page.goto('/home')
	await expect(body).toHaveCSS('color', 'rgb(237, 237, 237)')
	await expect(
		page.getByRole('button', { name: 'Dùng giao diện sáng' }),
	).toBeVisible()
})
