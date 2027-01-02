import { useLocation, useRouter } from '@tanstack/react-router'
import { useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'
import { safeReturnTo } from '@/app/routes'
import { Button } from '@/components/ui/button'
import { auth, googleAuthorizationMessage, messageFor } from '../api/auth'
import { useProviders } from '../hook/useProviders'
import { GoogleButton } from './GoogleButton'
import darkMark from './google-dark.png'
import lightMark from './google-light.png'
import './google-redirect.css'

export function GoogleEntry({ signup }: { signup: boolean }) {
	const providers = useProviders()
	const { pathname, searchStr } = useLocation()
	const { history } = useRouter()
	const request = useRef<AbortController | null>(null)
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const description = useId()
	const id = providers.data?.googleClientId
	useEffect(() => {
		const params = new URLSearchParams(searchStr)
		const result = params.get('googleResult')
		if (!result) return
		const message = googleAuthorizationMessage(result)
		if (message) {
			setError(message)
			if (result === 'google_cancelled') toast.info(message)
			else toast.error(message)
		}
		params.delete('googleResult')
		history.replace(params.size ? `${pathname}?${params}` : pathname)
	}, [history, pathname, searchStr])
	useEffect(() => {
		function restored(event: PageTransitionEvent) {
			if (!event.persisted) return
			request.current?.abort()
			request.current = null
			setPending(false)
		}
		window.addEventListener('pageshow', restored)
		return () => {
			request.current?.abort()
			window.removeEventListener('pageshow', restored)
		}
	}, [])

	async function begin() {
		if (request.current) return
		const attempt = new AbortController()
		request.current = attempt
		setPending(true)
		setError('')
		let leaving = false
		try {
			const config =
				providers.data ??
				(await providers.refetch({ cancelRefetch: false, throwOnError: true }))
					.data
			if (attempt.signal.aborted) return
			if (!config?.googleClientId) {
				toast.info(
					'Đăng nhập Google chưa được bật. Bạn có thể dùng email và mật khẩu.',
				)
				return
			}
			if (!config.googleRedirect) {
				toast.info('Hãy chọn nút chính thức của Google khi nút xuất hiện.')
				return
			}
			const params = new URLSearchParams(searchStr)
			const data = await auth.authorizeGoogle(
				{
					mode: signup ? 'register' : 'login',
					teach: signup && params.get('intent') === 'teach',
					returnTo: safeReturnTo(params.get('returnTo')),
				},
				attempt.signal,
			)
			if (attempt.signal.aborted) return
			const destination = new URL(data.authorizationUrl)
			if (
				destination.origin !== 'https://accounts.google.com' ||
				destination.pathname !== '/o/oauth2/v2/auth' ||
				destination.username ||
				destination.password ||
				destination.hash
			)
				throw new Error('Invalid Google authorization destination')
			window.location.assign(destination.href)
			leaving = true
		} catch (cause) {
			if (attempt.signal.aborted) return
			const message = messageFor(cause)
			setError(message)
			toast.error(message)
		} finally {
			if (!leaving && request.current === attempt && !attempt.signal.aborted) {
				request.current = null
				setPending(false)
			}
		}
	}
	if (!id && !providers.isPending && !providers.isError && !error) return null
	const label = signup ? 'Đăng ký với Google' : 'Đăng nhập với Google'
	return (
		<>
			{id && !providers.data?.googleRedirect ? (
				<GoogleButton clientId={id} signup={signup} />
			) : (
				<div className="google-redirect">
					<Button
						variant="platform"
						type="button"
						className="google-redirect-button"
						aria-disabled={pending}
						aria-describedby={error ? description : undefined}
						onClick={() => void begin()}
					>
						<img
							src={lightMark}
							alt=""
							className="google-redirect-mark-light"
							width="20"
							height="20"
						/>
						<img
							src={darkMark}
							alt=""
							className="google-redirect-mark-dark"
							width="20"
							height="20"
						/>
						{pending ? 'Đang mở Google…' : error ? 'Thử lại với Google' : label}
					</Button>
					<span className="sr-only" role="status">
						{pending ? 'Đang mở Google…' : ''}
					</span>
					{error && (
						<span className="sr-only" id={description}>
							{error}
						</span>
					)}
				</div>
			)}
			<div className="auth-divider">hoặc dùng email</div>
		</>
	)
}
