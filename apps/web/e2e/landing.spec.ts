import { expect, test } from '@playwright/test'

test('hidden scrollbars preserve wheel and keyboard scrolling', async ({
	page,
}) => {
	await page.goto('/')
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
	await expect(page.locator('html')).toHaveCSS('scrollbar-width', 'none')
	await page.mouse.wheel(0, 500)
	await expect
		.poll(() => page.evaluate(() => window.scrollY))
		.toBeGreaterThan(0)
	await page.keyboard.press('Home')
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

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
	await demo.getByRole('button', { name: 'A. 2ⁿ', exact: true }).click()
	await expect(demo.locator('#practice').getByRole('status')).toContainText(
		'Ghép mỗi tập con',
	)
	const answer = demo.getByRole('button', { name: 'B. 2ⁿ⁻¹' })
	await answer.click()
	await expect(demo.locator('#practice').getByRole('status')).toContainText(
		'Chính xác',
	)
	for (const [name, href] of [
		['Lịch thi', '/contests'],
		['Vinh danh', '/honors'],
	]) {
		const link = demo.getByRole('link', { name })
		await link.scrollIntoViewIfNeeded()
		await expect(link).toBeInViewport()
		await expect(link).toHaveAttribute('href', href)
	}
	await answer.scrollIntoViewIfNeeded()
	await expect(answer).toBeInViewport()
	await expect(answer).toHaveAttribute('aria-pressed', 'true')
	await expect(demo.locator('#practice').getByRole('status')).toContainText(
		'Chính xác',
	)
	for (const width of [320, 390, 768, 1024, 1440, 1920]) {
		await page.setViewportSize({ width, height: 844 })
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(width)
	}
	const main = page.getByRole('main')
	for (const [name, path] of [
		['Ôn luyện', '/practice'],
		['Đăng nhập', '/login'],
		['Bảng tin', '/home'],
	] as const) {
		await expect(main.getByRole('link', { name, exact: true })).toHaveAttribute(
			'href',
			path,
		)
	}
	await main.getByRole('link', { name: 'Bảng tin', exact: true }).click()
	await expect(page).toHaveURL(/\/home$/)
	await expect(page.getByRole('heading', { name: 'Bảng tin' })).toBeVisible()
	await page.locator('.brand').click()
	await expect(heading).toBeVisible()
	await main.getByRole('link', { name: 'Ôn luyện' }).click()
	await expect(page).toHaveURL(/\/practice$/)
})

