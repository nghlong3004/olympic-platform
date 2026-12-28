// @vitest-environment jsdom

import { HttpResponse, http } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { auth } from '@/features/identity'
import { listSets } from '@/generated/olympic'
import { getListSetsMockHandler } from '@/generated/olympic.msw'
import { api } from './api'

const sets = { sets: [], mistakes: [], completed: false }
const server = setupServer(
	http.post(
		'*/api/v1/auth/refresh',
		() => new HttpResponse(null, { status: 401 }),
	),
	getListSetsMockHandler(sets),
)
beforeAll(() => server.listen())
afterAll(() => server.close())

it('uses the generated MSW contract for anonymous reads and blocks guest writes', async () => {
	await auth.refresh()
	expect(auth.currentUser()).toBeNull()
	expect(await listSets()).toEqual(sets)
	await expect(api.post('/posts', {})).rejects.toThrow('Phiên đăng nhập')
})

it('rejects cross-origin URLs before sending credentials', async () => {
	const transport = vi.spyOn(XMLHttpRequest.prototype, 'open')
	try {
		for (const url of [
			'//attacker.test',
			'https://attacker.test',
			'/\\attacker.test',
			'/../admin',
			'/auth/refresh',
		]) {
			await expect(api.get(url)).rejects.toThrow('Đường dẫn')
		}
		expect(transport).not.toHaveBeenCalled()
	} finally {
		transport.mockRestore()
	}
})
