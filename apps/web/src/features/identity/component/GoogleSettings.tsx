import { useQuery } from '@tanstack/react-query'
import { Link2, Link2Off } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { User, UnlinkGoogleBody } from '@/generated/model'
import { auth } from '../api/auth'
import { useProviders } from '../hook/useProviders'
import { GoogleButton } from './GoogleButton'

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