test('explore by keyboard and expand answers independently', async ({
	page,
}) => {
	await page.goto('/')
	await page.getByRole('link', { name: 'Làm thử một câu' }).press('Enter')
	const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
	await expect(demo).toBeInViewport()
	await page.keyboard.press('Tab')
	await expect(demo.getByRole('link', { name: 'Ôn luyện' })).toBeFocused()
	await page.keyboard.press('Tab')
	await expect(
		demo.getByRole('combobox', { name: 'Chọn môn làm thử' }),
	).toBeFocused()
	await page.keyboard.press('Tab')
	await page.keyboard.press('Tab')
	const change = demo.getByRole('button', { name: 'Đổi câu' })
	await expect(change).toBeFocused()
	await change.press('Space')
	await expect(demo.getByText(/Với đa thức q/)).toBeVisible()
	const first = page.getByText('Khách xem được gì?')
	const second = page.getByText('Đăng ký dự thi thế nào?')
	await first.press('Enter')
	await second.press('Space')
	await expect(page.getByText(/Bạn có thể đọc bảng tin/)).toBeVisible()
	await expect(
		page.getByText(/Kỳ thi thử và vòng tuyển trên hệ thống/),
	).toBeVisible()
	await second.press('Enter')
	await expect(
		page.getByText(/Kỳ thi thử và vòng tuyển trên hệ thống/),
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
		await page.getByRole('link', { name: 'Làm thử một câu' }).tap()
		const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
		await demo.getByRole('button', { name: 'B. 2ⁿ⁻¹' }).tap()
		await expect(demo.getByText(/Chính xác/)).toBeVisible()
		const deck = demo.getByRole('region', { name: 'Đề thi 2026' })
		const swipe = (from: number, to: number) =>
			deck.locator('.slide').evaluate(
				(node, [start, end]) => {
					const point = (x: number) =>
						new Touch({ identifier: 1, target: node, clientX: x, clientY: 140 })
					node.dispatchEvent(
						new TouchEvent('touchstart', {
							bubbles: true,
							touches: [point(start)],
						}),
					)
					node.dispatchEvent(
						new TouchEvent('touchend', {
							bubbles: true,
							changedTouches: [point(end)],
						}),
					)
				},
				[from, to],
			)
		await swipe(70, 230)
		await expect(deck.locator('.slide')).toHaveAttribute('aria-label', '8/8')
		await swipe(230, 70)
		await expect(deck.locator('.slide')).toHaveAttribute('aria-label', '1/8')
		await expect(deck.getByRole('button', { name: 'B. 2ⁿ⁻¹' })).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await demo
			.getByRole('tablist', { name: 'Mốc lịch thi' })
			.scrollIntoViewIfNeeded()
		await expect(page.locator('.landing-sky .night-sky')).toHaveCSS(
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

test('desktop navigation stays in view across landing sections', async ({
	page,
}) => {
	await page.goto('/')
	const chapters = page.locator('.chapter, .questions')
	const header = page.locator('.landing-header')
	await expect(chapters).toHaveCount(6)
	await expect(
		page.locator('.trail-line, #trail-progress, .pennant, .summit-flag'),
	).toHaveCount(0)
	for (const chapter of await chapters.all()) {
		await chapter.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
		await expect(chapter).toBeInViewport()
		await expect(header).toBeInViewport()
	}
	await expect(page.locator('.trail-controls, .landing-subjects')).toHaveCount(
		0,
	)
	await chapters
		.nth(1)
		.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
	await expect(header).toBeInViewport()
})

test('sample answers persist across questions and the empty feed offers tips', async ({
	page,
}) => {
	await page.route('**/posts', (route) => route.fulfill({ json: [] }))
	await page.goto('/')
	const change = page.getByRole('button', { name: 'Đổi câu' })
	await change.click()
	const one = page.getByRole('button', { name: 'A. 1', exact: true })
	await one.click()
	await expect(page.getByText(/X² \+ X − X²/)).toBeVisible()
	await change.click()
	await page
		.locator('#practice')
		.getByRole('button', { name: 'Nội dung trước' })
		.click()
	await expect(one).toHaveAttribute('aria-pressed', 'true')
	await page
		.locator('#home')
		.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
	await expect(
		page.locator('#home').getByText(/Chưa có bài viết nào trên bảng tin/),
	).toBeInViewport()
	await expect(
		page.locator('#home').getByRole('link', { name: /Mở bảng tin/ }),
	).toHaveAttribute('href', '/home')
})

test('mobile sky changes from clouds above the title to twinkling stars alone', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const hero = page.locator('.landing-sky')
	const clouds = hero.locator('.cloud')
	const dawn = hero.locator('.sky-dawn')
	const sky = hero.locator('.night-sky')
	await expect(dawn).toHaveCSS('opacity', '1')
	await expect(sky).toHaveCSS('opacity', '0')
	await expect(clouds).toHaveCount(2)
	const top = await page
		.getByRole('heading', { level: 1 })
		.evaluate((node) => node.getBoundingClientRect().top)
	for (const cloud of await clouds.all()) {
		expect(
			await cloud.evaluate((el) => el.getBoundingClientRect().bottom),
		).toBeLessThan(top)
		await expect(cloud).toHaveCSS('animation-name', /drift/)
	}
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	await expect(sky).toHaveCSS('opacity', '1')
	await expect(dawn).toHaveCSS('opacity', '0')
	await expect(page.locator('.bird-flock, .perch')).toHaveCount(0)
	await expect(sky.locator('.sky-star').first()).toHaveCSS(
		'animation-name',
		'twinkle',
	)
	await expect(
		page.locator('.night-sky .constellations, .night-sky polyline'),
	).toHaveCount(0)
	await expect(hero.locator('.plane-sky, .contrail, .night-plane')).toHaveCount(
		0,
	)
	await expect(clouds.first()).toHaveCSS('opacity', '0')
	await page.getByRole('button', { name: 'Dùng giao diện sáng' }).click()
	await expect(sky).toHaveCSS('opacity', '0')
	await expect(dawn).toHaveCSS('opacity', '1')
})

test('photographs overlap each scene boundary with or without motion', async ({
	page,
}) => {
	for (const [width, height, reducedMotion] of [
		[390, 844, 'no-preference'],
		[1440, 960, 'reduce'],
	] as const) {
		await page.setViewportSize({ width, height })
		await page.emulateMedia({ reducedMotion })
		await page.goto('/')
		const scenes = page.locator('.landing-hero, .chapter, .questions')
		await expect(scenes).toHaveCount(7)
		for (const scene of (await scenes.all()).slice(1)) {
			const photo = scene.locator('.landscape-photo')
			await expect(photo).toHaveCSS('mask-image', /linear-gradient/)
			await expect(photo).toHaveCSS('animation-name', 'none')
			const bounds = await photo.evaluate((node) => {
				const picture = node.getBoundingClientRect()
				const section = node.closest('section')?.getBoundingClientRect()
				const image = node.querySelector('img')?.getBoundingClientRect()
				if (!section || !image) throw new Error('Missing scene or image')
				return {
					overlap: section.top - picture.top,
					extendsPastEnd: picture.bottom - section.bottom,
					fullWidth:
						picture.left === section.left && picture.right === section.right,
					imageFillsPicture:
						image.width === picture.width && image.height === picture.height,
				}
			})
			expect(bounds.overlap).toBeGreaterThan(0)
			expect(bounds.extendsPastEnd).toBeGreaterThanOrEqual(0)
			expect(bounds.fullWidth).toBe(true)
			expect(bounds.imageFillsPicture).toBe(true)
		}
		const footer = await page.locator('.base-links').boundingBox()
		const questionsPhoto = await page
			.locator('.questions .landscape-photo')
			.boundingBox()
		if (!questionsPhoto || !footer) throw new Error('Missing FAQ transition')
		expect(questionsPhoto.y + questionsPhoto.height).toBeGreaterThan(footer.y)
	}
})

test('the header, sky and cards switch together without waiting for color transitions', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const toggle = page.locator('.appearance-toggle')
	await expect(toggle.locator('.lucide-moon')).toBeVisible()
	await expect(page.locator('.sample')).toHaveCount(5)
	for (const theme of ['dark', 'light', 'dark']) {
		const frame = await toggle.evaluate(async (button: HTMLButtonElement) => {
			button.click()
			await new Promise(requestAnimationFrame)
			function style(selector: string, pseudo?: string) {
				const el = document.querySelector(selector)
				if (!el) throw new Error(selector)
				return getComputedStyle(el, pseudo)
			}
			return {
				theme: document.documentElement.dataset.theme,
				saved: localStorage.getItem('olympic-theme'),
				header: style('.site-header', '::before').backgroundColor,
				landing: style('.landing').backgroundColor,
				previewText: style('.sample').color,
				stars: style('.night-sky').opacity,
				transitions: document
					.getAnimations()
					.filter(
						(a) =>
							a instanceof CSSTransition &&
							/color|opacity|filter/.test(a.transitionProperty),
					)
					.map((a) => a.transitionProperty),
			}
		})
		const dark = theme === 'dark'
		expect(frame).toEqual({
			theme,
			saved: theme,
			header: frame.landing,
			landing: dark ? 'rgb(9, 23, 45)' : 'rgb(232, 245, 255)',
			previewText: dark ? 'rgb(232, 245, 255)' : 'rgb(9, 40, 88)',
			stars: dark ? '1' : '0',
			transitions: [],
		})
		await expect(
			toggle.locator(dark ? '.lucide-sun' : '.lucide-moon'),
		).toBeVisible()
	}
})

test('stars vary in brightness without moving or animating in reduced motion', async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: 'dark' })
	await page.goto('/')
	const stars = page.locator('.night-sky .sky-star')
	await expect(stars).toHaveCount(24)
	const positions = () =>
		stars.evaluateAll((nodes) =>
			nodes.map((node) => {
				const { x, y } = node.getBoundingClientRect()
				return [x, y]
			}),
		)
	const initial = await positions()
	const durations = await stars.evaluateAll((nodes) =>
		nodes.map((node) => getComputedStyle(node).animationDuration),
	)
	expect(new Set(durations).size).toBeGreaterThan(3)
	await page.getByRole('button', { name: 'Dùng giao diện sáng' }).click()
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	expect(await positions()).toEqual(initial)
	await page.locator('.questions').scrollIntoViewIfNeeded()
	await expect(stars.first()).toHaveCSS('animation-play-state', 'paused')
	await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
	await expect(stars.first()).toHaveCSS('animation-play-state', 'running')
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await expect(stars.first()).toHaveCSS('animation-name', 'none')
})

