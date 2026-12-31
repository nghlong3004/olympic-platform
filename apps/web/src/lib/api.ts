import type { AxiosRequestConfig } from 'axios'
import { toast } from 'sonner'
import { auth } from '@/features/identity'

const labels: Record<string, string> = {
	'/lecturer-requests': 'Đã gửi yêu cầu xét duyệt.',
	'/posts': 'Đã đăng bài.',
	'/claims': 'Đã gửi hồ sơ thành tích.',
	'/profile': 'Đã cập nhật hồ sơ.',
	'/collection': 'Đã lưu bộ sưu tập.',
	'/manage/contests': 'Đã tạo kỳ thi.',
}

// Both generated clients and feature-specific commands share the same retry boundary.
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
	const path = config.url?.replace(/^\/api\/v1(?=\/)/, '') ?? ''
	const method = config.method?.toUpperCase() ?? 'GET'
	const notify = method !== 'GET' && method !== 'PUT'
	try {
		const result = await auth.authorized<T>(path, config)
		// Reactions, grading and autosaves already show their result in place.
		if (
			notify &&
			!/^(?:\/posts\/[^/]+\/reactions|\/practice\/[^/]+\/check|\/exams\/[^/]+\/(?:start|submit))$/.test(
				path,
			)
		)
			toast.success(
				labels[path] ?? (method === 'DELETE' ? 'Đã xóa.' : 'Đã lưu thay đổi.'),
			)
		return result
	} catch (err) {
		if (notify)
			toast.error(
				err instanceof Error ? err.message : 'Không thể lưu thay đổi.',
			)
		throw err
	}
}

function write(method: string) {
	return <T = void>(url: string, data: unknown = {}, key?: string) =>
		request<T>({
			url,
			method,
			data,
			headers: key ? { 'Idempotency-Key': key } : undefined,
		})
}
export const api = {
	get: <T>(url: string) => request<T>({ url }),
	post: write('POST'),
	put: write('PUT'),
	patch: write('PATCH'),
	delete: write('DELETE'),
}
