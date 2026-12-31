import { useProviders } from '../hook/useProviders'
import { GoogleButton } from './GoogleButton'

export function GoogleEntry({ signup }: { signup: boolean }) {
	const providers = useProviders()
	const id = providers.data?.googleClientId
	if (!id && !providers.isPending) return null
	return (
		<>
			{id ? (
				<GoogleButton clientId={id} signup={signup} />
			) : (
				<div aria-hidden="true" className="google-placeholder" />
			)}
			<div className="auth-divider">hoặc dùng email</div>
		</>
	)
}
