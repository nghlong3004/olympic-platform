import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { PDFDocument, StandardFonts } from 'pdf-lib'

async function fixture() {
	const doc = await PDFDocument.create()
	const font = await doc.embedFont(StandardFonts.Helvetica)
	for (const text of [
		'First page',
		'Question 1. What is 2 + 2?\nA. 2\nB. 4\nC. 6\nD. 8',
		'Last page',
	]) {
		const page = doc.addPage([540, 650])
		page.drawText(text, { font, x: 40, y: 550, size: 22, lineHeight: 36 })
	}
	return {
		name: 'de-thi.pdf',
		mimeType: 'application/pdf',
		buffer: Buffer.from(await doc.save()),
	}
}
async function scan(page: Page) {
	const png = await page.evaluate(async () => {
		await document.fonts.ready
		const canvas = document.createElement('canvas')
		canvas.width = 1600
		canvas.height = 400
		const ctx = canvas.getContext('2d')
		if (!ctx) throw new Error('Canvas unavailable')
		ctx.fillStyle = 'white'
		ctx.fillRect(0, 0, 1600, 400)
		ctx.fillStyle = 'black'
		ctx.font = '68px Arial'
		ctx.fillText('Đại học Mỏ Địa chất', 100, 145)
		ctx.fillText('Olympic 2026', 100, 270)
		return canvas.toDataURL('image/png').split(',')[1]
	})
	return {
		name: 'ghi-chep.png',
		mimeType: 'image/png',
		buffer: Buffer.from(png, 'base64'),
	}
}
const picker = (page: Page) => page.getByLabel('Chọn PDF hoặc ảnh')
const action = (page: Page, name: string) =>
	page.getByRole('button', { name, exact: true })

test('local PDF preview, zoom, search, editable text and a reordered download', async ({
	page,
}) => {
	const requests: string[] = []
	page.on('request', (req) => {
		if (
			req.url().includes('/reader/ocr/') ||
			(req.method() === 'POST' && !req.url().endsWith('/auth/refresh'))
		)
			requests.push(req.url())
	})
	await page.goto('/documents')
	await picker(page).setInputFiles(await fixture())
	await expect(page.getByRole('img', { name: 'Trang 1 trong 3' })).toBeVisible()
	const viewer = page.getByRole('region', { name: 'Trang đang xem' })
	await viewer.focus()
	await page.keyboard.press('ArrowRight')
	await expect(page.getByRole('img', { name: 'Trang 2 trong 3' })).toBeVisible()
	await page.keyboard.press('ArrowLeft')
	await expect(page.getByLabel('Số trang')).toHaveValue('1')
	await page.getByLabel('Số trang').fill('2')
	await page.getByLabel('Số trang').press('Enter')
	await expect(page.getByRole('img', { name: 'Trang 2 trong 3' })).toBeVisible()
	await action(page, 'Phóng to').click()
	await expect(action(page, 'Vừa chiều rộng')).toHaveText('125%')
	await expect(viewer).toHaveCSS('scrollbar-width', 'none')
	await viewer.hover()
	await page.mouse.wheel(160, 0)
	await expect
		.poll(() => viewer.evaluate((el) => el.scrollLeft))
		.toBeGreaterThan(0)
	await action(page, 'Vừa chiều rộng').click()
	await action(page, 'Xoay phải 90 độ').click()
	await action(page, 'Trích xuất văn bản').click()
	const content = page.getByLabel('Văn bản trích xuất')
	await expect(content).toHaveValue(/What is 2 \+ 2/)
	await content.fill('Đã kiểm tra')
	const download = page.waitForEvent('download')
	await action(page, 'Tải TXT').click()
	expect(await readFile(await (await download).path(), 'utf8')).toBe(
		'Đã kiểm tra',
	)
	await action(page, 'Tìm kiếm').click()
	await page.getByLabel('Tìm chữ có sẵn trong PDF').fill('last page')
	await action(page, 'Tìm trong PDF').click()
	await page.getByRole('button', { name: /Trang 3 Last page/ }).click()
	await expect(page.getByRole('img', { name: 'Trang 3 trong 3' })).toBeVisible()
	await action(page, 'Tách PDF').click()
	const range = page.getByLabel('Các trang cần tách')
	await range.fill('3-1')
	await action(page, 'Tải PDF đã tách').click()
	await expect(page.getByRole('alert')).toContainText('Nhập trang')
	await range.fill('3,2,2')
	const started = page.waitForEvent('download')
	await action(page, 'Tải PDF đã tách').click()
	const output = await started
	const bytes = await readFile(await output.path())
	const parsed = await PDFDocument.load(bytes)
	expect(parsed.getPageCount()).toBe(2)
	await picker(page).setInputFiles({
		name: output.suggestedFilename(),
		mimeType: 'application/pdf',
		buffer: bytes,
	})
	await expect(page.getByRole('img', { name: 'Trang 1 trong 2' })).toBeVisible()
	await action(page, 'Trích xuất văn bản').click()
	await expect(content).toHaveValue('Last page')
	expect(requests).toEqual([])
})

