import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { messageFor } from '../api/auth'
import darkMark from './google-dark.png'
import lightMark from './google-light.png'
import './google-redirect.css'

export function GoogleRedirectButton({
	label,
	start,
	error = '',
}: {
	label: string
	start: (signal: AbortSignal) => Promise<string | undefined>
	error?: string
}) {
	const request = useRef<AbortController | null>(null)
	const [pending, setPending] = useState(false)
	const [failure, setFailure] = useState('')
	const description = useId()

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
		setFailure('')
		let leaving = false
		try {
			const result = await start(attempt.signal)
			if (!result || attempt.signal.aborted) return
			const destination = new URL(result)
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
			if (!attempt.signal.aborted) setFailure(messageFor(cause))
		} finally {
			if (!leaving && !attempt.signal.aborted) {
				request.current = null
				setPending(false)
			}
		}
	}

	const message = failure || error
	return (
		<div className="google-redirect">
			<Button
				variant="unstyled"
				type="button"
				className="google-redirect-button"
				aria-disabled={pending}
				aria-describedby={message ? description : undefined}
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
				{pending ? 'Đang mở Google…' : message ? 'Thử lại với Google' : label}
			</Button>
			<span className="sr-only" role="status">
				{pending ? 'Đang mở Google…' : ''}
			</span>
			{message && (
				<span className="sr-only" id={description} role="alert">
					{message}
				</span>
			)}
		</div>
	)
}
