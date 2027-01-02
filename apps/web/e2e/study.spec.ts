import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { PDFDocument } from 'pdf-lib'

const subject = 'CAL'
const topic = 'Đạo hàm và tích phân'
const exercise = {
	id: 'Q1',
	subject,
	topic,
	kind: 'number',
	text: 'Tính đạo hàm của f(x) = x tại 0.',
	options: [],
}
const practice = {
	id: 'S1',
	name: 'Luyện đạo hàm',
	subject,
	topic,
	source: 'Tự biên soạn',
	minutes: 10,
	saved: false,
	goal: 'Tìm đạo hàm.',
	questions: [
		{ id: 'Q1', kind: 'number', state: 'correct' },
		{ id: 'Q2', kind: 'number', state: 'wrong' },
	],
}
async function member(page: Page, role: 'student' | 'lecturer') {
	const user = { id: 'u', email: 'user@example.test', displayName: 'An', role }
	await page.route('**/api/v1/auth/refresh', (r) =>
		r.fulfill({ json: { accessToken: 'test-token', expiresIn: 900, user } }),
	)
	await page.route('**/api/v1/notifications', (r) => r.fulfill({ json: [] }))
	await page.route('**/api/v1/profiles/u', (r) =>
		r.fulfill({ json: { ...user, avatar: '' } }),
	)
	await page.route('**/api/v1/posts?*', (r) => r.fulfill({ json: [] }))
	await page.route('**/api/v1/practice/catalog', (r) =>
		r.fulfill({ json: { sets: [practice] } }),
	)
}

test('all four guides have a matching student worksheet and a separate answer page', async ({
	page,
}) => {
	await page.goto('/practice?view=notes')
	const downloads = page.locator('.guide-shelf a[download]')
	await expect(downloads).toHaveCount(4)
	const files = await downloads.evaluateAll((links) =>
		links.map((link) => link.getAttribute('href')),
	)
	expect(files).toHaveLength(4)
	for (const path of files) {
		if (!path) throw Error('Missing guide URL')
		for (const sheet of [true, false]) {
			const url = sheet ? path.replace(/\.pdf$/, '-phieu.pdf') : path
			const bytes = await page.evaluate(
				async (url) =>
					Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer())),
				url,
			)
			const pdf = await PDFDocument.load(new Uint8Array(bytes))
			expect(pdf.getPageCount()).toBe(sheet ? 2 : 3)
		}
	}
})

test('read a guide, view its PDF and check answers without an account', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 760 })
	await page.goto('/practice')
	await page.getByRole('link', { name: /Tài liệu ôn tập/ }).click()
	await expect(page.getByRole('link', { name: 'Đọc chuyên đề' })).toHaveCount(4)
	await page.getByLabel('Môn học').click()
	await page
		.getByRole('option', { name: 'Đại số tuyến tính', exact: true })
		.click()
	await expect(page.getByRole('link', { name: 'Đọc chuyên đề' })).toHaveCount(2)
	await page.getByRole('searchbox').fill('dinh thuc')
	await page
		.getByRole('link', { name: 'Ma trận và định thức', exact: true })
		.click()
	await expect(
		page.getByRole('heading', { name: 'Kiến thức cần nhớ' }),
	).toBeVisible()
	await page.getByRole('button', { name: 'Mở PDF' }).click()
	const reader = page.getByRole('dialog', {
		name: 'Ma trận và định thức',
		exact: true,
	})
	await expect(
		reader.getByRole('img', { name: 'Trang 1 trong 3' }),
	).toBeVisible()
	await reader.getByRole('button', { name: 'Đóng tài liệu' }).click()
	await page.getByRole('button', { name: 'Tự luyện', exact: true }).click()
	await page.getByRole('button', { name: 'Xem gợi ý' }).click()
	await expect(
		page.getByText('Lấy tích đường chéo chính trừ tích đường chéo phụ.', {
			exact: true,
		}),
	).toBeVisible()
	for (const [i, letter] of ['A', 'C', 'A', 'A'].entries()) {
		await page
			.getByRole('button', { name: new RegExp('^' + letter + '\\.') })
			.click()
		if (!i) await expect(page.getByText(/Đáp án đúng là B/)).toBeVisible()
		await page
			.getByRole('button', { name: i === 3 ? 'Xem kết quả' : 'Câu tiếp theo' })
			.click()
	}
	await expect(
		page.getByRole('heading', { name: /đúng 3\/4 câu/ }),
	).toBeVisible()
	await page.getByRole('button', { name: 'Làm lại' }).click()
	await expect(
		page.getByRole('heading', { name: /Tự luyện · Câu 1/ }),
	).toBeVisible()
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
})

test('students save a guide, resume a matching set and reject unrelated set links', async ({
	page,
}) => {
	await member(page, 'student')
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/practice?view=notes')
	await page.getByRole('button', { name: 'Lưu ' + topic }).click()
	await page.reload()
	await page.getByRole('button', { name: 'Đã lưu', exact: true }).click()
	await expect(page.getByRole('link', { name: 'Đọc chuyên đề' })).toHaveCount(1)
	await expect(
		page.getByRole('link', { name: topic, exact: true }),
	).toBeVisible()
	await page.goto('/practice?view=notes&guide=dao-ham&set=S1')
	await expect(page.getByRole('link', { name: 'Học tiếp' })).toHaveAttribute(
		'href',
		'/practice/run/S1?resume=1',
	)
	await expect(page.getByText('Chuẩn bị cho lớp')).toHaveCount(0)
	await page.goto('/practice?view=notes&guide=ma-tran&set=S1')
	await expect(page.getByText(/Chưa tìm thấy bộ đề đi kèm/)).toBeVisible()
	await expect(page.getByRole('link', { name: practice.name })).toHaveCount(0)
})