test('mobile document tools recover from invalid input and use local OCR assets', async ({
	page,
}) => {
	test.setTimeout(120000)
	await page.setViewportSize({ width: 320, height: 740 })
	await page.emulateMedia({ colorScheme: 'dark' })
	await page.goto('/documents')
	await picker(page).setInputFiles({
		name: 'not.pdf',
		mimeType: 'application/pdf',
		buffer: Buffer.from('<svg></svg>'),
	})
	await expect(page.getByRole('alert')).toContainText('định dạng')
	const requests: string[] = []
	const remote: string[] = []
	page.on('request', (req) => {
		const url = new URL(req.url())
		if (url.pathname.startsWith('/reader/ocr/')) requests.push(url.pathname)
		if (
			url.protocol.startsWith('http') &&
			url.origin !== new URL(page.url()).origin
		)
			remote.push(req.url())
	})
	const image = await scan(page)
	await picker(page).setInputFiles(image)
	await expect(page.getByRole('img', { name: 'Xem ảnh' })).toBeVisible()
	const workers = () =>
		page.workers().filter((w) => /ocr[./]/.test(w.url())).length
	await page
		.context()
		.route('**/reader/ocr/lang/vie.traineddata.gz', (r) => r.abort('failed'), {
			times: 1,
		})
	await action(page, 'Nhận dạng chữ').click()
	await expect(page.getByRole('alert')).toContainText('Kiểm tra kết nối', {
		timeout: 30000,
	})
	await expect.poll(workers).toBe(0)
	const gate = Promise.withResolvers<void>()
	let requested = false
	await page.context().route(
		'**/reader/ocr/lang/vie.traineddata.gz',
		async (r) => {
			requested = true
			await gate.promise
			await r.abort()
		},
		{ times: 1 },
	)
	try {
		await action(page, 'Nhận dạng chữ').click()
		await expect.poll(() => requested).toBe(true)
		await expect.poll(workers).toBeGreaterThan(0)
		await action(page, 'Hủy xử lý').click()
		await expect.poll(workers).toBe(0)
		await expect(page.getByText('Đã hủy thao tác.')).toBeVisible()
	} finally {
		gate.resolve()
	}

	await action(page, 'Nhận dạng chữ').click()
	await expect(page.getByLabel('Văn bản trích xuất')).toHaveValue(
		/Đại học Mỏ Địa chất\s+Olympic\s+2026/i,
		{ timeout: 70000 },
	)
	expect(requests).toContain('/reader/ocr/lang/vie.traineddata.gz')
	expect(requests).toContain('/reader/ocr/lang/eng.traineddata.gz')
	expect(remote).toEqual([])
	expect(
		await page.evaluate(
			() => document.documentElement.scrollWidth - innerWidth,
		),
	).toBeLessThanOrEqual(0)
	await expect.poll(workers).toBe(0)
})

test('mixed document reads existing text and recognizes scanned pages on demand', async ({
	page,
}) => {
	test.setTimeout(120000)
	await page.goto('/documents')
	const doc = await PDFDocument.create()
	const image = await doc.embedPng((await scan(page)).buffer)
	const first = doc.addPage([800, 200])
	first.drawText('HUMG - page 1', { x: 60, y: 75, size: 30 })
	doc
		.addPage([800, 200])
		.drawImage(image, { x: 0, y: 0, width: 800, height: 200 })
	await picker(page).setInputFiles({
		name: 'scan.pdf',
		mimeType: 'application/pdf',
		buffer: Buffer.from(await doc.save()),
	})
	await action(page, 'Tất cả 2 trang').click()
	await page.getByLabel('Cách lấy chữ').click()
	await page
		.getByRole('option', { name: 'Chỉ lấy chữ có sẵn', exact: true })
		.click()
	await action(page, 'Trích xuất văn bản').click()
	const field = page.getByLabel('Văn bản trích xuất')
	await expect(field).toHaveValue('HUMG - page 1')
	await expect(page.getByText(/Không đọc được trang 2/)).toBeVisible()
	await page.getByLabel('Cách lấy chữ').click()
	await page
		.getByRole('option', { name: 'Tự nhận dạng khi cần', exact: true })
		.click()
	await action(page, 'Trích xuất văn bản').click()
	await expect(field).toHaveValue(
		/HUMG - page 1\s+Đại học Mỏ Địa chất\s+Olympic\s+2026/i,
		{ timeout: 70000 },
	)
	await field.fill('Kết quả đã sửa')
	page.once('dialog', (d) => d.dismiss())
	await page.getByRole('link', { name: 'Kho tài liệu' }).click()
	await expect(field).toHaveValue('Kết quả đã sửa')
	await expect(page).toHaveURL(/\/documents$/)
})