test('each mobile preview has a heading, a full destination and room for interaction', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 740 })
	await page.goto('/')
	const cards = page.locator('.chapter')
	await expect(cards.locator('h2')).toHaveCount(5)
	const actions = cards.locator('.destination')
	expect(
		await actions.evaluateAll((links) =>
			links.map((link) => link.getAttribute('href')),
		),
	).toEqual(['/practice', '/contests', '/home', '/honors/ranking', '/honors'])
	await cards.getByRole('combobox').click()
	await page.getByRole('option', { name: 'Giải tích', exact: true }).click()
	await cards.getByRole('button', { name: 'C. 2', exact: true }).click()
	await expect(page.locator('#practice').getByRole('status')).toContainText(
		'Chính xác',
	)
	await cards.getByRole('tab', { name: /Đăng ký đội tuyển/ }).click()
	await expect(cards.getByText(/các trường gửi danh sách/)).toBeVisible()
	const fits = () =>
		cards.evaluateAll((nodes) =>
			nodes.every((node) => node.scrollWidth <= node.clientWidth),
		)
	expect(await fits()).toBe(true)
	const action = actions.nth(1)
	await action.hover()
	await action.locator('svg').evaluate((arrow) => {
		for (const animation of arrow.getAnimations()) animation.finish()
	})
	expect(await fits()).toBe(true)
})

