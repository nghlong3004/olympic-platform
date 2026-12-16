import axios from 'axios'

export const roleNames = {
	student: 'Sinh viên',
	team_leader: 'Đội trưởng',
	lecturer: 'Giảng viên',
	school_representative: 'Đại diện trường',
	admin: 'Quản trị viên',
}

export type User = {
	id: string
	email: string
	displayName: string
	role: keyof typeof roleNames
}

type Session = {
	user: User
	accessToken: string
	expiresIn: number
}

type Credentials = { email: string; password: string }
const messages: Record<string, string> = {
	invalid_input: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.',
	invalid_credentials: 'Email hoặc mật khẩu không đúng.',
	invalid_otp: 'Mã xác thực không đúng hoặc đã hết hạn.',
	unauthenticated: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
	forbidden: 'Bạn không có quyền xem nội dung này.',
	rate_limited: 'Bạn đã thử quá nhiều lần. Vui lòng đợi rồi thử lại.',
}

export function messageFor(error: unknown) {
	if (axios.isAxiosError(error)) {
		if (!error.response)
			return 'Không thể kết nối. Vui lòng kiểm tra mạng và thử lại.'
		if (error.response.status === 404) return 'Không tìm thấy người dùng.'
		const code = error.response.data?.code
		if (Object.hasOwn(messages, code)) return messages[code]
	}
	return 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.'
}

function isUnauthorized(error: unknown) {
	return axios.isAxiosError(error) && error.response?.status === 401
}

// Only one tab may rotate or replace the shared HttpOnly cookie at a time.
function withCookieLock<T>(work: () => Promise<T>) {
	return navigator.locks
		? navigator.locks.request('olympic-session', work)
		: work()
}

export function createAuth(
	http = axios.create({ baseURL: '/api/v1', timeout: 15000 }),
) {
	// Keep credentials out of the router, query cache, broadcast messages and browser storage.
	let token = ''
	let expiresAt = 0
	let user: User | null | undefined | 'offline'
	let generation = 0
	let pending: Promise<void> | undefined
	let channel: BroadcastChannel | undefined
	const listeners = new Set<() => void>()

	function publish(session: Session | null, offline = false) {
		token = session?.accessToken ?? ''
		expiresAt = Date.now() + (session?.expiresIn ?? 0) * 1000
		user = offline ? 'offline' : (session?.user ?? null)
		for (const notify of listeners) notify()
	}

	async function post<T = void>(path: string, payload: object) {
		const result = await http.post<T>(`/auth/${path}`, payload, {
			headers: { 'X-CSRF-Protection': '1', 'Content-Type': 'application/json' },
		})
		return result.data
	}

	function refresh() {
		if (pending) return pending
		const start = generation
		pending = withCookieLock(async () => {
			if (generation !== start) return
			try {
				const session = await post<Session>('refresh', {})
				if (generation === start) publish(session)
			} catch (error) {
				if (generation === start) publish(null, !isUnauthorized(error))
			}
		}).finally(() => {
			pending = undefined
		})
		return pending
	}

	function signIn(path: 'login' | 'verify-email', payload: object) {
		return withCookieLock(async () => {
			const session = await post<Session>(path, payload)
			generation++
			publish(session)
			channel?.postMessage('signed-in')
		})
	}

	function endSession(path: 'logout' | 'reset-password', payload: object) {
		return withCookieLock(async () => {
			try {
				await post(path, payload)
			} catch (error) {
				if (path !== 'logout' || !isUnauthorized(error)) throw error
			}
			generation++
			publish(null)
			channel?.postMessage('signed-out')
		})
	}

	async function authorized<T>(path: string, patch?: { role: User['role'] }) {
		const start = generation
		const expectedUser = user && user !== 'offline' ? user.id : null
		if (token && Date.now() >= expiresAt) await refresh()
		for (let attempt = 0; attempt < 2; attempt++) {
			const access = token
			if (
				!access ||
				start !== generation ||
				!user ||
				user === 'offline' ||
				user.id !== expectedUser
			)
				break
			try {
				const headers = { Authorization: `Bearer ${access}` }
				const result = patch
					? await http.patch<T>(path, patch, {
							headers: {
								...headers,
								'X-CSRF-Protection': '1',
								'Content-Type': 'application/json',
							},
						})
					: await http.get<T>(path, { headers })
				if (start !== generation) break
				return result.data
			} catch (error) {
				// Never cache an AxiosError containing the Authorization header in React Query.
				if (!isUnauthorized(error) || start !== generation)
					throw new Error(messageFor(error))
				if (access !== token) continue
				if (attempt === 0) await refresh()
				else publish(null)
			}
		}
		throw new Error(messages.unauthenticated)
	}

	function start() {
		if ('BroadcastChannel' in window) {
			channel = new BroadcastChannel('olympic-auth')
			channel.onmessage = ({ data }) => {
				generation++
				publish(null)
				if (data === 'signed-in')
					void (pending ?? Promise.resolve()).then(refresh)
			}
		}
		if (user === undefined) void refresh()
		const renew = () => {
			if (
				token &&
				document.visibilityState === 'visible' &&
				Date.now() >= expiresAt - 15000
			)
				void refresh()
		}
		const timer = window.setInterval(renew, 15000)
		document.addEventListener('visibilitychange', renew)
		return () => {
			channel?.close()
			channel = undefined
			window.clearInterval(timer)
			document.removeEventListener('visibilitychange', renew)
		}
	}

	return {
		start,
		subscribe(listener: () => void) {
			listeners.add(listener)
			return () => listeners.delete(listener)
		},
		currentUser: () => user,
		refresh,
		logout: () => endSession('logout', {}),
		login: (data: Credentials) => signIn('login', data),
		register: (data: Credentials & { displayName: string }) =>
			post('register', data),
		verify: (email: string, otp: string) =>
			signIn('verify-email', { email, otp }),
		forgot: (email: string) => post('forgot-password', { email }),
		reset: (data: Credentials & { otp: string }) =>
			endSession('reset-password', data),
		me: () => authorized<User>('/auth/me'),
		users: () => authorized<{ users: User[] }>('/admin/users'),
		changeRole: (id: string, role: User['role']) =>
			authorized<User>(`/admin/users/${encodeURIComponent(id)}/role`, { role }),
	}
}

export const auth = createAuth()
