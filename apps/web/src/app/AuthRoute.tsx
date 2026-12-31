import { Navigate, useLocation } from '@tanstack/react-router'
import { Suspense } from 'react'
import {
	AuthForm,
	AuthScene,
	AuthSkeleton,
	useSession,
} from '@/features/identity'
import { type authRoutes, authModeFor, homeFor, safeReturnTo } from './routes'

type AuthMode = (typeof authRoutes)[number][1]

export function AuthRoute({ mode }: { mode: AuthMode }) {
	const user = useSession()
	const { pathname, searchStr } = useLocation()
	// The router can publish the destination before unmounting this screen.
	if (authModeFor(pathname) !== mode) return null
	if (user === undefined || user === 'offline') return null
	if (user) {
		const params = new URLSearchParams(searchStr)
		if (
			mode === 'register' &&
			params.get('intent') === 'teach' &&
			user.role === 'student'
		)
			return <Navigate to="/account" search={{ request: 'lecturer' }} replace />
		const next = safeReturnTo(params.get('returnTo'))
		if (next) return <Navigate from="/" href={next} replace />
		return (
			<Navigate
				to={mode === 'login' ? homeFor(user.role) : '/account'}
				replace
			/>
		)
	}
	return (
		<AuthScene>
			<Suspense fallback={<AuthSkeleton mode={mode} />}>
				<AuthForm key={mode} mode={mode} />
			</Suspense>
		</AuthScene>
	)
}