test('illustrations stay separate from official destinations', async ({
	page,
}) => {
	await page.goto('/')
	const subjects = page.getByRole('combobox', { name: 'Chọn môn làm thử' })
	await subjects.press('Space')
	await expect(page.getByRole('option')).toHaveText([
		'Đại số tuyến tính',
		'Giải tích',
	])
	await page.keyboard.press('Escape')
	await expect(subjects).toBeFocused()
	await expect(page.locator('.landing')).not.toContainText('Tiếng Anh')
	await expect(
		page.getByRole('tablist', { name: 'Mốc lịch thi' }).getByRole('tab'),
	).toHaveCount(4)
	await expect(
		page.getByRole('heading', { name: 'Bài 5a', exact: true }),
	).toBeVisible()
	await expect(page.getByText('Đề thi 2026 · Bảng B')).toBeVisible()
	await expect(
		page.getByRole('link', { name: /Xem đề gốc Olympic Toán 2026, bài B.5a/ }),
	).toHaveAttribute('href', '/study/2026/dai-so-b.pdf#page=2')
	await page.getByRole('tab', { name: /Tập trung, 29\/03/ }).press('Enter')
	await expect(page.getByText(/Các đoàn đến Trường/)).toBeVisible()
	await expect(
		page.locator('#honors').getByRole('link', { name: /HUMG · 11\/04\/2026/ }),
	).toHaveAttribute('href', /humg.edu.vn\/tin-tuc\/.*-9290$/)
	await expect(
		page.locator('#honors').getByText(/Đội tuyển HUMG giành năm giải/),
	).toBeVisible()
	await expect(
		page.locator('#honors').getByRole('link', { name: /Tất cả tin HUMG/ }),
	).toHaveAttribute('href', '/humg')
	await expect(
		page.getByRole('link', { name: 'Lịch thi', exact: true }),
	).toHaveAttribute('href', '/contests')
})

