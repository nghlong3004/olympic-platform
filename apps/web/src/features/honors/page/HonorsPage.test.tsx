// @vitest-environment jsdom
import { TestRoute } from '@/test/TestRoute'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, expect, it, vi } from 'vitest'
import type { User } from '@/features/identity'
import { api } from '@/lib/api'
import { HonorsPage } from './HonorsPage'

vi.mock('@/lib/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }))
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))
afterEach(() => {
	cleanup()
	vi.resetAllMocks()
})
const student: User = {
	id: 'one',
	displayName: 'An',
	email: 'a@example.org',
	role: 'student',
}
function page(path: string, user: User = student) {
	render(
		<TestRoute>
			<QueryClientProvider client={new QueryClient()}>
				<HonorsPage path={path} user={user} />
			</QueryClientProvider>
		</TestRoute>,
	)
}
it('requires a preview before sending a personal claim', async () => {
	vi.mocked(api.get).mockResolvedValue([])
	page('/claims')
	const event = await screen.findByLabelText('Tên kỳ thi')
	fireEvent.change(event, { target: { value: 'Olympic' } })
	fireEvent.change(screen.getByLabelText('Đơn vị tổ chức'), {
		target: { value: 'PTIT' },
	})
	fireEvent.change(screen.getByLabelText('Hoặc liên kết HTTPS'), {
		target: { value: 'https://example.org' },
	})
	fireEvent.click(screen.getByText('Xem lại'))
	await screen.findByText('Gửi xét duyệt')
	expect(api.post).not.toHaveBeenCalled()
	fireEvent.click(screen.getByText('Sửa'))
	expect(event).toHaveProperty('value', 'Olympic')
})
it('submits only the selected recipient even on a single-member claim', async () => {
	vi.mocked(api.get)
		.mockResolvedValueOnce([
			{
				id: 'claim',
				revision: '1',
				event: 'Olympic',
				status: 'pending',
				year: 2026,
				members: [{ id: 'one', name: 'An' }],
				history: [],
				duplicates: [],
				points: 100,
			},
		])
		.mockResolvedValue({ evidence: 'https://example.org' })
	page('/manage/claims', { ...student, id: 'admin', role: 'admin' })
	fireEvent.click(await screen.findByText(/Olympic/))
	fireEvent.click(await screen.findByLabelText(/Tôi đã đối chiếu/))
	fireEvent.click(screen.getByLabelText(/An ·/))
	fireEvent.click(screen.getByText('Chấp thuận'))
	await waitFor(() =>
		expect(api.post).toHaveBeenCalledWith('/claims/claim/review', {
			decision: 'verified',
			revision: '1',
			memberIds: ['one'],
			reason: '',
		}),
	)
})
it('rejects a sixth badge without changing the selection', async () => {
	const badges = ['A', 'B', 'C', 'D', 'E']
	vi.mocked(api.get).mockResolvedValue({
		equipped: { frame: '', title: '', badges },
		history: [],
		items: [{ kind: 'Huy hiệu', name: 'F', progress: 1, goal: 1 }],
	})
	page('/collection')
	fireEvent.click(await screen.findByText('Huy hiệu'))
	fireEvent.click(screen.getByText('Đã sở hữu · Chọn'))
	expect(toast.error).toHaveBeenCalledWith(
		'Bỏ một huy hiệu trước khi chọn thêm',
	)
	expect(screen.getByText(/5\/5 huy hiệu/)).toBeTruthy()
})
