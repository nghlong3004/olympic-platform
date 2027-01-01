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
	await expect(
		demo.locator('.trail-chapter').first().getByRole('status'),
	).toContainText('Ghép mỗi tập con')
	const answer = demo.getByRole('button', { name: 'B. 2ⁿ⁻¹' })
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
	await page.getByRole('link', { name: 'Làm thử một câu' }).press('Enter')
	const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
	await expect(demo).toBeInViewport()
	await page.keyboard.press('Tab')
	await expect(
		demo.getByRole('button', { name: 'Tạm dừng tự chuyển' }).first(),
	).toBeFocused()
	await page.keyboard.press('Tab')
	await page.keyboard.press('Tab')
	const change = demo.getByRole('button', { name: 'Đổi câu' })
	await expect(change).toBeFocused()
	await change.press('Space')
	await expect(demo.getByText(/Với đa thức q/)).toBeVisible()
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
		await page.getByRole('link', { name: 'Làm thử một câu' }).tap()
		const demo = page.getByRole('region', { name: 'Khám phá tính năng' })
		await demo.getByRole('button', { name: 'B. 2ⁿ⁻¹' }).tap()
		await expect(demo.getByText(/Chính xác/)).toBeVisible()
		const deck = demo.getByRole('region', { name: 'Đề thi 2026' })
		const swipe = (from: number, to: number) =>
			deck.locator('.preview-track').evaluate(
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
		await expect(deck.locator('.preview-bar')).toContainText('8/8')
		await swipe(230, 70)
		await expect(deck.locator('.preview-bar')).toContainText('1/8')
		await expect(deck.getByRole('button', { name: 'B. 2ⁿ⁻¹' })).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await demo
			.getByText('Trường Đại học Quảng Nam', { exact: true })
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
	const chapters = page.locator('.trail-chapter')
	const header = page.locator('.landing-header')
	await expect(chapters).toHaveCount(7)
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
	await expect(page.getByText('X² + X − X²')).toBeVisible()
	await change.click()
	await page
		.locator('#practice')
		.getByRole('button', { name: 'Nội dung trước' })
		.click()
	await expect(one).toHaveAttribute('aria-pressed', 'true')
	await page
		.locator('#home')
		.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
	await page.getByRole('button', { name: 'Nội dung tiếp theo' }).click()
	await expect(page.getByText('Hỏi về một bước cụ thể')).toBeInViewport()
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

test('the summit fades out over the valley and returns on upward scroll', async ({
	page,
}) => {
	await page.goto('/')
	const summit = page.locator('.landing-summit')
	const valley = page.locator('#practice .landscape-photo')
	await expect(page.locator('.sky-dawn')).toHaveCount(1)
	await expect(summit).toHaveCSS('opacity', '1')
	await expect(valley).toHaveCSS('opacity', '0')
	await page.evaluate(() =>
		window.scrollTo({ top: innerHeight * 0.4, behavior: 'instant' }),
	)
	for (const layer of [summit, valley]) {
		await expect
			.poll(() =>
				layer.evaluate((el) => {
					const opacity = Number(getComputedStyle(el).opacity)
					return opacity > 0 && opacity < 1
				}),
			)
			.toBe(true)
	}
	await page
		.locator('#kham-pha')
		.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
	await expect(summit).toHaveCSS('opacity', '0')
	await expect(valley).toHaveCSS('opacity', '1')
	await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
	await expect(summit).toHaveCSS('opacity', '1')
	await expect(valley).toHaveCSS('opacity', '0')
})

test('the header, sky and cards switch together without waiting for color transitions', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const toggle = page.locator('.appearance-toggle')
	await expect(toggle.locator('.lucide-moon')).toBeVisible()
	await expect(page.locator('.feature-example')).toHaveCount(5)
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
				previewText: style('.feature-example').color,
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
	await page.locator('.landing-faq').scrollIntoViewIfNeeded()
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
	const cards = page.locator('.feature-example')
	await expect(cards.locator('.preview-bar strong')).toHaveCount(5)
	await expect(cards.locator('.preview-bar strong svg')).toHaveCount(0)
	const actions = cards.locator('.preview-action')
	expect(
		await actions.evaluateAll((links) =>
			links.map((link) => link.getAttribute('href')),
		),
	).toEqual(['/practice', '/contests', '/honors/ranking', '/home', '/honors'])
	const subject = cards.getByRole('button', { name: 'Giải tích', exact: true })
	await subject.click()
	await expect(subject).toHaveAttribute('aria-pressed', 'true')
	await cards.getByRole('button', { name: 'C. 2', exact: true }).click()
	await expect(cards.getByRole('status')).toContainText('Chính xác')
	await cards.getByRole('button', { name: '12/03' }).click()
	await expect(cards.getByText('Hạn đăng ký đội tuyển')).toBeVisible()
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
	const subjects = page.getByRole('group', { name: 'Chọn môn làm thử' })
	await expect(subjects.getByRole('button')).toHaveText([
		'Đại số tuyến tính',
		'Giải tích',
	])
	await expect(page.locator('.landing')).not.toContainText('Tiếng Anh')
	await expect(
		page.locator('.olympiad-schedule .preview-steps button'),
	).toHaveCount(4)
	await expect(
		page.getByRole('link', { name: /Phỏng theo bài B.5a/ }),
	).toHaveAttribute('href', '/study/2026/dai-so-b.pdf#page=2')
	await page.getByRole('button', { name: '29/03' }).press('Enter')
	await expect(page.getByText('Tập trung tại Quảng Nam')).toBeVisible()
	await expect(
		page.locator('#honors').getByRole('link', { name: /HUMG · 11\/04\/2026/ }),
	).toHaveAttribute('href', /humg.edu.vn\/tin-tuc\/.*-9290$/)
	await page
		.locator('#honors')
		.getByRole('button', { name: 'Tiếp theo' })
		.click()
	await expect(page.getByText(/HUMG giành giải Nhất Đại số/)).toBeVisible()
	await expect(
		page.getByRole('link', { name: 'Lịch thi chính thức' }),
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
	await expect(photos).toHaveCount(8)
	await expect(photos.first()).toHaveAttribute('fetchpriority', 'high')
	await expect(photos.first()).toHaveAttribute('loading', 'eager')
	await expect(photos.nth(1)).toHaveAttribute('loading', 'lazy')
	const sources = new Set<string>()
	for (const photo of await photos.all()) {
		await photo.scrollIntoViewIfNeeded()
		await expect(photo).toHaveAttribute('alt', '')
		await expect(photo).toHaveCSS('object-fit', 'contain')
		await expect
			.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
			.toBe(828)
		const source = await photo.evaluate(
			(img: HTMLImageElement) => img.currentSrc,
		)
		expect(new URL(source).origin).toBe(new URL(page.url()).origin)
		sources.add(source)
	}
	expect(sources.size).toBe(8)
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
			.toMatch(/(night|stars)-1920/)
	}
})