test('a failed session check leaves examples available but guards account access', async ({
	page,
}) => {
	await page.route('**/auth/refresh', (route) => route.abort())
	await page.goto('/')
	await expect(page.getByRole('button', { name: 'Đổi câu' })).toBeVisible()
	await page.goto('/account')
	await expect(
		page.getByRole('heading', { name: 'Chưa thể kết nối' }),
	).toBeVisible()
})

test('the hero and chapters use distinct responsive mountain photos', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const photos = page.locator('.landing picture img')
	await expect(photos).toHaveCount(7)
	await expect(photos.first()).toHaveAttribute('fetchpriority', 'high')
	await expect(photos.first()).toHaveAttribute('loading', 'eager')
	await expect(photos.nth(1)).toHaveAttribute('loading', 'lazy')
	const sources = new Set<string>()
	for (const photo of await photos.all()) {
		await photo.scrollIntoViewIfNeeded()
		await expect(photo).toHaveAttribute('alt', '')
		await expect(photo).toHaveCSS(
			'object-fit',
			await photo.evaluate((img) =>
				img.closest('.summit-art') ? 'contain' : 'cover',
			),
		)
		await expect
			.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
			.toBe(828)
		const source = await photo.evaluate(
			(img: HTMLImageElement) => img.currentSrc,
		)
		expect(new URL(source).origin).toBe(new URL(page.url()).origin)
		sources.add(source)
	}
	expect(sources.size).toBe(7)
	await page.setViewportSize({ width: 1440, height: 900 })
	await photos.first().scrollIntoViewIfNeeded()
	await expect
		.poll(() =>
			photos.first().evaluate((img: HTMLImageElement) => img.naturalWidth),
		)
		.toBe(1920)
	await expect(photos.first()).toBeInViewport()
	await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	for (const photo of await photos.all()) {
		await photo.scrollIntoViewIfNeeded()
		await expect
			.poll(() =>
				photo.evaluate(
					(img: HTMLImageElement) =>
						img.complete && img.naturalWidth === 1920 && img.currentSrc,
				),
			)
			.toMatch(/night-1920/)
	}
})

test('mobile hero links share one row, respond to touch and respect reduced motion', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 568 })
	await page.goto('/')
	const register = page
		.locator('.landing-hero')
		.getByRole('link', { name: 'Tạo tài khoản' })
	const practice = page.getByRole('link', { name: 'Làm thử một câu' })
	await expect(register).toHaveAttribute('href', '/register')
	await expect(practice).toHaveAttribute('href', '#kham-pha')
	await page.evaluate(() => document.fonts.ready)
	for (const mode of ['no-preference', 'reduce'] as const) {
		await page.emulateMedia({ reducedMotion: mode })
		const link = mode === 'reduce' ? register : practice
		const animations = await link.evaluate((node) => {
			node.dispatchEvent(
				new PointerEvent('pointerenter', { pointerType: 'touch' }),
			)
			return node.querySelector('.glare-band')?.getAnimations().length
		})
		expect(animations).toBe(mode === 'reduce' ? 0 : 1)
	}
	await register.click()
	await expect(page).toHaveURL(/\/register$/)
})

