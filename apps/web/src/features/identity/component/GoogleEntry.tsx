import { useQuery } from '@tanstack/react-query'
import { Link2, Link2Off } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { User, UnlinkGoogleBody } from '@/generated/model'
import { auth, messageFor } from '../api/auth'
import { GoogleLoadError, loadGoogleIdentity } from '../api/google'
import './google.css'

import { useProviders } from '../hook/useProviders'

type Options = { clientId: string; linked?: () => void }
function GoogleButton(props: Options) {
	const [attempt, retry] = useState(0)
	return (
		<GoogleAttempt key={attempt} {...props} retry={() => retry((a) => a + 1)} />
	)
}

function GoogleAttempt({
	clientId,
	linked,
	retry,
}: Options & { retry: () => void }) {
	const target = useRef<HTMLDivElement>(null)

	const [error, report] = useState('')
	const [ready, setReady] = useState(false)
	const [busy, setBusy] = useState(false)
	const complete = useEffectEvent(async (credential: string) => {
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
	})
	useEffect(() => {
		const node = target.current
		if (!node) return
		let active = true
		let observer: ResizeObserver | undefined
		async function mount(element: HTMLDivElement) {
			try {
				const sdk = await loadGoogleIdentity()
				if (!active) return
				const { nonce } = await auth.googleChallenge()
				if (!active) return
				sdk.initialize({
					client_id: clientId,
					nonce,
					auto_select: false,
					callback: ({ credential }) => {
						if (active) void complete(credential)
					},
				})
				let previous = 0
				const draw = () => {
					const width = Math.min(400, Math.floor(element.clientWidth))
					if (!active || width < 1 || width === previous) return
					previous = width
					element.replaceChildren()
					sdk.renderButton(element, {
						width,
						type: 'standard',
						locale: 'vi',
						theme: 'outline',
						text: width < 248 ? 'signin' : 'signin_with',
						size: 'large',
					})
					setReady(true)
				}
				draw()
				observer = new ResizeObserver(draw)
				observer.observe(element)
			} catch (e) {
				if (active)
					report(e instanceof GoogleLoadError ? e.message : messageFor(e))
			}
		}
		void mount(node)
		return () => {
			active = false
			observer?.disconnect()
			node.replaceChildren()
		}
	}, [clientId])
	return (
		<div className="google-entry" aria-busy={busy}>
			<div
				className="google-button"
				ref={target}
				hidden={Boolean(error)}
				inert={busy}
			/>
			{!ready && !error && (
				<span aria-hidden="true" className="google-placeholder skeleton" />
			)}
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

export function GoogleEntry() {
	const providers = useProviders()
	const id = providers.data?.googleClientId
	if (!id) return null
	return (
		<>
			<div className="auth-divider">hoặc</div>
			<GoogleButton clientId={id} />
		</>
	)
}

function Unlink({ done }: { done: () => void }) {
	const {
		register,
		handleSubmit,
		formState: { isSubmitting },
		reset,
	} = useForm<UnlinkGoogleBody>()
	const [error, report] = useState('')
	return (
		<form
			className="stack"
			onSubmit={handleSubmit(async (data) => {
				report('')
				try {
					await auth.unlinkGoogle(data)
					reset()
					toast.success('Đã gỡ liên kết Google và đăng xuất các phiên khác.')
					done()
				} catch (e) {
					if (e instanceof Error) report(e.message)
				}
			})}
		>
			<p>
				Gỡ liên kết sẽ đăng xuất các thiết bị khác. Xác nhận bằng mật khẩu HUMG
				Olympic để tiếp tục đăng nhập bằng email.
			</p>
			<label>
				Mật khẩu HUMG Olympic
				<input
					required
					type="password"
					autoComplete="current-password"
					{...register('password')}
				/>
			</label>
			<small>
				Nếu chỉ đăng nhập qua Google, hãy đăng xuất rồi chọn Quên mật khẩu để
				tạo mật khẩu trước.
			</small>
			{error && <p role="alert">{error}</p>}
			<button className="secondary" type="submit" disabled={isSubmitting}>
				<Link2Off className="icon-default" />
				Gỡ liên kết Google
			</button>
		</form>
	)
}

export function GoogleSettings({ user }: { user: User }) {
	const providers = useProviders()
	const status = useQuery({
		queryKey: ['google-link', user.id],
		queryFn: auth.googleLink,
	})
	const [open, toggle] = useState(false)
	const id = providers.data?.googleClientId
	const linked = status.data?.linked
	if (!id && !linked) return null
	return (
		<details
			className="google-settings"
			onToggle={(e) => toggle(e.currentTarget.open)}
		>
			<summary>
				<Link2 className="icon-default" />
				{linked ? 'Đã liên kết Google' : 'Liên kết Google'}
			</summary>
			{open &&
				(status.isError ? (
					<>
						<p role="alert">{status.error.message}</p>
						<button type="button" onClick={() => status.refetch()}>
							Thử lại
						</button>
					</>
				) : linked ? (
					<Unlink done={() => void status.refetch()} />
				) : (
					id &&
					!status.isPending && (
						<>
							<p>
								Chọn tài khoản Google có email <strong>{user.email}</strong> để
								đăng nhập nhanh trong những lần sau.
							</p>
							<GoogleButton
								clientId={id}
								linked={() => void status.refetch()}
							/>
						</>
					)
				))}
		</details>
	)
}
