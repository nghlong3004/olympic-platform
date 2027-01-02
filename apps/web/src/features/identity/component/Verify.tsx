import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { auth, messageFor } from '../api/auth'
import { authSchema, defaults, type Mode } from '../schema/auth'
import { Password } from './Password'

export type Challenge = {
	email: string
	resend: () => Promise<void>
	verify: (otp: string) => Promise<void>
}

export function Verify({
	mode,
	challenge,
	onBack,
	onReset,
}: {
	mode: Mode
	challenge: Challenge
	onBack: () => void
	onReset: () => void
}) {
	const form = useForm<typeof defaults>({
		defaultValues: defaults,
		resolver: zodResolver(authSchema(mode, true)),
	})
	const {
		register,
		handleSubmit,
		setFocus,
		formState: { errors, isSubmitting },
	} = form
	const [error, setError] = useState('')
	const [sentAt, setSentAt] = useState(Date.now)
	const [now, tick] = useState(Date.now)
	const elapsed = Math.floor((now - sentAt) / 1000)
	const waiting = Math.max(0, 60 - elapsed)
	const expired = elapsed >= 600
	const [sending, setSending] = useState(false)
	const [resent, setResent] = useState(false)
	const reset = mode === 'forgot'
	const busy = isSubmitting || sending

	useEffect(() => {
		setFocus('otp')
	}, [setFocus])
	useEffect(() => {
		if (expired) return
		const timer = window.setInterval(() => tick(Date.now()), 1000)
		return () => window.clearInterval(timer)
	}, [expired])

	async function resend() {
		setSending(true)
		setError('')
		setResent(false)
		try {
			await challenge.resend()
			form.resetField('otp')
			setSentAt(Date.now())
			tick(Date.now())
			setResent(true)
			toast.success('Đã yêu cầu gửi lại mã.')
		} catch (err) {
			setError(messageFor(err))
			toast.error('Yêu cầu chưa thành công. Kiểm tra thông tin bên dưới.')
		} finally {
			setSending(false)
		}
	}

	const submit = handleSubmit(async ({ otp, password }) => {
		setError('')
		setResent(false)
		try {
			if (reset) {
				await auth.reset({ email: challenge.email, password, otp })
				toast.success('Mật khẩu đã được cập nhật.')
				onReset()
			} else {
				await challenge.verify(otp)
				toast.success('Đã xác thực tài khoản.')
			}
		} catch (err) {
			setError(messageFor(err))
			toast.error('Yêu cầu chưa thành công. Kiểm tra thông tin bên dưới.')
		}
	})

	return (
		<FormProvider {...form}>
			<h1>{reset ? 'Đặt lại mật khẩu' : 'Xác thực email'}</h1>
			<p className="intro">
				Nếu địa chỉ hợp lệ, mã 6 chữ số sẽ được gửi đến{' '}
				<strong>{challenge.email}</strong>. Mã có hiệu lực trong 10 phút.
			</p>
			<form noValidate onSubmit={submit}>
				<fieldset disabled={busy}>
					<div>
						<label htmlFor="otp">Mã xác thực</label>
						<Input
							fieldSize="lg"
							placeholder="000000"
							onPaste={(e) => {
								const code = e.clipboardData
									.getData('text')
									.replace(/[\s-]/g, '')
								if (/^\d{6}$/.test(code)) {
									e.preventDefault()
									form.setValue('otp', code, { shouldValidate: true })
								}
							}}
							id="otp"
							inputMode="numeric"
							autoComplete="one-time-code"
							maxLength={6}
							required
							aria-invalid={!!errors.otp}
							aria-describedby="otp-error"
							{...register('otp')}
						/>
						<small id="otp-error" className="error">
							{errors.otp?.message}
						</small>
					</div>
					{expired && (
						<p role="alert">Mã đã hết hạn. Hãy yêu cầu gửi lại mã.</p>
					)}
					{reset && <Password creating />}
					{resent && (
						<p role="status">Đã gửi lại yêu cầu. Hãy kiểm tra hộp thư.</p>
					)}
					{error && <p role="alert">{error}</p>}
					<Button
						size="lg"
						className="shadow-action whitespace-normal"
						type="submit"
						disabled={expired}
					>
						{isSubmitting
							? 'Đang xác thực…'
							: reset
								? 'Lưu mật khẩu mới'
								: 'Xác thực và đăng nhập'}
					</Button>
					<div className="actions">
						<Button
							variant="ghost"
							size="plain"
							className="text-small"
							type="button"
							onClick={onBack}
						>
							<ArrowLeft className="icon-default" /> Đổi email
						</Button>
						<Button
							variant="ghost"
							size="plain"
							className="text-small"
							type="button"
							disabled={waiting > 0}
							onClick={resend}
						>
							{sending
								? 'Đang gửi…'
								: waiting
									? `Gửi lại sau ${waiting}s`
									: 'Gửi lại mã'}
						</Button>
					</div>
				</fieldset>
			</form>
		</FormProvider>
	)
}
