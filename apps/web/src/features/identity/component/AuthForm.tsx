import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useRouter } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Password } from './Password'
import { Verify, type Challenge } from './Verify'
import { GoogleEntry } from './GoogleEntry'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { auth, messageFor } from '../api/auth'
import { authSchema, defaults, type Mode } from '../schema/auth'

type Fields = typeof defaults
const titles = {
	login: 'Đăng nhập',
	register: 'Tạo tài khoản',
	forgot: 'Quên mật khẩu?',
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
	const { history } = useRouter()
	const { searchStr } = useLocation()
	const params = new URLSearchParams(searchStr)
	const teaching = params.get('intent') === 'teach'
	function chooseRole(teacher: boolean) {
		if (teacher) params.set('intent', 'teach')
		else params.delete('intent')
		history.replace('/register' + (params.size ? '?' + params : ''))
	}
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
				<h1>Đã đổi mật khẩu</h1>
				<p role="status" className="intro">
					Đăng nhập lại bằng mật khẩu mới của bạn.
				</p>
				<Button asChild size="lg" className="shadow-action whitespace-normal">
					<Link search={true} to="/login">
						Đăng nhập
					</Link>
				</Button>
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
					? 'Vào ôn luyện hoặc quản lý kỳ thi.'
					: signup
						? teaching
							? 'Xác thực email, sau đó gửi yêu cầu để quản trị viên duyệt quyền giảng viên.'
							: 'Bắt đầu ôn luyện và đăng ký các kỳ thi.'
						: 'Nhập email đã đăng ký để nhận mã đặt lại mật khẩu.'}
			</p>
			{signup && (
				<div className="intent mb-4 grid grid-cols-2 gap-1 rounded-inset bg-background p-1">
					<Button
						variant="unstyled"
						type="button"
						className="rounded-control text-muted-foreground aria-pressed:bg-surface aria-pressed:text-brand aria-pressed:shadow-panel"
						aria-pressed={!teaching}
						onClick={() => chooseRole(false)}
					>
						Sinh viên
					</Button>
					<Button
						variant="unstyled"
						type="button"
						className="rounded-control text-muted-foreground aria-pressed:bg-surface aria-pressed:text-brand aria-pressed:shadow-panel"
						aria-pressed={teaching}
						onClick={() => chooseRole(true)}
					>
						Giảng viên
					</Button>
				</div>
			)}
			{(login || signup) && <GoogleEntry signup={signup} />}
			<form onSubmit={submit} noValidate>
				<fieldset disabled={isSubmitting}>
					{signup && (
						<div>
							<label htmlFor="displayName">Tên hiển thị</label>
							<div className="auth-field">
								<UserRound className="icon-default" aria-hidden="true" />
								<Input
									fieldSize="lg"
									id="displayName"
									placeholder="Họ và tên"
									autoComplete="name"
									required
									aria-invalid={!!errors.displayName}
									aria-describedby="name-error"
									{...register('displayName')}
								/>
							</div>
							<small id="name-error" className="error">
								{errors.displayName?.message}
							</small>
						</div>
					)}
					<div>
						<label htmlFor="email">Email</label>
						<div className="auth-field">
							<Mail className="icon-default" aria-hidden="true" />
							<Input
								fieldSize="lg"
								type="email"
								placeholder="ten@truong.edu.vn"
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
						</div>
						<small id="email-error" className="error">
							{errors.email?.message}
						</small>
					</div>
					{(login || signup) && <Password creating={signup} />}
					{error && <p role="alert">{error}</p>}
					<Button
						type="submit"
						size="lg"
						className="shadow-action whitespace-normal"
					>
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
