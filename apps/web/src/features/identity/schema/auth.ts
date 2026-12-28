import { z } from 'zod'

export type Mode = 'login' | 'register' | 'forgot'
export const defaults = { email: '', displayName: '', password: '', otp: '' }

export function authSchema(mode: Mode, verify = false) {
	const creating =
		(mode === 'register' && !verify) || (mode === 'forgot' && verify)
	const needsPassword = creating || mode === 'login'
	return z.object({
		displayName:
			mode === 'register' && !verify
				? z
						.string()
						.trim()
						.min(1, 'Nhập tên hiển thị.')
						.refine(
							(v) => [...v].length >= 3 && [...v].length <= 30,
							'Tên hiển thị cần 3–30 ký tự.',
						)
				: z.string(),
		email: verify
			? z.string()
			: z
					.string()
					.trim()
					.min(1, 'Nhập email.')
					.max(254, 'Email quá dài.')
					.regex(
						/^(?=[!-~]+$)[^@]+@[^@]+\.[^@]+$/,
						'Nhập địa chỉ email hợp lệ.',
					),
		password: needsPassword
			? z
					.string()
					.min(1, 'Nhập mật khẩu.')
					.refine(
						(v) => !creating || [...v].length >= 12,
						'Mật khẩu cần ít nhất 12 ký tự.',
					)
					.refine(
						(v) => new TextEncoder().encode(v).length <= 72,
						'Mật khẩu vượt quá 72 byte. Hãy dùng ít ký tự hơn.',
					)
			: z.string(),
		otp: verify
			? z
					.string()
					.min(1, 'Nhập mã xác thực.')
					.regex(/^\d{6}$/, 'Mã gồm 6 chữ số.')
			: z.string(),
	})
}
