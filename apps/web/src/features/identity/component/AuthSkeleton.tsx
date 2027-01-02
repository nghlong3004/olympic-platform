import { useProviders } from '../hook/useProviders'
import type { Mode } from '../schema/auth'
import './google-redirect.css'

function ProviderSlot() {
	const providers = useProviders()
	if (!providers.isPending && !providers.data?.googleRedirect) return null
	return (
		<>
			<div className="google-placeholder" />
			<div className="auth-divider" />
		</>
	)
}

export function AuthSkeleton({ mode }: { mode: Mode }) {
	const registering = mode === 'register'
	return (
		<div aria-hidden="true" className="auth-skeleton">
			<div className="auth-heading-line" />
			<div className="intro" />
			{registering && (
				<div className="intent">
					<div />
				</div>
			)}
			{mode !== 'forgot' && <ProviderSlot />}
			<fieldset disabled>
				{registering && <div className="auth-field-line" />}
				<div className="auth-field-line" />
				{mode !== 'forgot' && (
					<div
						className={
							registering
								? 'auth-field-line creating'
								: 'auth-field-line with-help'
						}
					/>
				)}
				<div className="auth-submit-line" />
			</fieldset>
			<div className="switch" />
		</div>
	)
}
