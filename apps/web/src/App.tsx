import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	createRootRoute,
	createRoute,
	createRouter,
	Link,
	Navigate,
	Outlet,
	RouterProvider,
} from '@tanstack/react-router'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Account } from './features/identity/Account'
import { auth } from './features/identity/api'
import { AuthForm } from './features/identity/AuthForm'
import './App.css'

const queries = new QueryClient({
	defaultOptions: { queries: { retry: false, gcTime: 0 } },
})

function Layout() {
	const [dark, setDark] = useState(
		() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
	)
	const user = useSyncExternalStore(auth.subscribe, auth.currentUser)
	useEffect(auth.start, [])
	useEffect(() => {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light'
	}, [dark])
	return (
		<>
			<header>
				<div className="bar">
					<Link to="/" className="brand">
						<img src="/mark.svg" width="34" height="34" alt="" />
						Olympic Platform
					</Link>
					<button
						type="button"
						className="icon-button"
						aria-label={dark ? 'Dùng giao diện sáng' : 'Dùng giao diện tối'}
						onClick={() => setDark(!dark)}
					>
						{dark ? <Sun size={21} /> : <Moon size={21} />}
					</button>
				</div>
			</header>
			<main>
				{user === undefined ? (
					<p role="status">Đang kiểm tra phiên đăng nhập…</p>
				) : user === 'offline' ? (
					<div className="panel">
						<h1>Chưa thể kết nối</h1>
						<p className="intro" role="alert">
							Không thể kiểm tra phiên đăng nhập của bạn.
						</p>
						<button
							type="button"
							className="primary"
							onClick={() => auth.refresh()}
						>
							Thử lại
						</button>
					</div>
				) : (
					<Outlet />
				)}
			</main>
		</>
	)
}

type Screen = 'login' | 'register' | 'forgot' | 'account' | 'admin'

function Page({ screen }: { screen: Screen }) {
	const user = useSyncExternalStore(auth.subscribe, auth.currentUser)
	if (user === undefined || user === 'offline') return null
	if (screen === 'account' || screen === 'admin') {
		if (!user) return <Navigate to="/login" replace />
		return (
			<div className={screen === 'admin' ? 'panel wide' : 'panel'}>
				<Account key={user.id} session={user} admin={screen === 'admin'} />
			</div>
		)
	}
	if (user) return <Navigate to="/account" replace />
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
	createRoute({
		getParentRoute: () => root,
		path: '/',
		component: () => <Navigate to="/login" replace />,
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
	return (
		<QueryClientProvider client={queries}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	)
}

export default App
