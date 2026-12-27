// @vitest-environment jsdom
import axios from 'axios'
import { afterEach, expect, it, vi } from 'vitest'
import { createAuth } from './auth'

function setup() {
	const http = axios.create()
	const get = vi.spyOn(http, 'get').mockResolvedValue({ data: user })
	const post = vi.spyOn(http, 'post').mockResolvedValue({ data: session })
	return { client: createAuth(http), post, get }
}

const user = {
	id: 'u',
	email: 'user@example.org',
	displayName: 'User',
	role: 'student',
}
const session = { accessToken: 'test-token', expiresIn: 300, user }
const unauthorized = { isAxiosError: true, response: { status: 401 } }

afterEach(() => {
	vi.useRealTimers()
	vi.restoreAllMocks()
})

it('restores from an HttpOnly cookie on startup, never saves tokens in web storage', async () => {
	const { client, post, get } = setup()
	const storage = vi.spyOn(Storage.prototype, 'setItem')
	const stop = client.start()
	try {
		await client.refresh()
		expect(post).toHaveBeenCalledTimes(1)
		expect(post).toHaveBeenCalledWith(
			'/auth/refresh',
			{},
			{
				headers: {
					'Content-Type': 'application/json',
					'X-CSRF-Protection': '1',
				},
			},
		)
		expect(client.currentUser()).toEqual(user)
		expect(storage).not.toHaveBeenCalled()
		await client.me()
		expect(get).toHaveBeenCalledWith('/auth/me', {
			headers: { Authorization: 'Bearer test-token' },
		})
	} finally {
		stop()
	}
})

it('shares a refresh across parallel 401s and retries once with the rotated bearer', async () => {
	const { client, post, get } = setup()
	await client.login({ email: user.email, password: 'test-password' })
	get.mockRejectedValueOnce(unauthorized).mockRejectedValueOnce(unauthorized)
	post.mockResolvedValueOnce({ data: { ...session, accessToken: 'next' } })
	await Promise.all([client.me(), client.me()])
	expect(post.mock.calls.map(([path]) => path)).toEqual([
		'/auth/login',
		'/auth/refresh',
	])
	expect(
		get.mock.calls.map(([, config]) => config?.headers?.Authorization),
	).toEqual([
		'Bearer test-token',
		'Bearer test-token',
		'Bearer next',
		'Bearer next',
	])
})

it('refreshes an expired credential before sending a new request', async () => {
	vi.useFakeTimers()
	const { client, post, get } = setup()
	await client.refresh()
	vi.advanceTimersByTime(300000)
	post.mockResolvedValueOnce({ data: { ...session, accessToken: 'renewed' } })
	await client.me()
	expect(get).toHaveBeenCalledTimes(1)
	expect(get).toHaveBeenCalledWith('/auth/me', {
		headers: { Authorization: 'Bearer renewed' },
	})
})

it('clears the session after failed renewal instead of starting a retry loop', async () => {
	const { client, post, get } = setup()
	await client.refresh()
	get.mockRejectedValue(unauthorized)
	post.mockRejectedValue(unauthorized)
	await expect(client.me()).rejects.toThrow('Phiên đăng nhập')
	expect(post).toHaveBeenCalledTimes(2)
	expect(client.currentUser()).toBeNull()
	expect(get).toHaveBeenCalledTimes(1)
})

it('never retries forbidden requests or exposes sensitive Axios errors', async () => {
	const { client, post, get } = setup()
	await client.refresh()
	get.mockRejectedValue({
		isAxiosError: true,
		config: { headers: { Authorization: session.accessToken } },
		response: { status: 403, data: { code: 'forbidden' } },
	})
	await expect(client.users()).rejects.toThrow('Bạn không có quyền')
	expect(post).toHaveBeenCalledTimes(1)
	expect(client.currentUser()).toEqual(user)
})

it('discards a delayed refresh response after logout', async () => {
	const { client, post } = setup()
	await client.refresh()
	let release: () => void = () => undefined
	post.mockReturnValueOnce(
		new Promise((resolve) => {
			release = () => resolve({ data: session })
		}),
	)
	const refresh = client.refresh()
	await client.logout()
	release()
	await refresh
	expect(client.currentUser()).toBeNull()
})