test('mobile hero links share one row, respond to touch and respect reduced motion', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 568 })
	await page.goto('/')
	const register = page.getByRole('link', { name: 'Tạo tài khoản' })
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

test('mobile hero copy stays together above full photos and desktop alternates panels', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const sections = page.locator('.landing-hero, .trail-chapter')
	const previews = page.locator('.feature-example')
	await expect(sections).toHaveCount(8)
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
		const geometry = await page.locator('.trail-chapter').evaluateAll((nodes) =>
			nodes.map((node) => {
				const photo = node.querySelector('picture img')
				const copy = node.querySelector('.trail-copy h2, .landing-inner h2')
				if (!photo || !copy) throw new Error('Missing photo or copy')
				const frame = photo.getBoundingClientRect()
				return {
					width: frame.width,
					overlap:
						(frame.bottom - copy.getBoundingClientRect().top) / frame.height,
					fit: getComputedStyle(photo).objectFit,
				}
			}),
		)
		for (const scene of geometry) {
			expect(scene.fit).toBe('contain')
			expect(scene.width).toBe(page.viewportSize()?.width)
			expect(scene.overlap).toBeGreaterThan(0.18)
			expect(scene.overlap).toBeLessThanOrEqual(0.4)
		}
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
	await page.getByRole('button', { name: '29/03' }).press('Enter')
	await page.locator('.landing-faq summary').first().press('Enter')
	await checkScenes()
	await page.setViewportSize({ width: 1440, height: 900 })
	await expect(sections.first().locator('img')).toHaveCSS('object-fit', 'cover')
	for (const index of [0, 1, 2, 3, 4]) {
		await expect(previews.nth(index)).toHaveCSS(
			'background-color',
			'rgba(0, 0, 0, 0)',
		)
		await expect(previews.nth(index)).toHaveCSS('box-shadow', 'none')
	}
	await expect(previews.locator('.preview-carousel')).toHaveCount(5)
	const positions = await previews.evaluateAll((nodes) =>
		nodes.map((node) => node.getBoundingClientRect().left < innerWidth / 2),
	)
	expect(positions).toEqual([true, false, true, false, true])
})

