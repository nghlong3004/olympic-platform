import { useQuery } from '@tanstack/react-query'
import { useLocation, useRouter } from '@tanstack/react-router'
import { Link2, Link2Off, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import type { UnlinkGoogleBody, User } from '@/generated/model'
import { auth, googleAuthorizationMessage } from '../api/auth'
import { useProviders } from '../hook/useProviders'
import { GoogleRedirectButton } from './GoogleRedirectButton'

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
				<Input
					className="mt-2"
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
			<Button
				variant="secondary"
				type="submit"
				disabled={isSubmitting}
			>
				<Link2Off className="icon-default" />
				Gỡ liên kết Google
			</Button>
		</form>
	)
}

export function GoogleSettings({ user }: { user: User }) {
	const providers = useProviders()
	const status = useQuery({
		queryKey: ['google-link', user.id],
		queryFn: auth.googleLink,
	})
	const { pathname, searchStr } = useLocation()
	const { history } = useRouter()
	const [open, toggle] = useState(false)
	const [completing, setCompleting] = useState(false)
	const [error, setError] = useState('')
	const handled = useRef(false)
	const { refetch } = status
	useEffect(() => {
		const params = new URLSearchParams(searchStr)
		const result = params.get('googleResult')
		if (!result || handled.current) return
		handled.current = true
		params.delete('googleResult')
		history.replace(params.size ? `${pathname}?${params}` : pathname)
		toggle(true)
		if (result === 'google_link_pending') {
			setCompleting(true)
			void auth
				.completeGoogleLink()
				.then(async () => {
					await refetch()
					toast.success('Đã liên kết tài khoản Google.')
				})
				.catch((cause: Error) => setError(cause.message))
				.finally(() => setCompleting(false))
		} else {
			const feedback =
				result === 'google_cancelled'
					? 'Bạn đã hủy liên kết Google.'
					: googleAuthorizationMessage(result)
			if (feedback) setError(feedback)
		}
	}, [history, pathname, refetch, searchStr])

	const available = providers.data?.googleRedirect
	const linked = status.data?.linked
	if (!available && !linked && !error && !completing) return null
	return (
		<Collapsible
			className="google-settings border-t border-border"
			open={open}
			onOpenChange={toggle}
		>
			<CollapsibleTrigger
				indicator={false}
				className="flex w-full cursor-pointer items-center gap-2 pt-3 font-action text-brand"
			>
				<Link2 className="icon-default" />
				{linked ? 'Đã liên kết Google' : 'Liên kết Google'}

				<Plus
					aria-hidden="true"
					className="disclosure-plus size-[1em] flex-none ms-auto group-data-[state=open]:hidden"
				/>
				<Minus
					aria-hidden="true"
					className="disclosure-minus size-[1em] flex-none ms-auto group-data-[state=closed]:hidden"
				/>
			</CollapsibleTrigger>
			<CollapsibleContent className="mt-3">
				{open && error && <p role="alert">{error}</p>}
				{open &&
					(completing ? (
						<p role="status">Đang xác minh liên kết Google…</p>
					) : status.isError ? (
						<>
							<p role="alert">{status.error.message}</p>
							<Button
								variant="ghost"
								size="plain"
								type="button"
								onClick={() => status.refetch()}
							>
								Thử lại
							</Button>
						</>
					) : linked ? (
						<Unlink done={() => void status.refetch()} />
					) : (
						available &&
						!status.isPending && (
							<>
								<p>
									Chọn tài khoản Google có email <strong>{user.email}</strong>{' '}
									để đăng nhập nhanh trong những lần sau.
								</p>
								<GoogleRedirectButton
									label="Liên kết tài khoản Google"
									start={async (signal) => {
										setError('')
										return (await auth.authorizeGoogleLink(signal))
											.authorizationUrl
									}}
								/>
							</>
						)
					))}
			</CollapsibleContent>
		</Collapsible>
	)
}