test('lecturer checks a question from a PDF before writing to the bank', async ({
	page,
}) => {
	test.skip(!process.env.SEED_PASSWORD, 'Needs the isolated lecturer fixture')
	await page.goto('/login')
	await page.getByLabel('Email', { exact: true }).fill('mai@example.test')
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await action(page, 'Đăng nhập').click()
	await page.waitForURL('**/manage/contests')
	await page.goto('/manage/contests?create=questions')
	const writes: string[] = []
	page.on('request', (r) => {
		if (r.method() === 'POST' && r.url().endsWith('/questions'))
			writes.push(r.postData() ?? '')
	})
	await action(page, 'Nhập từ PDF hoặc ảnh').click()
	await picker(page).setInputFiles(await fixture())
	await page.getByLabel('Các trang cần đọc').fill('2')
	await action(page, 'Trích xuất văn bản').click()
	const pending = page.getByLabel('Văn bản trích xuất')
	await expect(pending).toHaveValue(/Question 1/)
	await pending.fill(
		'Đề môn Toán\n' +
			(await pending.inputValue()) +
			'\n\nĐề môn Toán\nCâu 2. Chứng minh một hệ thức.',
	)
	await action(page, 'Tạo nháp câu hỏi').click()
	await expect(page.getByText('Nháp 1/2')).toBeVisible()
	await expect(page.getByText('Phần mở đầu của tài liệu')).toBeVisible()
	await expect(page.getByLabel('Lựa chọn D')).toHaveValue('8')

	await expect(page.getByLabel('Nội dung', { exact: true })).toHaveValue(
		'What is 2 + 2?',
	)
	await expect(page.getByLabel('Lựa chọn B')).toHaveValue('4')
	await expect(page.locator('input[type=radio]:checked')).toHaveCount(0)
	await page.getByLabel('Chuyên đề', { exact: true }).fill('Arithmetic')
	await page.getByLabel('Lời giải', { exact: true }).fill('2 + 2 = 4.')
	await action(page, 'Lưu câu hỏi').click()
	await expect(page.getByLabel('Đáp án đúng A')).toHaveJSProperty(
		'required',
		true,
	)
	expect(writes).toHaveLength(0)
	await page.getByLabel('Đáp án đúng B').check()
	await action(page, 'Lưu câu hỏi').click()
	await expect(page.getByText('Nháp 2/2')).toBeVisible()
	expect(writes).toHaveLength(1)
	expect(JSON.parse(writes[0])).toMatchObject({
		text: 'What is 2 + 2?',
		answer: 'B',
	})
	expect(writes[0]).not.toContain('Đề môn Toán')
	await expect(page.getByLabel('Chuyên đề', { exact: true })).toHaveValue(
		'Arithmetic',
	)
	await expect(page.getByLabel('Nội dung', { exact: true })).toHaveValue(
		'Chứng minh một hệ thức.',
	)
	await page.getByLabel('Hướng dẫn chấm').fill('Nêu đầy đủ các bước')
	page.once('dialog', (d) => d.dismiss())
	await action(page, 'Bỏ qua câu này').click()
	await expect(page.getByLabel('Hướng dẫn chấm')).toHaveValue(
		'Nêu đầy đủ các bước',
	)
	page.once('dialog', (d) => d.accept())
	await action(page, 'Dừng nhập').click()
	const recent = page.getByRole('article').filter({ hasText: 'Vừa thêm' })
	await expect(
		recent.getByText('What is 2 + 2?', { exact: true }),
	).toBeVisible()
	expect(writes).toHaveLength(1)
})

test('a student can inspect local proof before submitting a claim', async ({
	page,
}) => {
	test.skip(!process.env.SEED_PASSWORD, 'Requires a seeded student')
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/login?returnTo=%2Fclaims')
	await page.getByLabel('Email', { exact: true }).fill('vy@example.test')
	await page
		.getByLabel('Mật khẩu', { exact: true })
		.fill(process.env.SEED_PASSWORD ?? '')
	await action(page, 'Đăng nhập').click()
	await page.waitForURL('**/claims')
	await page.getByLabel('Tên kỳ thi').fill('QA PDF')
	await page.getByLabel('Đơn vị tổ chức').fill('HUMG')
	await page.getByLabel(/Tệp minh chứng/).setInputFiles(await fixture())
	const uploads: string[] = []
	page.on('request', (req) => {
		if (req.url().endsWith('/claims') && req.method() === 'POST')
			uploads.push(req.url())
	})
	await action(page, 'Xem lại').click()
	const button = action(page, 'Xem minh chứng')
	await button.click()
	const dialog = page.getByRole('dialog', { name: 'Xem minh chứng' })
	await expect(
		dialog.getByRole('img', { name: 'Trang 1 trong 3' }),
	).toBeVisible()
	await action(page, 'Trang sau').click()
	await expect(
		dialog.getByRole('img', { name: 'Trang 2 trong 3' }),
	).toBeVisible()
	await page.keyboard.press('Escape')
	await expect(dialog).toHaveCount(0)
	await expect(button).toBeFocused()
	expect(uploads).toHaveLength(0)
})