test('visible previews advance, pause for answers and respect reduced motion', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.clock.install()
	await page.route('**/posts', (route) => route.fulfill({ json: [] }))
	await page.goto('/')
	const questions = page.getByRole('region', { name: 'Đề thi 2026' })
	const community = page.getByRole('region', { name: 'Gợi ý chia sẻ' })
	const stories = page.getByRole('region', { name: 'Tin từ HUMG' })
	// Let the intersection observer see the new viewport before jumping the clock.
	const afterPaint = () =>
		page.evaluate(
			() =>
				new Promise<void>((done) =>
					requestAnimationFrame(() => requestAnimationFrame(() => done())),
				),
		)
	const active = (area: typeof questions) =>
		area.locator('.preview-slide[aria-hidden="false"]')
	for (const area of [community, stories, questions]) {
		await area.evaluate((el) =>
			el.scrollIntoView({ block: 'center', behavior: 'instant' }),
		)
		await expect(area).toBeInViewport({ ratio: 0.6 })
		await afterPaint()
		const first = await active(area).innerText()
		await page.clock.fastForward(area === questions ? 15100 : 8100)
		await expect(active(area)).not.toHaveText(first)
		await expect(area.locator('.preview-bar')).toContainText('2/')
	}
	await questions.getByRole('button', { name: 'A. 1', exact: true }).click()
	await expect(questions.getByRole('status')).toContainText('Chính xác')
	await page.clock.fastForward(16000)
	await expect(questions.locator('.preview-bar')).toContainText('2/8')
	await questions.getByRole('button', { name: 'Tiếp tục tự chuyển' }).click()
	await page.mouse.move(1, 1)
	await afterPaint()
	await page.clock.fastForward(16000)
	await expect(questions.locator('.preview-bar')).toContainText('3/8')
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await expect(
		questions.getByRole('button', { name: 'Tạm dừng tự chuyển' }),
	).toHaveCount(0)
	await page.clock.fastForward(16000)
	await expect(questions.locator('.preview-bar')).toContainText('3/8')
	await questions.getByRole('button', { name: 'Đổi câu' }).click()
	await expect(questions.locator('.preview-bar')).toContainText('4/8')
})

test('the national schedule changes at Vietnam midnight and stays separate from platform entries', async ({
	page,
}) => {
	await page.clock.install({ time: new Date('2027-03-28T16:59:30Z') })
	await page.goto('/')
	const event = page.getByRole('region', {
		name: 'Lịch Olympic Toán sinh viên 2027',
	})
	await expect(event.getByText('Còn 1 ngày')).toBeVisible()
	await expect(
		event.getByRole('link', { name: /Thông báo số 1/ }),
	).toHaveAttribute('href', /www\.vms\.org\.vn\/post\/thong-bao-so-1-.*2027$/)
	await expect(
		event.getByRole('link', { name: 'Thêm vào lịch' }),
	).toHaveAttribute('download', 'Olympic-Toan-2027.ics')
	await page.clock.fastForward(31000)
	await expect(event.getByText('Đang diễn ra')).toBeVisible()
	await page.getByRole('link', { name: 'Xem lịch thi', exact: true }).click()
	await expect(page).toHaveURL(/\/contests$/)
	await expect(event.getByText('Đang diễn ra')).toBeVisible()
	await expect(event.getByRole('button', { name: 'Đăng ký' })).toHaveCount(0)
	await expect(event.locator('dt').first()).toBeVisible()
	await event.getByText('Hạn đăng ký đội tuyển').click()
	await expect(event.getByText(/các trường gửi danh sách/)).toBeVisible()
	await expect(event.locator('dt')).toHaveCount(4)
	await expect(event.getByText('Tổng kết và trao giải')).toBeVisible()
	await page.getByLabel('Môn', { exact: true }).selectOption('ENG')
	await expect(event).toHaveCount(0)
})

test('milestones advance under the pointer, pause on selection and follow motion preferences', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.clock.install({ time: new Date('2027-01-03T02:00:00Z') })
	await page.goto('/')
	const schedule = page.getByRole('region', { name: 'Lịch trình' })
	await schedule.evaluate((el) =>
		el.scrollIntoView({ block: 'center', behavior: 'instant' }),
	)
	await schedule.hover()
	await expect(schedule.locator('.is-running')).toHaveCount(1)
	const date = (name: string) => schedule.getByRole('button', { name })
	await expect(date('12/03')).toHaveAttribute('aria-pressed', 'true')
	await page.clock.fastForward(5600)
	await expect(date('29/03')).toHaveAttribute('aria-pressed', 'true')
	await expect(schedule.getByText('Tập trung tại Quảng Nam')).toBeVisible()
	await date('03/04').click()
	await page.clock.fastForward(12000)
	await expect(date('03/04')).toHaveAttribute('aria-pressed', 'true')
	await expect(schedule.locator('.is-running')).toHaveCount(0)
	await schedule.getByRole('button', { name: 'Tiếp tục tự chuyển' }).click()
	await page.clock.fastForward(5600)
	await expect(date('12/03')).toHaveAttribute('aria-pressed', 'true')
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await expect(
		schedule.getByRole('button', { name: 'Tạm dừng tự chuyển' }),
	).toHaveCount(0)
	await page.clock.fastForward(11000)
	await expect(date('12/03')).toHaveAttribute('aria-pressed', 'true')
	await date('30/03').press('Enter')
	await expect(schedule.getByText('Khai mạc kỳ thi')).toBeVisible()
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
	const active = ranking.locator('.preview-slide[aria-hidden="false"]')
	await expect(active).toContainText('Anh')
	await ranking.getByRole('button', { name: 'Môn tiếp theo' }).click()
	await expect(active).toContainText('Giải tích')
	await expect(active).toContainText('Minh')
	await expect(active).not.toContainText('Anh')
})
