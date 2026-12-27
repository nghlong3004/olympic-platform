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
import { auth, messageFor } from '../api/auth'

type Mode = 'login' | 'register' | 'forgot'
type Fields = {
	displayName: string
	email: string
	password: string
	otp: string
}
type Challenge = { email: string; resend: () => Promise<void>; verify: (otp: string) => Promise<void> }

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
				<input
					id="password"
					type={visible ? 'text' : 'password'}
					autoComplete={creating ? 'new-password' : 'current-password'}
					aria-invalid={!!errors.password}
					aria-describedby="password-help"
					required
					{...register('password', {
						required: 'Nhập mật khẩu.',
						validate: (value) => {
							if (creating && [...value].length < 12)
								return 'Mật khẩu cần ít nhất 12 ký tự.'
							return (
								new TextEncoder().encode(value).length <= 72 ||
								'Mật khẩu vượt quá 72 byte. Hãy dùng ít ký tự hơn.'
							)
						},
					})}
				/>
				<button
					className="icon-button"
					type="button"
					aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
					onClick={() => setVisible(!visible)}
				>
					{visible ? <EyeOff size={20} /> : <Eye size={20} />}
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
	const form = useForm<Fields>()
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
		} catch (err) {
			setError(messageFor(err))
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
				onReset()
			} else {
				await challenge.verify(otp)
			}
		} catch (err) {
			setError(messageFor(err))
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
						<input
							id="otp"
							inputMode="numeric"
							autoComplete="one-time-code"
							maxLength={6}
							required
							aria-invalid={!!errors.otp}
							aria-describedby="otp-error"
							{...register('otp', {
								required: 'Nhập mã xác thực.',
								pattern: { value: /^\d{6}$/, message: 'Mã gồm 6 chữ số.' },
							})}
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
					<button className="primary" type="submit">
						{isSubmitting
							? 'Đang xác thực…'
							: reset
								? 'Lưu mật khẩu mới'
								: 'Xác thực và đăng nhập'}
					</button>
					<div className="actions">
						<button type="button" onClick={onBack}>
							<ArrowLeft size={17} /> Đổi email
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
	const form = useForm<Fields>()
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
			} else {
				const resend = signup
					? () => auth.register({ email, password, displayName })
					: () => auth.forgot(email)
				await resend()
				setChallenge({ email, resend, verify: (otp) => auth.verify({ email, password, otp }) })
			}
		} catch (err) {
			setError(messageFor(err))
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
				<Link className="primary" to="/login">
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
					? 'Tiếp tục ôn luyện cùng Olympic Platform.'
					: signup
						? 'Dùng email của bạn để nhận mã xác thực.'
						: 'Nhập email đã đăng ký để nhận mã đặt lại mật khẩu.'}
			</p>
			<form onSubmit={submit} noValidate>
				<fieldset disabled={isSubmitting}>
					{signup && (
						<div>
							<label htmlFor="displayName">Tên hiển thị</label>
							<input
								id="displayName"
								autoComplete="name"
								required
								aria-invalid={!!errors.displayName}
								aria-describedby="name-error"
								{...register('displayName', {
									setValueAs: (value: string) => value.trim(),
									required: 'Nhập tên hiển thị.',
									validate: (value) =>
										[...value].length <= 100 ||
										'Tên hiển thị tối đa 100 ký tự.',
								})}
							/>
							<small id="name-error" className="error">
								{errors.displayName?.message}
							</small>
						</div>
					)}
					<div>
						<label htmlFor="email">Email</label>
						<input
							type="email"
							id="email"
							autoComplete={login ? 'username' : 'email'}
							autoCapitalize="none"
							spellCheck={false}
							required
							maxLength={254}
							aria-invalid={!!errors.email}
							aria-describedby="email-error"
							{...register('email', {
								setValueAs: (value: string) => value.trim(),
								required: 'Nhập email.',
								pattern: {
									value: /^(?=[!-~]+$)[^@]+@[^@]+\.[^@]+$/,
									message: 'Nhập địa chỉ email hợp lệ.',
								},
							})}
						/>
						<small id="email-error" className="error">
							{errors.email?.message}
						</small>
					</div>
					{(login || signup) && <Password creating={signup} />}
					{login && (
						<Link className="forgot" to="/forgot-password">
							Quên mật khẩu?
						</Link>
					)}
					{error && <p role="alert">{error}</p>}
					<button type="submit" className="primary">
						{isSubmitting
							? 'Đang xử lý…'
							: login
								? 'Đăng nhập'
								: 'Gửi mã xác thực'}{' '}
						<ArrowRight size={19} />
					</button>
				</fieldset>
			</form>
			<div className="switch">
				{login ? (
					<>
						Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
					</>
				) : (
					<Link to="/login">
						<ArrowLeft size={17} /> Quay lại đăng nhập
					</Link>
				)}
			</div>
		</FormProvider>
	)
}
