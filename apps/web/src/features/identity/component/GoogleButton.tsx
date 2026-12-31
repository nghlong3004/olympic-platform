import { useEffect, useState } from 'react'
import { LoaderCircle, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { auth, messageFor } from '../api/auth'
import { useGoogleButton } from '../hook/useGoogleButton'
import './google.css'

type Options = { clientId: string; signup?: boolean; linked?: () => void }
export function GoogleButton(props: Options) {
	const [attempt, retry] = useState(0)
	return (
		<GoogleAttempt key={attempt} {...props} retry={() => retry((a) => a + 1)} />
	)
}

function GoogleAttempt({
	clientId,
	signup,
	linked,
	retry,
}: Options & { retry: () => void }) {
	const [error, setError] = useState('')
	const [busy, setBusy] = useState(false)
	useEffect(() => {
		if (!error) return
		const id = toast.error(<span role="alert">{error}</span>, {
			duration: 10000,
		})
		return () => {
			toast.dismiss(id)
		}
	}, [error])
	function report(message: string) {
		setBusy(false)
		setError(message)
	}
	async function complete(credential: string) {
		if (busy) return
		setBusy(true)
		try {
			if (linked) {
				await auth.linkGoogle({ credential })
				toast.success(
					'Đã liên kết Google. Lần sau bạn có thể đăng nhập bằng Google.',
				)
				linked()
			} else {
				await auth.googleLogin({ credential })
				toast.success('Đăng nhập thành công.')
			}
		} catch (err) {
			report(linked && err instanceof Error ? err.message : messageFor(err))
		}
	}
	const target = useGoogleButton(clientId, signup ?? false, complete, report)
	return (
		<div className="google-entry" aria-busy={busy}>
			<div className="google-button" ref={target} inert={busy || !!error} />
			{busy && (
				<span className="google-state" role="status">
					<LoaderCircle
						className="icon-default motion-safe:animate-spin"
						aria-hidden="true"
					/>
					Xác minh với Google…
				</span>
			)}
			{error && (
				<button
					type="button"
					className="google-state"
					aria-description={error}
					title={error}
					onClick={retry}
				>
					<RotateCcw className="icon-default" aria-hidden="true" />
					Thử lại với Google
				</button>
			)}
		</div>
	)
}