test('lecturers prepare, publish and share a set with a two-page worksheet', async ({
	page,
	context,
}) => {
	await member(page, 'lecturer')
	await context.grantPermissions(['clipboard-read', 'clipboard-write'])
	await page.route('**/api/v1/manage/contests', (r) =>
		r.fulfill({
			json: {
				now: new Date().toISOString(),
				pendingQuestions: 0,
				contests: [],
			},
		}),
	)
	await page.route('**/api/v1/questions/page?*', (r) =>
		r.fulfill({
			json: { questions: [exercise], pending: 0, total: 1, size: 20 },
		}),
	)
	let published = false
	await page.route('**/api/v1/practice/catalog', (r) =>
		r.fulfill({ json: { sets: published ? [practice] : [] } }),
	)
	await page.route('**/api/v1/sets', (r) => {
		const draft = r.request().postDataJSON()
		published =
			draft.subject === subject &&
			draft.topic === topic &&
			draft.questions.join(',') === exercise.id
		return r.fulfill({ json: { id: practice.id } })
	})
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/manage/contests')
	await page.getByRole('button', { name: /Bài chờ chấm/ }).click()
	await expect(page.getByLabel('Lọc kỳ thi')).toHaveText('Cần chấm')
	await page.getByRole('link', { name: /Câu chờ duyệt/ }).click()
	await expect(page.getByRole('button', { name: 'Về kho' })).toBeVisible()
	await page.getByRole('link', { name: 'Về tổng quan' }).click()
	await page.getByRole('link', { name: /Chuẩn bị bài cho lớp/ }).click()
	await page.getByRole('link', { name: topic, exact: true }).click()
	const download = page.waitForEvent('download')
	await page.getByRole('link', { name: 'Tải phiếu không đáp án' }).click()
	const doc = await PDFDocument.load(
		await readFile(await (await download).path()),
	)
	expect(doc.getPageCount()).toBe(2)
	await page.getByRole('link', { name: /Soạn bộ đề theo chuyên đề/ }).click()
	await expect(
		page.getByRole('combobox', { name: 'Môn', exact: true }),
	).toHaveText('Giải tích')
	await expect(page.getByLabel('Tên bộ đề')).toHaveValue(topic)
	await page.getByLabel(exercise.text).check()
	page.once('dialog', (d) => d.accept())
	await page.getByRole('button', { name: 'Công khai bộ đề' }).click()
	await expect(page.getByLabel('Bộ đề đi kèm')).toHaveText(practice.name)
	await page.getByRole('button', { name: 'Sao chép liên kết cho lớp' }).click()
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toMatch(/view=notes&subject=CAL&guide=dao-ham&set=S1$/)
	await page.getByRole('link', { name: /Tạo câu hỏi hoặc nhập PDF/ }).click()
	await page.getByRole('button', { name: 'Tạo câu hỏi', exact: true }).click()
	await expect(page.getByLabel('Chuyên đề', { exact: true })).toHaveValue(topic)
	await expect(
		page.getByRole('combobox', { name: 'Môn', exact: true }),
	).toHaveText('Giải tích')
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		390,
	)
})

test('past papers are searchable and open as two-page scans in the local reader', async ({
	page,
}) => {
	await page.setViewportSize({ width: 320, height: 760 })
	await page.goto('/practice?view=notes')
	const shelf = page.locator('.exam-papers')
	await expect(shelf.locator('a[download]')).toHaveCount(4)
	await page.getByRole('searchbox').fill('2026 giai tich')
	await expect(shelf.locator('a[download]')).toHaveCount(2)
	await page.getByRole('searchbox').fill('2026 giai tich bang b')
	await expect(shelf.locator('a[download]')).toHaveCount(1)
	await shelf.getByRole('button', { name: 'Giải tích · Bảng B' }).click()
	const dialog = page.getByRole('dialog', {
		name: 'Olympic 2026 · Giải tích · Bảng B',
	})
	await expect(
		dialog.getByRole('img', { name: 'Trang 1 trong 2' }),
	).toBeVisible()
	await dialog.getByRole('button', { name: 'Trang sau' }).click()
	await expect(
		dialog.getByRole('img', { name: 'Trang 2 trong 2' }),
	).toBeVisible()
})

test('practice search and topic survive a reload and tab history', async ({
	page,
}) => {
	await member(page, 'student')
	await page.goto('/practice')
	const search = page.getByRole('searchbox')
	await search.fill('đạo hàm')
	const picker = page.getByLabel('Chuyên đề', { exact: true })
	await picker.click()
	await page.getByRole('option', { name: topic, exact: true }).click()
	await page.reload()
	await expect(search).toHaveValue('đạo hàm')
	await expect(picker).toHaveText(topic)
	await page.getByRole('link', { name: 'Tài liệu', exact: true }).click()
	await expect(search).toHaveValue('')
	await page.goBack()
	await expect(search).toHaveValue('đạo hàm')
	await expect(picker).toHaveText(topic)
	await page.getByRole('button', { name: 'Xóa bộ lọc' }).click()
	await expect(search).toHaveValue('')
	await expect(picker).toHaveText('Mọi chuyên đề')
})
