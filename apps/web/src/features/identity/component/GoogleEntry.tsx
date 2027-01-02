import { useLocation, useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { safeReturnTo } from '@/app/routes'
import { auth, googleAuthorizationMessage } from '../api/auth'
import { useProviders } from '../hook/useProviders'
import { GoogleRedirectButton } from './GoogleRedirectButton'

export function GoogleEntry({ signup }: { signup: boolean }) {
	const providers = useProviders()
	const { pathname, searchStr } = useLocation()
	const { history } = useRouter()
	const [error, setError] = useState('')
	useEffect(() => {
		const params = new URLSearchParams(searchStr)
		const result = params.get('googleResult')
		if (!result) return
		const message = googleAuthorizationMessage(result)
		if (message) {
			setError(message)
			if (result === 'google_cancelled') toast.info(message)
			else toast.error(message)
		}
		params.delete('googleResult')
		history.replace(params.size ? `${pathname}?${params}` : pathname)
	}, [history, pathname, searchStr])
	if (providers.data?.googleRedirect === false) return null
	return (
		<>
			<GoogleRedirectButton
				label={signup ? 'Đăng ký với Google' : 'Đăng nhập với Google'}
				error={error}
				start={async (signal) => {
					const config =
						providers.data ??
						(
							await providers.refetch({
								cancelRefetch: false,
								throwOnError: true,
							})
						).data
					if (!config?.googleRedirect || signal.aborted) return
					const params = new URLSearchParams(searchStr)
					const result = await auth.authorizeGoogle(
						{
							mode: signup ? 'register' : 'login',
							teach: signup && params.get('intent') === 'teach',
							returnTo: safeReturnTo(params.get('returnTo')),
						},
						signal,
					)
					return result.authorizationUrl
				}}
			/>
			<div className="auth-divider">hoặc dùng email</div>
		</>
	)
}
