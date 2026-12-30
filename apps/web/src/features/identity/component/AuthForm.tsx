import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import {
	ArrowLeft,
	ArrowRight,
	Eye,
	EyeOff,
	KeyRound,
	MailCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { FormProvider, useForm, useFormContext } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { auth, messageFor } from '../api/auth'
import { authSchema, defaults, type Mode } from '../schema/auth'

type Fields = typeof defaults
type Challenge = {
	email: string
	resend: () => Promise<void>
	verify: (otp: string) => Promise<void>
}

const titles = {
	login: 'Đăng nhập',
	register: 'Tạo tài khoản',
	forgot: 'Quên mật khẩu?',
}

function Password({ creating }: { creating: boolean }) {
	const {
		register,
		formState: { errors },
	} = useFormContext<Fields>()
	const [visible, setVisible] = useState(false)
	return (
		<div>
			<label htmlFor="password">{creating ? 'Mật khẩu mới' : 'Mật khẩu'}</label>
			<div className="password">
				<Input
					id="password"
					type={visible ? 'text' : 'password'}
					autoComplete={creating ? 'new-password' : 'current-password'}
					aria-invalid={!!errors.password}
					aria-describedby="password-help"
					required
					{...register('password')}
				/>
				<button
					className="icon-button"
					type="button"
					aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
					onClick={() => setVisible(!visible)}
				>
					{visible ? (
						<EyeOff className="icon-nav" />
					) : (
						<Eye className="icon-nav" />
					)}
				</button>
			</div>
			<small id="password-help" className={errors.password ? 'error' : ''}>
				{errors.password?.message ??
					(creating && 'Tối thiểu 12 ký tự, tối đa 72 byte.')}
			</small>
		</div>
	)
}

function Verify({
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
	const form = useForm<Fields>({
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
	const [waiting, setWaiting] = useState(60)
	const [sending, setSending] = useState(false)
	const [resent, setResent] = useState(false)
	const reset = mode === 'forgot'
	const busy = isSubmitting || sending

	useEffect(() => {
		setFocus('otp')
	}, [setFocus])
	useEffect(() => {
		if (!waiting) return
		const timer = window.setTimeout(() => setWaiting(waiting - 1), 1000)
		return () => window.clearTimeout(timer)
	}, [waiting])

	async function resend() {
		setSending(true)
		setError('')
		setResent(false)
		try {
			await challenge.resend()
			form.resetField('otp')
			setWaiting(60)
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
			<MailCheck className="symbol" aria-hidden="true" />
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
					{reset && <Password creating />}
					{resent && (
						<p role="status">Đã gửi lại yêu cầu. Hãy kiểm tra hộp thư.</p>
					)}
					{error && <p role="alert">{error}</p>}
					<Button className="primary" type="submit">
						{isSubmitting
							? 'Đang xác thực…'
							: reset
								? 'Lưu mật khẩu mới'
								: 'Xác thực và đăng nhập'}
					</Button>
					<div className="actions">
						<button type="button" onClick={onBack}>
							<ArrowLeft className="icon-default" /> Đổi email
						</button>
						<button type="button" disabled={waiting > 0} onClick={resend}>
							{sending
								? 'Đang gửi…'
								: waiting
									? `Gửi lại sau ${waiting}s`
									: 'Gửi lại mã'}
						</button>
					</div>
				</fieldset>
			</form>
		</FormProvider>
	)
}

export function AuthForm({ mode }: { mode: Mode }) {
	const form = useForm<Fields>({
		defaultValues: defaults,
		resolver: zodResolver(authSchema(mode)),
	})
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = form
	const [challenge, setChallenge] = useState<Challenge>()
	const [error, setError] = useState('')
	const [complete, setComplete] = useState(false)
	const signup = mode === 'register'
	const login = mode === 'login'
	const submit = handleSubmit(async ({ displayName, email, password }) => {
		setError('')
		try {
			if (login) {
				await auth.login({ email, password })
				toast.success('Đăng nhập thành công.')
			} else {
				const resend = signup
					? () => auth.register({ email, password, displayName })
					: () => auth.forgot(email)
				await resend()
				toast.success('Vui lòng kiểm tra email để nhận mã.')
				setChallenge({
					email,
					resend,
					verify: (otp) => auth.verify({ email, password, otp }),
				})
			}
		} catch (err) {
			setError(messageFor(err))
			toast.error('Yêu cầu chưa thành công. Kiểm tra thông tin bên dưới.')
		}
	})

	if (complete)
		return (
			<>
				<KeyRound aria-hidden="true" className="symbol" />
				<h1>Đã đổi mật khẩu</h1>
				<p role="status" className="intro">
					Đăng nhập lại bằng mật khẩu mới của bạn.
				</p>
				<Link className="primary" search={true} to="/login">
					Đăng nhập
				</Link>
			</>
		)
	if (challenge)
		return (
			<Verify
				challenge={challenge}
				mode={mode}
				onBack={() => setChallenge(undefined)}
				onReset={() => {
					setChallenge(undefined)
					setComplete(true)
				}}
			/>
		)

	return (
		<FormProvider {...form}>
			<h1>{titles[mode]}</h1>
			<p className="intro">
				{login
					? 'Tiếp tục ôn luyện cùng HUMG Olympic.'
					: signup
						? 'Dùng email của bạn để nhận mã xác thực.'
						: 'Nhập email đã đăng ký để nhận mã đặt lại mật khẩu.'}
			</p>
			<form onSubmit={submit} noValidate>
				<fieldset disabled={isSubmitting}>
					{signup && (
						<div>
							<label htmlFor="displayName">Tên hiển thị</label>
							<Input
								id="displayName"
								autoComplete="name"
								required
								aria-invalid={!!errors.displayName}
								aria-describedby="name-error"
								{...register('displayName')}
							/>
							<small id="name-error" className="error">
								{errors.displayName?.message}
							</small>
						</div>
					)}
					<div>
						<label htmlFor="email">Email</label>
						<Input
							type="email"
							id="email"
							autoComplete={login ? 'username' : 'email'}
							autoCapitalize="none"
							spellCheck={false}
							required
							maxLength={254}
							aria-invalid={!!errors.email}
							aria-describedby="email-error"
							{...register('email')}
						/>
						<small id="email-error" className="error">
							{errors.email?.message}
						</small>
					</div>
					{(login || signup) && <Password creating={signup} />}
					{login && (
						<Link className="forgot" search={true} to="/forgot-password">
							Quên mật khẩu?
						</Link>
					)}
					{error && <p role="alert">{error}</p>}
					<Button type="submit" className="primary">
						{isSubmitting
							? 'Đang xử lý…'
							: login
								? 'Đăng nhập'
								: 'Gửi mã xác thực'}{' '}
						<ArrowRight className="icon-nav" />
					</Button>
				</fieldset>
			</form>
			<div className="switch">
				{login ? (
					<>
						Chưa có tài khoản?{' '}
						<Link search={true} to="/register">
							Đăng ký
						</Link>
					</>
				) : (
					<Link search={true} to="/login">
						<ArrowLeft className="icon-default" /> Quay lại đăng nhập
					</Link>
				)}
			</div>
		</FormProvider>
	)
}
