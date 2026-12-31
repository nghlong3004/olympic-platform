import {
	createMemoryHistory,
	createRootRoute,
	createRouter,
	RouterProvider,
} from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'

import { beforeEach, afterEach, vi } from 'vitest'

beforeEach(() => {
	vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => {
	vi.restoreAllMocks()
})

export function TestRoute({ children }: { children: ReactNode }) {
	const [router] = useState(() =>
		createRouter({
			history: createMemoryHistory({ initialEntries: ['/'] }),
			routeTree: createRootRoute({ component: () => children }),
		}),
	)
	return <RouterProvider router={router} />
}
