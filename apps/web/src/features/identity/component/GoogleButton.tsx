import { useState } from 'react'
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
	const [error, report] = useState('')

	const [busy, setBusy] = useState(false)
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
		} finally {
			setBusy(false)
		}
	}
	const target = useGoogleButton(clientId, signup ?? false, complete, report)
	return (
		<div className="google-entry" aria-busy={busy}>
			<div
				className="google-button"
				ref={target}
				hidden={Boolean(error)}
				inert={busy}
			/>
			{busy && <small role="status">Đang xác minh với Google…</small>}
			{error && (
				<>
					<p role="alert">{error}</p>
					<button type="button" className="secondary" onClick={retry}>
						Thử lại với Google
					</button>
				</>
			)}
		</div>
	)
}
