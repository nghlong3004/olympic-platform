import axios, { type AxiosRequestConfig } from 'axios'
import type {
	AssignRoleBody,
	GoogleCredential,
	GoogleAuthorization,
	GoogleAuthorizationInput,
	GoogleChallenge,
	GoogleLink,
	LoginProviders,
	UnlinkGoogleBody,
	Credentials,
	BrowserSession as Session,
	User,
} from '@/generated/model'

export type { User } from '@/generated/model'

export const roleNames = {
	student: 'Sinh viên',
	team_leader: 'Đội trưởng',
	lecturer: 'Giảng viên',
	school_representative: 'Đại diện trường',
	admin: 'Quản trị viên',
}

const messages: Record<string, string> = {
	google_cancelled: 'Bạn đã hủy đăng nhập với Google.',
	google_unavailable:
		'Chưa thể đăng nhập với Google. Hãy thử lại hoặc dùng email và mật khẩu.',
	google_disabled:
		'Đăng nhập Google chưa được bật. Bạn có thể dùng email và mật khẩu.',
	google_credential:
		'Phiên xác minh Google đã hết hạn hoặc không hợp lệ. Hãy thử lại.',
	google_link_required:
		'Email này đã có tài khoản. Hãy đăng nhập bằng mật khẩu rồi liên kết Google trong Tài khoản.',
	google_link_conflict:
		'Liên kết Google đã thay đổi hoặc đã được sử dụng. Hãy tải lại trang.',
	google_verify_email:
		'Hãy đăng ký và xác minh email trước, sau đó liên kết Google trong Tài khoản.',
	google_password_required:
		'Cần mật khẩu chính xác của HUMG Olympic. Nếu chưa có mật khẩu, hãy chọn Quên mật khẩu để tạo.',
	lecturer_request_changed:
		'Yêu cầu đã được gửi hoặc xử lý. Hãy tải lại trang.',
	award_revoked: 'Thành tích đã bị thu hồi.',
	duplicate_award: 'Thành tích này đã được ghi nhận.',
	invalid_learning_input: 'Kiểm tra lại thông tin đề bài.',
	learning_conflict: 'Trạng thái bài đã thay đổi. Vui lòng tải lại.',
	team_conflict:
		'Tên đội đã tồn tại hoặc danh sách đã thay đổi. Vui lòng kiểm tra lại.',
	team_membership_role:
		'Hãy chuyển quyền đội trưởng hoặc gỡ thành viên khỏi đội trước khi đổi trường hay quyền.',
	name_taken: 'Tên hiển thị đã được sử dụng.',
	rename_locked: 'Bạn chưa thể đổi tên lần nữa.',
	already_reported: 'Bạn đã báo cáo nội dung này.',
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
		const code = error.response.data?.code
		if (Object.hasOwn(messages, code)) return messages[code]
		if (error.response.status === 404) return 'Nội dung không còn tồn tại.'
		if (error.response.status === 409)
			return 'Dữ liệu đã thay đổi. Vui lòng tải lại trước khi tiếp tục.'
		if (error.response.status === 413)
			return 'Tệp hoặc nội dung vượt quá giới hạn cho phép.'
	}
	return 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.'
}

export function googleAuthorizationMessage(result: string) {
	if (
		[
			'google_cancelled',
			'google_disabled',
			'google_credential',
			'google_link_required',
			'google_verify_email',
			'google_unavailable',
			'rate_limited',
		].includes(result)
	)
		return messages[result]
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

	async function post<T = void>(
		path: string,
		payload: object,
		signal?: AbortSignal,
	) {
		const result = await http.post<T>(`/auth/${path}`, payload, {
			headers: { 'X-CSRF-Protection': '1', 'Content-Type': 'application/json' },
			signal,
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

	function signIn(path: 'login' | 'verify-email' | 'google', payload: object) {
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

	async function authorized<T>(path: string, options: AxiosRequestConfig = {}) {
		const method = options.method?.toUpperCase() ?? 'GET'
		const target = new URL(`/api/v1${path}`, window.location.origin)
		if (
			!/^\/(?![/\\])/.test(path) ||
			!target.pathname.startsWith('/api/v1/') ||
			(target.pathname.startsWith('/api/v1/auth/') && path !== '/auth/me')
		)
			throw new Error('Đường dẫn API không hợp lệ.')
		if (method === 'GET' && user === null) {
			try {
				return (
					await http.get<T>(path, {
						params: options.params,
						signal: options.signal,
					})
				).data
			} catch (error) {
				throw new Error(messageFor(error))
			}
		}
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
				const key = options.headers?.['Idempotency-Key']
				const result =
					method === 'GET'
						? await http.get<T>(path, {
								headers,
								params: options.params,
								signal: options.signal,
							})
						: await http.request<T>({
								url: path,
								method,
								data: options.data ?? {},
								params: options.params,
								signal: options.signal,
								headers: {
									...headers,
									'X-CSRF-Protection': '1',
									'Content-Type': 'application/json',
									...(key ? { 'Idempotency-Key': String(key) } : {}),
								},
							})
				if (start !== generation || user?.id !== expectedUser) break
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
		authorized,
		start,
		subscribe(listener: () => void) {
			listeners.add(listener)
			return () => listeners.delete(listener)
		},
		currentUser: () => user,
		refresh,
		logout: () => endSession('logout', {}),
		providers: async () =>
			(await http.get<LoginProviders>('/auth/providers')).data,
		googleChallenge: () =>
			withCookieLock(() => post<GoogleChallenge>('google/challenge', {})),
		authorizeGoogle: (data: GoogleAuthorizationInput, signal: AbortSignal) =>
			post<GoogleAuthorization>('google/authorize', data, signal),
		googleLogin: (data: GoogleCredential) => signIn('google', data),
		googleLink: () => authorized<GoogleLink>('/account/google'),
		linkGoogle: (data: GoogleCredential) =>
			authorized<void>('/account/google', { method: 'POST', data }),
		unlinkGoogle: (data: UnlinkGoogleBody) =>
			authorized<void>('/account/google', { method: 'DELETE', data }),
		login: (data: Credentials) => signIn('login', data),
		register: (data: Credentials & { displayName: string }) =>
			post('register', data),
		verify: (data: Credentials & { otp: string }) =>
			signIn('verify-email', data),
		forgot: (email: string) => post('forgot-password', { email }),
		reset: (data: Credentials & { otp: string }) =>
			endSession('reset-password', data),
		me: () => authorized<User>('/auth/me'),
		users: (term = '', role = '') =>
			authorized<{ users: User[] }>(
				'/admin/users',
				term || role
					? { params: { q: term || undefined, role: role || undefined } }
					: {},
			),
		changeRole: (id: string, data: AssignRoleBody) =>
			authorized<User>(`/admin/users/${encodeURIComponent(id)}/role`, {
				method: 'PATCH',
				data,
			}),
	}
}

export const auth = createAuth()
