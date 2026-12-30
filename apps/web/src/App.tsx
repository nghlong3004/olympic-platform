import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	createRootRoute,
	createRoute,
	createRouter,
	Link,
	Navigate,
	Outlet,
	RouterProvider,
	useLocation,
} from '@tanstack/react-router'
import { useState } from 'react'
import { Toaster } from 'sonner'
import { PageSkeleton } from '@/components/ui/skeleton'
import { Navigation } from './app/Navigation'
import { routes } from './app/routes'
import { Workspace } from './app/Workspace'
import {
	Account,
	AuthForm,
	refreshSession,
	useSession,
	useSessionStartup,
} from './features/identity'
import { LandingPage } from './features/landing'
import './App.css'

function Layout() {
	const user = useSession()
	useSessionStartup()
	const { pathname } = useLocation()
	const standalone = [
		'/login',
		'/register',
		'/forgot-password',
		'/account',
		'/admin/users',
	].includes(pathname)
	return (
		<SessionQueries key={user && user !== 'offline' ? user.id : 'guest'}>
			<Navigation user={user === 'offline' ? null : (user ?? null)} />
			<Toaster
				containerAriaLabel="Thông báo hệ thống"
				position="top-center"
				richColors
				closeButton
				duration={3200}
				toastOptions={{ className: 'app-toast' }}
			/>
			<main
				className={
					pathname === '/'
						? 'welcome'
						: standalone
							? 'standalone'
							: pathname.startsWith('/exam/')
								? 'workspace exam-view'
								: 'workspace'
				}
			>
				{user === undefined && pathname !== '/' ? (
					<PageSkeleton path={pathname} />
				) : user === 'offline' && pathname !== '/' ? (
					<div className="panel">
						<h1>Chưa thể kết nối</h1>
						<p className="intro" role="alert">
							Không thể kiểm tra phiên đăng nhập của bạn.
						</p>
						<button
							type="button"
							className="primary"
							onClick={() => refreshSession()}
						>
							Thử lại
						</button>
					</div>
				) : (
					<Outlet />
				)}
			</main>
		</SessionQueries>
	)
}

function SessionQueries({ children }: { children: React.ReactNode }) {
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

function StartPage() {
	const user = useSession()
	if (user && user !== 'offline') return <Navigate to="/home" replace />
	return <LandingPage />
}

function Product() {
	const user = useSession()
	return user === undefined || user === 'offline' ? null : (
		<Workspace user={user} />
	)
}

type Screen = 'login' | 'register' | 'forgot' | 'account' | 'admin'

function Page({ screen }: { screen: Screen }) {
	const user = useSession()
	if (user === undefined || user === 'offline') return null
	if (screen === 'account' || screen === 'admin') {
		if (!user) return <Navigate to="/login" replace />
		return (
			<div className={screen === 'admin' ? 'panel wide' : 'panel'}>
				<Account key={user.id} session={user} admin={screen === 'admin'} />
			</div>
		)
	}
	if (user) {
		const next = new URLSearchParams(window.location.search).get('returnTo')
		if (
			next &&
			/^\/(?:home|posts|practice|sets|contests|exam|results|users|honors|teams|claims|notifications|collection|points|manage)(?:\/[a-zA-Z0-9_-]+)*(?:\?[a-zA-Z0-9_&=%+.-]+)?$/.test(
				next,
			)
		) {
			const url = new URL(next, window.location.origin)
			return (
				<Navigate
					to={url.pathname}
					search={Object.fromEntries(url.searchParams)}
					replace
				/>
			)
		}
		if (
			screen === 'login' &&
			(user.role === 'student' || user.role === 'team_leader')
		)
			return <Navigate to="/home" replace />
		return <Navigate to="/account" replace />
	}
	return (
		<div className="panel">
			<AuthForm key={screen} mode={screen} />
		</div>
	)
}

const root = createRootRoute({
	component: Layout,
	notFoundComponent: () => (
		<div className="panel">
			<h1>Không tìm thấy trang</h1>
			<Link to="/">Về trang chủ</Link>
		</div>
	),
})
const routeTree = root.addChildren([
	...routes.map((path) =>
		createRoute({ getParentRoute: () => root, path, component: Product }),
	),
	createRoute({
		getParentRoute: () => root,
		path: '/',
		component: StartPage,
	}),
	createRoute({
		getParentRoute: () => root,
		path: '/login',
		component: () => <Page screen="login" />,
	}),
	createRoute({
		getParentRoute: () => root,
		path: '/register',
		component: () => <Page screen="register" />,
	}),
	createRoute({
		getParentRoute: () => root,
		path: '/forgot-password',
		component: () => <Page screen="forgot" />,
	}),
	createRoute({
		getParentRoute: () => root,
		path: '/account',
		component: () => <Page screen="account" />,
	}),
	createRoute({
		getParentRoute: () => root,
		path: '/admin/users',
		component: () => <Page screen="admin" />,
	}),
])
const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
}

function App() {
	return <RouterProvider router={router} />
}

export default App
