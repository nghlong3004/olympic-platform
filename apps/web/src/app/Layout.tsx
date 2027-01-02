import { Button } from '@/components/ui/button'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Outlet, useLocation } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { PageSkeleton } from '@/components/ui/skeleton'
import {
	AuthScene,
	AuthSkeleton,
	refreshSession,
	useSession,
	useSessionStartup,
} from '@/features/identity'
import { Landscape } from '@/features/landing'
import { Navigation } from './Navigation'
import { authModeFor } from './routes'

function SessionQueries({ children }: { children: ReactNode }) {
	const [client] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: { retry: false, gcTime: 0 },
					mutations: { retry: false, gcTime: 0 },
				},
			}),
	)
	return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

function ConnectionError() {
	return (
		<div className="panel">
			<h1>Chưa thể kết nối</h1>
			<p className="intro" role="alert">
				Không thể kiểm tra phiên đăng nhập của bạn.
			</p>
			<Button
				variant="platform"
				type="button"
				className="primary"
				onClick={() => refreshSession()}
			>
				Thử lại
			</Button>
		</div>
	)
}

export function Layout() {
	const session = useSession()
	useSessionStartup()
	const user = session === 'offline' ? null : (session ?? null)
	const path = useLocation({ select: (loc) => loc.pathname })
	const mode = authModeFor(path)
	const standalone = path === '/' || mode
	const className = standalone
		? mode
			? 'standalone'
			: 'welcome'
		: path.startsWith('/exam/')
			? 'workspace exam-view'
			: 'workspace'
	let content = <Outlet />
	if (path !== '/') {
		if (session === undefined)
			content = mode ? (
				<AuthSkeleton mode={mode} />
			) : (
				<PageSkeleton path={path} />
			)
		if (mode && (session === undefined || session === null))
			content = (
				<AuthScene background={<Landscape scene="summit" />}>
					{content}
				</AuthScene>
			)
		if (session === 'offline') content = <ConnectionError />
	}
	return (
		<SessionQueries key={user ? user.id + '/' + user.role : 'guest'}>
			<Navigation user={user} />
			<main className={className}>{content}</main>
		</SessionQueries>
	)
}
