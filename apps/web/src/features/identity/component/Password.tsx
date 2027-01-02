import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import type { defaults } from '../schema/auth'

export function Password({ creating }: { creating: boolean }) {
	const {
		register,
		formState: { errors },
	} = useFormContext<typeof defaults>()
	const [visible, setVisible] = useState(false)
	return (
		<div>
			<div className="auth-label flex flex-wrap items-baseline justify-between gap-2">
				<label htmlFor="password">
					{creating ? 'Mật khẩu mới' : 'Mật khẩu'}
				</label>
				{!creating && (
					<Link
						className="forgot m-0 min-h-(--oh-control-height) py-2 text-small"
						search={true}
						to="/forgot-password"
					>
						Quên mật khẩu?
					</Link>
				)}
			</div>
			<div className="password auth-field">
				<LockKeyhole className="icon-default" aria-hidden="true" />
				<Input
					fieldSize="lg"
					id="password"
					placeholder={creating ? 'Tạo mật khẩu' : 'Nhập mật khẩu'}
					type={visible ? 'text' : 'password'}
					autoComplete={creating ? 'new-password' : 'current-password'}
					aria-invalid={!!errors.password}
					aria-describedby="password-help"
					required
					{...register('password')}
				/>
				<Button
					variant="icon"
					size="icon"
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
				</Button>
			</div>
			<small id="password-help" className={errors.password ? 'error' : ''}>
				{errors.password?.message ??
					(creating && 'Tối thiểu 12 ký tự, tối đa 72 byte.')}
			</small>
		</div>
	)
}
