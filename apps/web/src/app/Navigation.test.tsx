// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	RouterProvider,
} from '@tanstack/react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@/features/identity'
import { Navigation } from './Navigation'

vi.mock('@/generated/olympic', () => ({
	useCommunityNotices: () => ({ data: [{ id: '1', seen: false }] }),
}))

const student: User = {
	id: 'student-1',
	displayName: 'Nguyễn Minh',
	email: 'minh@example.edu.vn',
	role: 'student',
}

function renderNav(initialPath: string, user: User | null = null) {
	const root = createRootRoute({
		component: () => <Navigation user={user} />,
	})
	const routeTree = root.addChildren([
		createRoute({ getParentRoute: () => root, path: '/' }),
		createRoute({ getParentRoute: () => root, path: '/home' }),
		createRoute({ getParentRoute: () => root, path: '/practice' }),
		createRoute({ getParentRoute: () => root, path: '/login' }),
		createRoute({ getParentRoute: () => root, path: '/exam/$id' }),
	])
	const router = createRouter({
		history: createMemoryHistory({ initialEntries: [initialPath] }),
		routeTree,
	})
	const client = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	})
	return render(
		<QueryClientProvider client={client}>
			<RouterProvider router={router} />
		</QueryClientProvider>,
	)
}

function mockCompactViewport(matches: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn().mockReturnValue({
			matches,
			media: '(width < 48rem)',
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
		}),
	)
}

function setScrollY(value: number) {
	Object.defineProperty(window, 'scrollY', {
		configurable: true,
		writable: true,
		value,
	})
	fireEvent.scroll(window)
}

beforeEach(() => {
	vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
	Object.defineProperty(window, 'scrollY', {
		configurable: true,
		writable: true,
		value: 0,
	})
	mockCompactViewport(false)
})

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('Navigation', () => {
	it('tracks scroll and mobile retreat on internal routes like landing', async () => {
		mockCompactViewport(true)
		const { container } = renderNav('/home', null)
		const header = (await screen.findByRole('banner')) as HTMLElement
		Object.defineProperty(header, 'offsetHeight', {
			configurable: true,
			value: 56,
		})
		expect(header.className).toBe('site-header')
		expect(header.hasAttribute('data-scrolled')).toBe(false)
		expect(header.hasAttribute('data-retreat')).toBe(false)

		setScrollY(120)
		expect(header.hasAttribute('data-scrolled')).toBe(true)
		expect(header.hasAttribute('data-retreat')).toBe(true)

		setScrollY(40)
		expect(header.hasAttribute('data-scrolled')).toBe(true)
		expect(header.hasAttribute('data-retreat')).toBe(false)

		setScrollY(0)
		expect(header.hasAttribute('data-scrolled')).toBe(false)
		expect(container.querySelector('.brand-mark')).not.toBeNull()
	})

	it('renders signed-in controls and active tab on internal workspace routes', async () => {
		renderNav('/practice', student)
		const nav = await screen.findByRole('navigation', {
			name: 'Điều hướng chính',
		})
		expect(
			nav.querySelector('a[href="/practice"]')?.getAttribute('aria-current'),
		).toBe('page')
		expect(
			screen
				.getByRole('link', { name: 'HUMG Olympic · Trang chủ' })
				.getAttribute('href'),
		).toBe('/home')
		expect(
			screen.getByRole('button', { name: 'Mở menu tài khoản' }),
		).toBeTruthy()
		expect(
			screen.getByRole('link', { name: 'Thông báo, 1 chưa đọc' }),
		).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Thao tác nhanh' })).toBeTruthy()
		expect(screen.queryByRole('link', { name: 'Đăng nhập' })).toBeNull()
	})

	it('preserves special-purpose auth and exam header layouts', async () => {
		const { unmount } = renderNav('/login', null)
		await screen.findByRole('navigation', { name: 'Điều hướng chính' })
		expect(screen.queryByRole('link', { name: 'Đăng nhập' })).toBeNull()
		expect(screen.queryByRole('button', { name: 'Thao tác nhanh' })).toBeNull()
		unmount()

		mockCompactViewport(true)
		renderNav('/exam/42', student)
		const header = await screen.findByRole('banner')
		expect(
			screen.queryByRole('navigation', { name: 'Điều hướng chính' }),
		).toBeNull()
		expect(screen.queryByRole('link', { name: /Thông báo/ })).toBeNull()
		expect(
			screen.getByRole('button', { name: 'Mở menu tài khoản' }),
		).toBeTruthy()
		setScrollY(120)
		expect(header.hasAttribute('data-scrolled')).toBe(false)
		expect(header.hasAttribute('data-retreat')).toBe(false)
	})
})