test('mobile hero copy stays together above full photos and desktop aligns examples', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const sections = page.locator('.landing-hero, .chapter, .questions')
	const previews = page.locator('.sample')
	await expect(sections).toHaveCount(7)
	const checkScenes = async () => {
		const hero = sections.first()
		const layout = await hero.evaluate((node) => {
			const [title, copy, primary, secondary] = [
				...node.querySelectorAll('h1, p, a'),
			].map((el) => el.getBoundingClientRect())
			const photo = node.querySelector('img')?.getBoundingClientRect()
			if (!photo) throw new Error('Missing hero photo')
			return {
				titleGap: copy.top - title.bottom,
				actionGap: primary.top - copy.bottom,
				heights: [primary.height, secondary.height],
				sameRow:
					primary.top === secondary.top && primary.right < secondary.left,
				overlap: (primary.bottom - photo.top) / photo.height,
			}
		})
		for (const distance of [layout.titleGap, layout.actionGap]) {
			expect(distance).toBeGreaterThanOrEqual(8)
			expect(distance).toBeLessThanOrEqual(24)
		}
		expect(layout.sameRow).toBe(true)
		expect(layout.heights[0]).toBeGreaterThanOrEqual(48)
		expect(layout.heights[0]).toBe(layout.heights[1])
		expect(layout.overlap).toBeGreaterThan(0)
		expect(layout.overlap).toBeLessThan(0.3)
		expect(
			await previews.evaluateAll((nodes) =>
				nodes.every((node) => {
					const style = getComputedStyle(node)
					return (
						style.backgroundColor === 'rgba(0, 0, 0, 0)' &&
						style.boxShadow === 'none' &&
						style.borderTopWidth === '0px'
					)
				}),
			),
		).toBe(true)
	}
	await checkScenes()
	await page.getByRole('button', { name: 'Dùng giao diện tối' }).click()
	await page.setViewportSize({ width: 820, height: 1180 })
	await checkScenes()
	await page.setViewportSize({ width: 320, height: 568 })
	await page.getByRole('tab', { name: /Tập trung, 29\/03/ }).press('Enter')
	await page.locator('.questions').getByRole('button').first().press('Enter')
	await checkScenes()
	await page.setViewportSize({ width: 1440, height: 900 })
	await expect(sections.first().locator('img')).toHaveCSS('object-fit', 'cover')
	for (const section of (await sections.all()).slice(1)) {
		const photo = section.locator('picture img')
		await expect(photo).toHaveCSS('object-fit', 'cover')
	}
	for (const index of [0, 1, 2, 3, 4]) {
		await expect(previews.nth(index)).toHaveCSS(
			'background-color',
			'rgba(0, 0, 0, 0)',
		)
		await expect(previews.nth(index)).toHaveCSS('box-shadow', 'none')
	}
	await expect(previews.locator('.preview-carousel')).toHaveCount(1)
	const positions = await previews.evaluateAll((nodes) =>
		nodes.map((node) => Math.round(node.getBoundingClientRect().left)),
	)
	expect(positions[1]).toBe(positions[3])
	expect(positions[2]).toBe(positions[4])
	expect(positions[0]).toBeGreaterThan(positions[1])
	expect(positions[2]).toBeGreaterThan(positions[0])
	const faqLeft = await page
		.locator('#hoi-dap .groups')
		.evaluate((node) => Math.round(node.getBoundingClientRect().left))
	expect(faqLeft).toBe(positions[0])
})

test('practice stays on the selected question until the visitor advances', async ({
	page,
}) => {
	await page.clock.install()
	await page.goto('/')
	const deck = page.getByRole('region', { name: 'Đề thi 2026' })
	await deck.scrollIntoViewIfNeeded()
	await page.clock.fastForward(16000)
	await expect(deck.locator('.slide')).toHaveAttribute('aria-label', '1/8')
	await deck.getByRole('button', { name: 'Đổi câu' }).click()
	await expect(deck.locator('.slide')).toHaveAttribute('aria-label', '2/8')
	await deck.getByRole('combobox').click()
	await page.getByRole('option', { name: 'Giải tích', exact: true }).click()
	await expect(deck.locator('.slide')).toHaveAttribute('aria-label', '1/8')
})

