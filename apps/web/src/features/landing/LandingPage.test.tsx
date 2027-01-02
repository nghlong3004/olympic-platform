// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import {
	afterAll,
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from 'vitest'
import { refreshSession } from '@/features/identity'
import { server } from '@/mocks/server'
import { TestRoute } from '@/test/TestRoute'
import { publicDataHandlers } from '@/test/publicDataHandlers'
import { LandingPage } from './LandingPage'

beforeAll(() => {
	server.listen()
})

beforeEach(async () => {
	server.use(...publicDataHandlers)
	class MockIntersectionObserver {
		observe = vi.fn()
		unobserve = vi.fn()
		disconnect = vi.fn()
	}
	vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
	vi.stubGlobal(
		'matchMedia',
		vi.fn().mockReturnValue({
			matches: true,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}),
	)
	await refreshSession()
})

afterEach(() => {
	cleanup()
	server.resetHandlers()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

afterAll(() => {
	server.close()
})

function renderLanding() {
	const client = new QueryClient({
		defaultOptions: {
			queries: { retry: false, gcTime: 0 },
		},
	})
	return render(
		<TestRoute>
			<QueryClientProvider client={client}>
				<LandingPage />
			</QueryClientProvider>
		</TestRoute>,
	)
}

describe('LandingPage', () => {
	it('renders sections in approved order, Footer A structure, runtime public JSON, and populated MSW API data', async () => {
		const { container } = renderLanding()

		// Wait for TanStack Router to mount LandingPage
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Chinh phục kỳ thi/,
			}),
		).toBeTruthy()

		// Approved chapter order: practice -> contests -> home -> honors-ranking -> honors -> hoi-dap
		const sectionIds = Array.from(
			container.querySelectorAll('#kham-pha > section, #hoi-dap'),
		).map((el) => el.id)
		expect(sectionIds).toEqual([
			'practice',
			'contests',
			'home',
			'honors-ranking',
			'honors',
			'hoi-dap',
		])

		// Runtime warmups.json loaded into #practice
		expect(
			await screen.findByText(/Có bao nhiêu tập con của A có số phần tử chẵn/),
		).toBeTruthy()
		const practice = container.querySelector('#practice')
		expect(practice?.textContent).not.toContain('Làm thử một câu')
		expect(practice?.textContent).toContain('Thử câu hỏi từ đề Olympic Toán 2026')

		// Runtime olympiad.json loaded into #contests
		expect(
			await screen.findByText('Olympic Toán học sinh viên toàn quốc 2027'),
		).toBeTruthy()
		const contests = container.querySelector('#contests')
		expect(contests?.textContent).toContain('Hội Toán học Việt Nam tổ chức')
		expect(contests?.textContent).toContain(
			'Thông báo số 1 · Hội Toán học Việt Nam',
		)

		// Populated real/MSW API data for Bảng tin, Bảng xếp hạng, and Vinh danh
		expect(
			await screen.findByText('Mẹo nhận nhanh hạng của ma trận đối xứng cấp 3'),
		).toBeTruthy()
		expect(await screen.findByText('Nguyễn Minh Quân')).toBeTruthy()
		expect(
			await screen.findByText('Điểm xếp hạng · Đại số tuyến tính'),
		).toBeTruthy()
		expect(await screen.findByText('Nhóm Đại số HUMG (Demo)')).toBeTruthy()

		// Switch ranking subject to Calculus
		fireEvent.click(screen.getByRole('button', { name: 'Giải tích' }))
		expect(await screen.findByText('Điểm xếp hạng · Giải tích')).toBeTruthy()
		expect(await screen.findByText('Phạm Gia Huy')).toBeTruthy()

		// Runtime humg.json loaded in school news card, separate from verified awards
		const honorsSection = container.querySelector('#honors') as HTMLElement
		expect(
			await within(honorsSection).findByText(
				/Đội tuyển HUMG giành năm giải tại Olympic Toán sinh viên toàn quốc ở Quy Nhơn/,
			),
		).toBeTruthy()
		expect(within(honorsSection).getByLabelText('Tin từ HUMG')).toBeTruthy()
		expect(
			within(honorsSection)
				.getByRole('link', { name: /Tất cả tin HUMG/ })
				.getAttribute('href'),
		).toBe('/humg')

		// No hardcoded sample fallbacks
		expect(container.textContent).not.toContain('Rating minh họa')
		expect(container.textContent).not.toContain('Trao đổi minh họa')
		expect(container.textContent).not.toContain('Sinh viên A')

		// Footer A structure and external link consistency
		const footer = container.querySelector('footer.base-links') as HTMLElement
		const humgLink = within(footer).getByRole('link', {
			name: /Trường Đại học Mỏ – Địa chất/,
		})
		expect(humgLink.getAttribute('target')).toBe('_blank')
		expect(humgLink.getAttribute('rel')).toBe('noopener noreferrer')

		expect(
			within(footer).getByRole('heading', { level: 3, name: 'Tài nguyên' }),
		).toBeTruthy()
		expect(
			within(footer).getByRole('heading', { level: 3, name: 'Tài khoản' }),
		).toBeTruthy()
		expect(
			within(footer).getByRole('link', { name: 'Tài liệu ôn tập' }),
		).toBeTruthy()
		expect(within(footer).getByRole('link', { name: 'Đội tuyển' })).toBeTruthy()
		expect(within(footer).getByRole('link', { name: 'Tin HUMG' })).toBeTruthy()
		expect(
			within(footer).getByRole('link', { name: 'Tạo tài khoản' }),
		).toBeTruthy()
		expect(within(footer).getByRole('link', { name: 'Đăng nhập' })).toBeTruthy()
		expect(
			within(footer).getByRole('link', { name: 'Quên mật khẩu' }),
		).toBeTruthy()
		expect(within(footer).queryByRole('link', { name: 'Hỏi đáp' })).toBeNull()
	})

	it('renders honest empty states with zero sample fallback when API and public datasets return empty lists', async () => {
		server.use(
			http.get('*/data/warmups.json', () =>
				HttpResponse.json({ ALG: [], CAL: [] }),
			),
			http.get('*/data/humg.json', () => HttpResponse.json([])),
			http.get('*/api/v1/posts', () => HttpResponse.json([])),
			http.get('*/api/v1/rankings/individual', () =>
				HttpResponse.json({
					items: [],
					schools: [],
					total: 0,
					page: 1,
					size: 3,
				}),
			),
			http.get('*/api/v1/honors', () => HttpResponse.json([])),
		)

		const { container } = renderLanding()

		expect(
			await screen.findByText(
				/Chưa có câu hỏi làm thử cho môn Đại số tuyến tính/,
			),
		).toBeTruthy()
		expect(
			await screen.findByText(/Chưa có bài viết nào trên bảng tin/),
		).toBeTruthy()
		expect(
			await screen.findByText(
				/Chưa có dữ liệu xếp hạng cho môn Đại số tuyến tính/,
			),
		).toBeTruthy()
		expect(
			await screen.findByText(
				/Chưa có thành tích sinh viên được xác thực trên hệ thống/,
			),
		).toBeTruthy()
		expect(await screen.findByText('Chưa có tin mới từ HUMG.')).toBeTruthy()
		expect(container.textContent).not.toContain('Rating minh họa')
		expect(container.textContent).not.toContain('Trao đổi minh họa')
		expect(container.textContent).not.toContain('Sinh viên A')
	})

	it('renders failure alerts for missing or malformed public JSON and retries independently', async () => {
		server.use(
			http.get('*/data/warmups.json', () =>
				HttpResponse.text('Not Found', { status: 404 }),
			),
			http.get('*/data/olympiad.json', () =>
				HttpResponse.text('{invalid json', { status: 200 }),
			),
			http.get('*/data/humg.json', () =>
				HttpResponse.json({ unexpected: true }),
			),
		)

		const { container } = renderLanding()

		expect(
			await screen.findByText('Chưa tải được bộ câu hỏi làm thử.'),
		).toBeTruthy()
		expect(
			await screen.findByText('Chưa tải được lịch Olympic Toán sinh viên.'),
		).toBeTruthy()
		expect(await screen.findByText('Chưa tải được tin từ HUMG.')).toBeTruthy()

		// API sections remain healthy while public datasets fail
		expect(
			await screen.findByText('Mẹo nhận nhanh hạng của ma trận đối xứng cấp 3'),
		).toBeTruthy()
		expect(await screen.findByText('Nhóm Đại số HUMG (Demo)')).toBeTruthy()

		// Restore only warmups.json and retry #practice independently
		server.use(publicDataHandlers[0])
		const practice = container.querySelector('#practice') as HTMLElement
		fireEvent.click(within(practice).getByRole('button', { name: 'Thử lại' }))
		expect(
			await screen.findByText(/Có bao nhiêu tập con của A có số phần tử chẵn/),
		).toBeTruthy()

		// Retry #contests and #honors news card independently
		const contests = container.querySelector('#contests') as HTMLElement
		fireEvent.click(within(contests).getByRole('button', { name: 'Thử lại' }))
		expect(
			await screen.findByText('Olympic Toán học sinh viên toàn quốc 2027'),
		).toBeTruthy()

		const honors = container.querySelector('#honors') as HTMLElement
		fireEvent.click(within(honors).getByRole('button', { name: 'Thử lại' }))
		expect(
			await within(honors).findByText(
				/Đội tuyển HUMG giành năm giải tại Olympic Toán sinh viên toàn quốc ở Quy Nhơn/,
			),
		).toBeTruthy()
	})

	it('renders API failure alerts and recovers when clicking retry', async () => {
		server.use(
			http.get('*/api/v1/posts', () =>
				HttpResponse.json({ message: 'error' }, { status: 500 }),
			),
			http.get('*/api/v1/rankings/individual', () =>
				HttpResponse.json({ message: 'error' }, { status: 500 }),
			),
			http.get('*/api/v1/honors', () =>
				HttpResponse.json({ message: 'error' }, { status: 500 }),
			),
		)

		renderLanding()

		expect(
			await screen.findByText('Chưa tải được bài viết từ bảng tin.'),
		).toBeTruthy()
		expect(
			await screen.findByText('Chưa tải được bảng xếp hạng.'),
		).toBeTruthy()
		expect(
			await screen.findByText('Chưa tải được danh sách thành tích.'),
		).toBeTruthy()

		// Restore healthy responses and retry all three API sections
		server.resetHandlers()
		server.use(...publicDataHandlers)
		const retryButtons = screen.getAllByRole('button', { name: 'Thử lại' })
		expect(retryButtons).toHaveLength(3)
		for (const btn of retryButtons) {
			fireEvent.click(btn)
		}

		expect(
			await screen.findByText('Mẹo nhận nhanh hạng của ma trận đối xứng cấp 3'),
		).toBeTruthy()
		expect(await screen.findByText('Nguyễn Minh Quân')).toBeTruthy()
		expect(await screen.findByText('Nhóm Đại số HUMG (Demo)')).toBeTruthy()
	})

	it('renders production layout without preview attributes and toggles FAQ accordions', async () => {
		const { container } = renderLanding()

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Chinh phục kỳ thi/,
			}),
		).toBeTruthy()

		const journey = container.querySelector('.landing-journey')
		expect(journey?.hasAttribute('data-layout-preview')).toBe(false)

		const faq = container.querySelector('#hoi-dap') as HTMLElement
		const trigger = within(faq).getByRole('button', {
			name: 'Khách xem được gì?',
		})
		expect(trigger.getAttribute('aria-expanded')).toBe('false')
		fireEvent.click(trigger)
		expect(trigger.getAttribute('aria-expanded')).toBe('true')
		expect(
			within(faq).getByText(/Bạn có thể đọc bảng tin, xem tài liệu ôn tập/),
		).toBeTruthy()
	})
})
