import { expect, test } from '@playwright/test'

test('mobile guest actions, focus and course filters', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 740 })
	await page.goto('/home')
	const button = page.getByRole('button', { name: 'Thao tác nhanh' })
	await expect(button).toBeVisible()
	const rect = await button.boundingBox()
	expect(rect && rect.x + rect.width / 2).toBeCloseTo(160, 0)
	await button.click()
	await expect(
		page.getByRole('dialog').getByText('Tạo tài khoản'),
	).toBeVisible()
	await page.keyboard.press('Escape')
	await expect(button).toBeFocused()
	await page.getByText('Tìm và lọc bài viết').click()
	await page.getByLabel('Từ khóa').fill('ma trận')
	await page.getByRole('button', { name: 'Tìm bài viết' }).click()
	await expect(page.getByLabel('Từ khóa')).toHaveValue('ma trận')
	await expect(page).toHaveURL(/search=ma/)
	await page.goto('/contests')
	await page.getByLabel('Môn', { exact: true }).click()
	await page
		.getByRole('option', { name: 'Đại số tuyến tính', exact: true })
		.click()
	await expect(page).toHaveURL(/subject=ALG/)
	await page.reload()
	await expect(
		page.getByRole('combobox', { name: 'Môn', exact: true }),
	).toHaveText('Đại số tuyến tính')
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
		320,
	)
})

test('retry only missed objective questions from the published result', async ({
	page,
}) => {
	const question = {
		id: 'a',
		kind: 'number',
		subject: 'ALG',
		topic: 'Ma trận',
		text: 'Tính định thức',
		answer: '2',
		options: [],
		points: 1,
		tolerance: 0.1,
	}
	await page.route('**/api/v1/results/mock-example', (route) =>
		route.fulfill({
			json: {
				name: 'Đề thi thử',
				published: true,
				total: 3,
				entries: [],
				questions: [
					question,
					{ ...question, id: 'b', text: 'Đã đúng' },
					{ ...question, id: 'c', kind: 'essay', text: 'Tự luận' },
				],
				mine: {
					score: 1,
					marks: [
						{ id: 'a', score: 0 },
						{ id: 'b', score: 1 },
						{ id: 'c', score: 0 },
					],
				},
			},
		}),
	)
	await page.goto('/results/mock-example')
	await page.getByRole('button', { name: 'Luyện lại câu sai (1)' }).click()
	await expect(page.getByText('Tính định thức')).toBeVisible()
	await page.getByLabel('Đáp án số').fill('2,05')
	await page.getByRole('button', { name: 'Kiểm tra' }).click()
	await expect(page.getByText('Chính xác!')).toBeVisible()
	await page.getByRole('button', { name: 'Về kết quả' }).click()
	await expect(page.getByText('1/3 điểm')).toBeVisible()
})