test('registration and footer keep guest destinations and mobile navigation clear', async ({
	page,
}) => {
	for (const width of [360, 390, 1440]) {
		await page.setViewportSize({ width, height: width === 360 ? 640 : 844 })
		await page.goto('/')
		await expect(page.locator('h1')).toHaveCount(1)
		await expect(
			page.locator('#contests').getByRole('heading', { level: 2, name: 'Lịch thi' }),
		).toBeVisible()
		await expect(
			page.locator('#contests').getByRole('heading', {
				level: 3,
				name: 'Olympic Toán học sinh viên toàn quốc 2027',
			}),
		).toBeVisible()
		await expect(page.locator('#dang-ky, .closing')).toHaveCount(0)
		const links = page.locator('.landing-actions a')
		await expect(links).toHaveText(['Làm thử một câu', 'Tạo tài khoản'])
		expect(
			await links.evaluateAll((nodes) =>
				nodes.map((a) => a.getAttribute('href')),
			),
		).toEqual(['#kham-pha', '/register'])
		const footer = page.locator('footer')
		expect(
			await footer
				.locator('a')
				.evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href'))),
		).toEqual([
			'https://humg.edu.vn/',
			'/practice?view=notes',
			'/teams',
			'/humg',
			'/register',
			'/login',
			'/forgot-password',
			'#dau-trang',
		])
		await page.evaluate(() =>
			scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
		)
		const top = footer.getByRole('link', { name: 'Về đầu trang' })
		await expect(top).toBeInViewport({ ratio: 1 })
		if (width < 768) {
			const nav = page.locator('.landing-header nav')
			await expect(nav).toHaveCSS('position', 'fixed')
			expect(
				await top.evaluate((e) => e.getBoundingClientRect().bottom),
			).toBeLessThanOrEqual(
				await nav.evaluate((e) => e.getBoundingClientRect().top),
			)
		}
		await top.press('Enter')
		await expect(page.locator('h1')).toBeInViewport()
	}
})

test('the national schedule changes at Vietnam midnight and stays separate from platform entries', async ({
	page,
}) => {
	await page.clock.install({ time: new Date('2027-03-28T16:59:30Z') })
	await page.goto('/')
	const event = page.getByRole('region', {
		name: 'Lịch Olympic Toán sinh viên 2027',
	})
	await expect(event.locator('.olympiad-overview, .timeline-today')).toHaveCount(
		0,
	)
	await expect(event.getByRole('status')).toContainText('Còn 1 ngày')
	await expect(
		event.getByRole('link', { name: /Thông báo số 1/ }),
	).toHaveAttribute('href', /www\.vms\.org\.vn\/post\/thong-bao-so-1-.*2027$/)
	await expect(
		event.getByRole('link', { name: 'Thêm vào lịch' }),
	).toHaveAttribute('download', 'Olympic-Toan-2027.ics')
	await page.clock.fastForward(31000)
	await expect(event.getByRole('status')).toContainText('Đang diễn ra')
	await page.getByRole('link', { name: 'Lịch thi', exact: true }).click()
	await expect(page).toHaveURL(/\/contests$/)
	await expect(event.getByText('Đang diễn ra')).toBeVisible()
	await expect(
		event.getByRole('button', { name: 'Đăng ký', exact: true }),
	).toHaveCount(0)
	await expect(event.locator('dt').first()).toBeVisible()
	await event.getByText('Hạn đăng ký đội tuyển').click()
	await expect(event.getByText(/các trường gửi danh sách/)).toBeVisible()
	await expect(event.locator('dt')).toHaveCount(4)
	await expect(event.getByText('Tổng kết và trao giải')).toBeVisible()
	await page.getByLabel('Môn', { exact: true }).click()
	await page.getByRole('option', { name: 'Tiếng Anh', exact: true }).click()
	await expect(event).toHaveCount(0)
})

