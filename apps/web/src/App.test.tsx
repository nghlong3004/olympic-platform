// @vitest-environment jsdom
import { chooseSelect } from './test/chooseSelect'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { refreshSession } from './features/identity'

const requests = vi.hoisted(() => ({
	post: vi.fn(),
	get: vi.fn(),
	request: vi.fn(),
}))
vi.mock('axios', () => ({
	default: { create: () => requests, isAxiosError: () => true },
}))

const student = {
	id: '1',
	displayName: 'Sinh viên A',
	email: 'a@example.org',
	role: 'student',
}
const password = 'test password 01'
const session = { user: student, accessToken: 'test-access', expiresIn: 900 }

function input(label: string, value: string) {
	fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

function click(name: string, role = 'button') {
	fireEvent.click(screen.getByRole(role, { name }))
}

beforeEach(async () => {
	vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
	requests.post.mockRejectedValueOnce({ response: { status: 401 } })
	await refreshSession()
	window.history.replaceState(null, '', '/login')
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	requests.post.mockReset()
	requests.get.mockReset()
	requests.request.mockReset()
})

it('registers with an email code, reads the account and logs out', {
	timeout: 15000,
}, async () => {
	requests.post
		.mockResolvedValueOnce({ data: {} })
		.mockRejectedValueOnce({
			response: { status: 400, data: { code: 'invalid_otp' } },
		})
		.mockResolvedValueOnce({ data: session })
		.mockResolvedValueOnce({})
	requests.get.mockImplementation(async (path) => ({
		data: path === '/notifications' ? [] : student,
	}))
	render(<App />)
	// The first visit loads the auth chunk in a fresh test worker.
	fireEvent.click(
		await screen.findByRole('link', { name: 'Đăng ký' }, { timeout: 4000 }),
	)
	await screen.findByLabelText('Tên hiển thị')
	input('Tên hiển thị', ` ${student.displayName} `)
	input('Email', student.email)
	input('Mật khẩu mới', 'short')
	click('Gửi mã xác thực')
	await screen.findByText('Mật khẩu cần ít nhất 12 ký tự.')
	expect(requests.post).toHaveBeenCalledTimes(1)
	input('Mật khẩu mới', password)
	click('Gửi mã xác thực')
	await screen.findByLabelText('Mã xác thực')
	expect(requests.post).toHaveBeenLastCalledWith(
		'/auth/register',
		{
			displayName: student.displayName,
			email: student.email,
			password,
		},
		expect.anything(),
	)
	input('Mã xác thực', '001122')
	click('Xác thực và đăng nhập')
	await screen.findByText('Mã xác thực không đúng hoặc đã hết hạn.')
	input('Mã xác thực', '112233')
	click('Xác thực và đăng nhập')
	// Account is a separate lazy route after verification.
	await screen.findByText(student.displayName, {}, { timeout: 4000 })
	expect(requests.post).toHaveBeenLastCalledWith(
		'/auth/verify-email',
		{ email: student.email, password, otp: '112233' },
		expect.anything(),
	)
	expect(screen.queryByRole('link', { name: 'Quản lý người dùng' })).toBeNull()
	expect(requests.get).toHaveBeenCalledWith('/auth/me', {
		headers: { Authorization: 'Bearer test-access' },
	})
	click('Đăng xuất')
	await screen.findByRole('heading', { name: 'Đăng nhập' })
	expect(window.location.search).toBe('')
	expect(requests.post).toHaveBeenLastCalledWith(
		'/auth/logout',
		{},
		expect.anything(),
	)
})

it('resets a password using an OTP, logs in and shows the admin list', {
	timeout: 15000,
}, async () => {
	const admin = {
		...student,
		id: '2',
		email: 'admin@example.org',
		role: 'admin',
	}
	requests.post
		.mockResolvedValueOnce({ data: {} })
		.mockResolvedValueOnce({})
		.mockResolvedValueOnce({ data: { ...session, user: admin } })
		.mockResolvedValueOnce({})
	requests.get.mockImplementation(async (path) => ({
		data:
			path === '/notifications'
				? []
				: path === '/admin/overview'
					? {
							roles: [{ role: 'admin', count: 1 }],
							changes: [],
							schools: 0,
							pending: 0,
							newAccounts: 1,
						}
					: path === '/auth/me'
						? admin
						: { users: [student, admin] },
	}))
	render(<App />)
	fireEvent.click(
		await screen.findByRole(
			'link',
			{ name: 'Quên mật khẩu?' },
			{ timeout: 4000 },
		),
	)
	await screen.findByRole('heading', { name: 'Quên mật khẩu?' })
	input('Email', student.email)
	click('Gửi mã xác thực')
	await screen.findByLabelText('Mã xác thực')
	expect(requests.post).toHaveBeenLastCalledWith(
		'/auth/forgot-password',
		{ email: student.email },
		expect.anything(),
	)
	input('Mã xác thực', '012345')
	input('Mật khẩu mới', password)
	click('Lưu mật khẩu mới')
	await screen.findByText('Đã đổi mật khẩu')
	expect(requests.post).toHaveBeenLastCalledWith(
		'/auth/reset-password',
		{ email: student.email, password, otp: '012345' },
		expect.anything(),
	)
	click('Đăng nhập', 'link')
	await screen.findByLabelText('Mật khẩu')
	input('Email', student.email)
	input('Mật khẩu', password)
	click('Đăng nhập')
	fireEvent.click(
		await screen.findByRole(
			'link',
			{ name: 'Quản lý người dùng' },
			{ timeout: 4000 },
		),
	)
	await waitFor(() =>
		expect(requests.get).toHaveBeenCalledWith(
			'/admin/users',
			expect.anything(),
		),
	)
	await screen.findByRole('combobox', { name: `Vai trò của ${student.email}` })
	expect(screen.queryByLabelText(`Vai trò của ${admin.email}`)).toBeNull()
	const confirm = vi
		.spyOn(window, 'confirm')
		.mockReturnValueOnce(false)
		.mockReturnValueOnce(true)
	requests.request.mockResolvedValueOnce({
		data: { ...student, role: 'admin' },
	})
	await chooseSelect(`Vai trò của ${student.email}`, 'Quản trị viên')
	input('Lý do cập nhật', 'Phụ trách hệ thống')
	click('Lưu vai trò')
	expect(confirm).toHaveBeenCalledWith(
		expect.stringContaining('quyền quản trị'),
	)
	expect(requests.request).not.toHaveBeenCalled()
	click('Lưu vai trò')
	await waitFor(() =>
		expect(requests.request).toHaveBeenCalledWith({
			url: '/admin/users/1/role',
			method: 'PATCH',
			data: { role: 'admin', reason: 'Phụ trách hệ thống' },
			headers: {
				Authorization: 'Bearer test-access',
				'Content-Type': 'application/json',
				'X-CSRF-Protection': '1',
			},
		}),
	)
	await waitFor(() =>
		expect(screen.queryByText('Sinh viên', { selector: 'span' })).toBeNull(),
	)
})
