// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { api } from '@/lib/api'
import { ReviewDecision } from './ReviewDecision'

vi.mock('@/lib/api', () => ({ api: { post: vi.fn() } }))
afterEach(() => {
	cleanup()
	vi.clearAllMocks()
})
const message = 'Đối chiếu lại bước 2.'
const cases = [
	{
		action: 'decline',
		url: '/questions/item/review',
		body: { approve: false, reason: message },
		label: 'Xác nhận từ chối',
	},
	{
		action: 'refer',
		url: '/manage/appeals/item',
		body: { refer: true, message },
		label: 'Xác nhận chuyển',
	},
	{
		action: 'respond',
		url: '/manage/appeals/item',
		body: { refer: false, message },
		label: 'Gửi phản hồi',
	},
] as const

it.each(cases)(
	'requires a reason and sends the correct $action decision',
	async ({ action, url, body, label }) => {
		const cancel = vi.fn()
		vi.mocked(api.post).mockResolvedValue({ id: 'item' })
		render(
			<QueryClientProvider client={new QueryClient()}>
				<ReviewDecision action={action} id="item" cancel={cancel} />
			</QueryClientProvider>,
		)
		const field = screen.getByRole('textbox')
		const button = screen.getByRole('button', { name: label })
		fireEvent.change(field, { target: { value: '    ' } })
		expect(button.hasAttribute('disabled')).toBe(true)
		fireEvent.click(button)
		expect(api.post).not.toHaveBeenCalled()
		fireEvent.change(field, { target: { value: '  ' + message + '  ' } })
		fireEvent.click(button)
		await waitFor(() => expect(cancel).toHaveBeenCalledOnce())
		expect(api.post).toHaveBeenCalledWith(url, body, expect.any(String))
	},
)
