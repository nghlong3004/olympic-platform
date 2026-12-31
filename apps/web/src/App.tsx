import {
	createRootRoute,
	createRoute,
	createRouter,
	Link,
	Navigate,
	RouterProvider,
} from '@tanstack/react-router'
import { Toaster } from '@/components/ui/sonner'
import { useSession } from '@/features/identity'
import { LandingPage } from '@/features/landing'
import { AuthRoute } from './app/AuthRoute'
import { Layout } from './app/Layout'
import { authRoutes, homeFor, routes } from './app/routes'
import { Workspace } from './app/Workspace'
import './App.css'

function StartPage() {
	const user = useSession()
	return user && user !== 'offline' ? (
		<Navigate to={homeFor(user.role)} replace />
	) : (
		<LandingPage />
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
	createRoute({ getParentRoute: () => root, path: '/', component: StartPage }),
	...authRoutes.map(([path, mode]) =>
		createRoute({
			getParentRoute: () => root,
			path,
			component: () => <AuthRoute mode={mode} />,
		}),
	),
	...routes.map((route) =>
		createRoute({
			getParentRoute: () => root,
			path: route[0],
			component: () => <Workspace route={route} />,
		}),
	),
])
const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
}

function App() {
	return (
		<>
			<RouterProvider router={router} />
			<Toaster
				containerAriaLabel="Thông báo hệ thống"
				position="bottom-right"
				mobileOffset={{
					bottom:
						'calc(var(--oh-bottom-clearance) + env(safe-area-inset-bottom))',
					left: 16,
					right: 16,
				}}
				visibleToasts={3}
				closeButton
				duration={4000}
				toastOptions={{ closeButtonAriaLabel: 'Đóng thông báo' }}
			/>
		</>
	)
}

export default App
