export const subjects: Record<string, string> = {
	ALG: 'Đại số',
	CAL: 'Giải tích',
	ENG: 'Tiếng Anh',
}
export const date = (s: string) =>
	new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
export const signed = (n: number) => (n > 0 ? '+' + n : String(n))
