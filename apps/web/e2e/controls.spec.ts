import { expect, test, type Page } from '@playwright/test'

async function session(page: Page, role?: 'student' | 'admin') {
	const user = {
		id: 'controls-test',
		email: 'controls@example.test',
		displayName: 'Người dùng kiểm thử',
		role,
	}
	await page.route('**/api/v1/**', async (route) => {
		const { pathname } = new URL(route.request().url())
		if (pathname.endsWith('/auth/refresh')) {
			return role
				? route.fulfill({
						json: { user, accessToken: 'fixture', expiresIn: 900 },
					})
				: route.fulfill({ status: 401, json: {} })
		}
		if (pathname.endsWith('/auth/me')) return route.fulfill({ json: user })
		if (pathname.endsWith('/auth/providers')) return route.fulfill({ json: {} })
		if (pathname.endsWith('/account/google'))
			return route.fulfill({ json: { linked: true } })
		if (pathname.endsWith('/admin/users'))
			return route.fulfill({ json: { users: [] } })
		return route.fulfill({ json: [] })
	})
}

test('guest can select by keyboard and move between schedule entries', async ({
	page,
}) => {
	await session(page)
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/')
	await page.getByRole('link', { name: 'Làm thử một câu' }).click()
	const subject = page.getByRole('combobox', { name: 'Chọn môn làm thử' })
	await subject.press('Space')
	const current = page.getByRole('option', { name: 'Đại số tuyến tính' })
	await expect(current).toBeFocused()
	await page.keyboard.press('ArrowDown')
	const calculus = page.getByRole('option', { name: 'Giải tích' })
	await expect(calculus).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(subject).toHaveText('Giải tích')
	await expect(subject).toBeFocused()

	const schedule = page.locator('.agenda').getByRole('button')
	await schedule.first().press('Enter')
	await expect(schedule.first()).toHaveAttribute('aria-expanded', 'true')
	await page.keyboard.press('ArrowDown')
	await expect(schedule.nth(1)).toBeFocused()
	await page.keyboard.press('Space')
	await expect(schedule.first()).toHaveAttribute('aria-expanded', 'false')
	await expect(schedule.nth(1)).toHaveAttribute('aria-expanded', 'true')
})

test('account disclosures expose state and retain the lecturer draft', async ({
	page,
}) => {
	await session(page, 'student')
	await page.goto('/account')
	const google = page.getByRole('button', {
		name: 'Đã liên kết Google',
		exact: true,
	})
	const lecturer = page.getByRole('button', {
		name: 'Yêu cầu quyền giảng viên',
		exact: true,
	})
	for (const trigger of [google, lecturer]) {
		await expect(trigger).toHaveAttribute('aria-expanded', 'false')
		await trigger.press('Space')
		await expect(trigger).toHaveAttribute('aria-expanded', 'true')
		expect((await trigger.boundingBox())?.height).toBeGreaterThanOrEqual(44)
	}
	const message = page.getByLabel(/Khoa, bộ môn/)
	await message.fill('Thông tin giảng dạy thử nghiệm')
	await lecturer.press('Enter')
	await expect(message).toBeHidden()
	await lecturer.press('Enter')
	await expect(message).toHaveValue('Thông tin giảng dạy thử nghiệm')
})

test('admin directory submits the selected role and can clear it', async ({
	page,
}) => {
	await session(page, 'admin')
	await page.goto('/manage/admin')
	const filter = page.getByRole('combobox', { name: 'Lọc theo vai trò' })
	await filter.press('Space')
	await expect(
		page.getByRole('option', { name: 'Tất cả vai trò' }),
	).toBeFocused()
	await page.keyboard.press('Escape')
	await expect(filter).toBeFocused()

	for (const [label, role] of [
		['Giảng viên', 'lecturer'],
		['Tất cả vai trò', null],
	] as const) {
		await filter.click()
		await page.getByRole('option', { name: label, exact: true }).click()
		const request = page.waitForRequest((r) => {
			const url = new URL(r.url())
			return (
				url.pathname.endsWith('/admin/users') &&
				url.searchParams.get('role') === role
			)
		})
		await page.getByRole('button', { name: 'Tìm kiếm', exact: true }).click()
		await request
		await expect(filter).toHaveText(label)
	}
})

test('report dialog keeps the Select popup in its focus scope and submits the reason', async ({
	page,
}) => {
	await session(page, 'student')
	const emptyRef = { id: '', name: '' }
	await page.route('**/api/v1/posts/control-post', (route) =>
		route.fulfill({
			json: {
				id: 'control-post',
				author: {
					id: 'author',
					name: 'Tên tác giả',
					rating: 1200,
					title: '',
					frame: '',
					avatar: '',
					school: '',
				},
				team: emptyRef,
				award: emptyRef,
				set: emptyRef,
				members: [],
				subject: 'ALG',
				kind: 'Thảo luận',
				title: 'Bài kiểm thử',
				body: 'Nội dung kiểm thử.',
				createdAt: '2027-01-02T07:00:00Z',
				likes: 0,
				commentCount: 0,
				liked: false,
				saved: false,
				hidden: false,
				comments: [],
			},
		}),
	)
	await page.route('**/api/v1/posts/control-post/reports', (route) =>
		route.fulfill({ status: 204 }),
	)
	await page.goto('/posts/control-post')
	await page.getByRole('button', { name: 'Báo cáo', exact: true }).click()
	const dialog = page.getByRole('dialog', { name: 'Báo cáo nội dung' })
	const reason = dialog.getByRole('combobox', { name: /Lý do/ })
	await reason.press('Space')
	await expect(
		dialog.getByRole('option', { name: 'Nội dung trùng lặp' }),
	).toBeFocused()
	await page.keyboard.press('Escape')
	await expect(dialog).toBeVisible()
	await expect(reason).toBeFocused()
	await reason.click()
	await dialog.getByRole('option', { name: 'Thông tin sai lệch' }).click()
	const request = page.waitForRequest('**/api/v1/posts/control-post/reports')
	await dialog.getByRole('button', { name: 'Gửi báo cáo' }).click()
	expect((await request).postDataJSON()).toMatchObject({
		reason: 'Thông tin sai lệch',
	})
	await expect(dialog).toBeHidden()
})
