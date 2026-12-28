import axios, { type AxiosRequestConfig } from 'axios'

// Credential requests never use the bearer interceptor or React Query cache.
export async function sendCredentials<T>(
	config: AxiosRequestConfig,
): Promise<T> {
	if (
		!/^\/api\/v1\/auth\/[a-z-]+$/.test(config.url ?? '') ||
		config.method?.toUpperCase() !== 'POST'
	) {
		throw new Error('Đường dẫn API không hợp lệ.')
	}
	const response = await axios.post<T>(
		config.url as string,
		config.data ?? {},
		{
			timeout: 15000,
			headers: { 'X-CSRF-Protection': '1' },
			signal: config.signal,
		},
	)
	return response.data
}
