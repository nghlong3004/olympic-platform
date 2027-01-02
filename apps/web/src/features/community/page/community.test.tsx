// @vitest-environment jsdom
import { chooseSelect } from '@/test/chooseSelect'
import { TestRoute } from '@/test/TestRoute'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { FeedPost, User } from '@/generated/model'
import { api } from '@/lib/api'
import { rank } from '../hook/shared'
import { Compose } from './compose'
import { Detail } from './posts'
import { Memberships, Teams } from './teams'

vi.mock('@/lib/api', () => ({
	api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}))
const student: User = {
	id: '1',
	displayName: 'An',
	role: 'student',
	email: 'an@example.test',
}
const person = {
	id: '1',
	name: 'An',
	school: 'PTIT',
	frame: 'Học giả',
	title: 'Bậc thầy ma trận',
	rating: 1200,
	avatar: '',
}
const post: FeedPost = {
	id: 'P1',
	title: 'Đội tuyển',
	body: '<img src=x onerror=alert(1)>',
	kind: 'Vinh danh',
	subject: 'ALG',
	author: person,
	team: { id: 'T1', name: 'Đội Giải tích' },
	award: { id: 'A', name: 'Olympic' },
	members: [{ id: '2', name: 'Vy' }],
	set: { id: 'S1', name: 'Ma trận' },
	createdAt: '2026-01-01',
	likes: 0,
	liked: false,
	saved: false,
	commentCount: 0,
	comments: [],
	hidden: false,
}
function mount(ui: React.ReactNode) {
	const client = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	})
	return render(
		<TestRoute>
			<QueryClientProvider client={client}>{ui}</QueryClientProvider>
		</TestRoute>,
	)
}
afterEach(() => {
	cleanup()
	sessionStorage.clear()
	vi.resetAllMocks()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

it('renders text safely, links the team and set, and validates a trimmed comment', async () => {
	vi.mocked(api.get).mockResolvedValue(post)
	mount(<Detail id="P1" user={student} />)
	await screen.findByText(post.body)
	expect(screen.queryByRole('img')).toBeNull()
	expect(
		screen.getByRole('link', { name: 'Đội Giải tích' }).getAttribute('href'),
	).toBe('/teams/T1')
	expect(
		screen.getByRole('link', { name: /Ma trận/ }).getAttribute('href'),
	).toBe('/sets/S1?from=P1')
	expect(screen.getAllByText(/Bậc thầy ma trận/)).toHaveLength(1)
	const box = screen.getByRole('textbox')
	fireEvent.change(box, { target: { value: '   ' } })
	fireEvent.click(screen.getByRole('button', { name: 'Gửi bình luận' }))
	await screen.findByRole('alert')
	expect(api.post).not.toHaveBeenCalled()
	fireEvent.change(box, { target: { value: 'Xin chào' } })
	fireEvent.click(screen.getByRole('button', { name: 'Gửi bình luận' }))
	await waitFor(() =>
		expect(api.post).toHaveBeenCalledWith('/posts/P1/comments', {
			body: 'Xin chào',
		}),
	)
})
it('retains a draft on the way to claims and requires a verified award before preview', async () => {
	vi.mocked(api.get).mockResolvedValue({ awards: [], sets: [] })
	const view = mount(<Compose user={student} />)
	await screen.findByRole('combobox', { name: /Loại bài/ })
	await chooseSelect(/Loại bài/, 'Vinh danh')
	fireEvent.change(screen.getByLabelText(/Tiêu đề/), {
		target: { value: 'Giải đội tuyển' },
	})
	fireEvent.change(screen.getByLabelText(/Nội dung/), {
		target: { value: 'Đội tuyển chúng tôi' },
	})
	await screen.findByText('Khai báo thành tích')
	fireEvent.click(screen.getByRole('button', { name: 'Xem trước' }))
	await screen.findByText(/Hãy chọn một giải/)
	view.unmount()
	mount(<Compose user={student} />)
	await screen.findByDisplayValue('Giải đội tuyển')
	expect(api.post).not.toHaveBeenCalled()
})
it('assigns the published rating thresholds', () => {
	expect([999, 1000, 1200, 1400, 1600, 1900, 2200, 2500].map(rank)).toEqual([
		'Bronze',
		'Silver',
		'Gold',
		'Platinum',
		'Diamond',
		'Master',
		'Grandmaster',
		'Legend',
	])
})
it('limits the roster to the verified school, includes its captain and requires confirmation', async () => {
	// jsdom lacks the layout observer used by the Radix form control.
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	)
	const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
	vi.mocked(api.get).mockResolvedValue({
		teams: [],
		people: [
			{ id: '1', name: 'An', school: 'PTIT', captain: true },
			{ id: '2', name: 'Vy', school: 'PTIT', captain: false },
			{ id: '3', name: 'Khôi', school: 'UET', captain: true },
		],
		sets: [{ id: 'S1', name: 'Giải tích' }],
	})
	mount(<Teams user={{ ...student, role: 'admin' }} />)
	fireEvent.click(await screen.findByRole('button', { name: 'Tạo đội tuyển' }))
	fireEvent.change(screen.getByLabelText(/Tên đội/), {
		target: { value: 'Đội Olympic' },
	})
	await chooseSelect(/Trường/, 'PTIT')
	expect(screen.queryByText(/Khôi/)).toBeNull()
	await chooseSelect(/Đội trưởng/, /^An ·/)
	fireEvent.click(screen.getByRole('checkbox', { name: /Vy/ }))
	fireEvent.click(screen.getByRole('checkbox', { name: /Giải tích/ }))
	fireEvent.change(screen.getByLabelText(/Lý do/), {
		target: { value: 'Đầu năm học' },
	})
	fireEvent.click(screen.getByRole('button', { name: 'Lưu đội tuyển' }))
	await waitFor(() =>
		expect(api.post).toHaveBeenCalledWith('/manage/teams', {
			team: {
				id: '',
				revision: 0,
				name: 'Đội Olympic',
				subject: 'ALG',
				school: 'PTIT',
				captainId: '1',
				memberIds: ['2', '1'],
				setIds: ['S1'],
			},
			reason: 'Đầu năm học',
		}),
	)
	expect(confirm).toHaveBeenCalledOnce()
})
it('sends only the signed-in member’s visibility choice', async () => {
	vi.mocked(api.get).mockResolvedValue([
		{
			id: 'T1',
			name: 'Đội Olympic',
			school: 'PTIT',
			captain: false,
			visible: false,
		},
	])
	mount(<Memberships user={student} />)
	fireEvent.click(await screen.findByRole('checkbox'))
	await waitFor(() =>
		expect(api.patch).toHaveBeenCalledWith('/memberships/T1', {
			visible: true,
		}),
	)
})