test('timeline selection keeps the elapsed progress and follows the keyboard', async ({
	page,
}) => {
	await page.clock.install({ time: new Date('2027-03-31T05:00:00Z') })
	await page.goto('/')
	const event = page.getByRole('region', {
		name: 'Lịch Olympic Toán sinh viên 2027',
	})
	const timeline = page.getByRole('tablist', { name: 'Mốc lịch thi' })
	const tabs = timeline.getByRole('tab')
	const current = tabs.nth(2)
	const next = tabs.nth(3)
	const elapsed = page.locator('.timeline-elapsed')
	await expect(tabs).toHaveCount(4)
	await expect(elapsed).toHaveAttribute('style', /width: 0%/)
	await timeline.scrollIntoViewIfNeeded()
	await expect(event.getByRole('status')).toContainText(
		'Hôm nay 31/03 (giờ Việt Nam)',
	)
	await expect(page.locator('.timeline-now')).toHaveCount(1)
	await expect(current).toHaveAttribute('aria-selected', 'true')
	await expect(elapsed).toHaveAttribute('style', /width: 64\.2857/)
	const progress = await elapsed.getAttribute('style')
	await current.press('ArrowRight')
	await expect(next).toBeFocused()
	await expect(next).toHaveAttribute('aria-selected', 'true')
	await expect(page.getByRole('tabpanel')).toContainText(
		'Tổng kết và trao giải',
	)
	await expect(elapsed).toHaveAttribute('style', progress ?? '')
})

test('timeline clamps before, during and after dates and respects reduced motion', async ({
	page,
}) => {
	for (const [iso, expectedWidth, expectedStatus] of [
		['2026-12-31T05:00:00Z', 'width: 0%', 'Còn 88 ngày'],
		['2027-03-29T00:00:00+07:00', 'width: 28.5714', 'Đang diễn ra'],
		['2027-04-04T00:00:00+07:00', 'width: 100%', 'Đã kết thúc'],
	] as const) {
		await page.emulateMedia({ reducedMotion: 'reduce' })
		await page.clock.setFixedTime(new Date(iso))
		await page.goto('/')
		const event = page.getByRole('region', {
			name: 'Lịch Olympic Toán sinh viên 2027',
		})
		const elapsed = page.locator('.timeline-elapsed')
		await expect(elapsed).toHaveAttribute('style', new RegExp(expectedWidth))
		await expect(elapsed).toHaveCSS('transition-duration', '0s')
		await expect(page.locator('.timeline-now')).toHaveCount(1)
		await expect(event.getByRole('status')).toContainText(expectedStatus)
	}
})

test('ranking previews switch subjects without mixing standings', async ({
	page,
}) => {
	await page.route('**/rankings/individual*', (route) => {
		const subject = new URL(route.request().url()).searchParams.get('subject')
		return route.fulfill({
			json: {
				items: [
					{ id: '1', name: subject === 'CAL' ? 'Minh' : 'Anh', score: 1500 },
				],
			},
		})
	})
	await page.goto('/')
	const ranking = page.locator('#honors-ranking')
	const active = ranking.locator('.standings')
	await expect(active).toContainText('Anh')
	await ranking.getByRole('button', { name: 'Giải tích' }).click()
	await expect(
		ranking.getByRole('button', { name: 'Giải tích' }),
	).toHaveAttribute('aria-pressed', 'true')
	await expect(active).toContainText('Minh')
	await expect(active).not.toContainText('Anh')
})

test('published posts replace the illustrated conversation and hidden posts stay out', async ({
	page,
}) => {
	await page.route('**/posts', (route) =>
		route.fulfill({
			json: [
				{
					id: 'hidden',
					hidden: true,
					title: 'Bài đã ẩn',
					body: 'Không hiển thị',
					author: { id: 'a0', name: 'Ẩn danh' },
				},
				{
					id: 'published',
					hidden: false,
					title: 'Hỏi về ma trận',
					body: 'Khi nào ma trận khả nghịch?',
					author: { id: 'a1', name: 'Sinh viên HUMG' },
				},
			],
		}),
	)
	await page.goto('/')
	const feed = page.locator('#home')
	await expect(feed).toContainText('Bài viết mới')
	await expect(feed).toContainText('Hỏi về ma trận')
	await expect(feed).not.toContainText(/Bài đã ẩn|Trao đổi minh họa/)
	await expect(feed.getByRole('link', { name: 'Đọc bài' })).toHaveAttribute(
		'href',
		'/posts/published',
	)
})
