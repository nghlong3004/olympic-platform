import { HttpResponse, http } from 'msw'
import {
	getGetHonorMockHandler,
	getGetIndividualStandingsMockHandler,
	getListHonorTeamsMockHandler,
	getListHonorsMockHandler,
	getListPostsMockHandler,
} from '@/generated/olympic.msw'
import {
	mockHonors,
	mockPosts,
	mockStandingsBySubject,
	mockTeams,
} from './fixtures'

export const handlers = [
	http.post('*/api/v1/auth/refresh', () =>
		HttpResponse.json(
			{
				code: 'unauthenticated',
				message: 'Guest session in opt-in MSW mode',
				status: 401,
			},
			{ status: 401 },
		),
	),
	getListPostsMockHandler(() => mockPosts),
	getGetIndividualStandingsMockHandler(({ request }) => {
		const url = new URL(request.url)
		const subject = url.searchParams.get('subject') ?? 'ALG'
		const size = Number(url.searchParams.get('size') ?? '20')
		const page = mockStandingsBySubject[subject] ?? {
			items: [],
			schools: [],
			total: 0,
			page: 1,
			size,
		}
		return {
			...page,
			size,
			items: page.items.slice(0, size),
		}
	}),
	getListHonorsMockHandler(() => mockHonors),
	getGetHonorMockHandler(({ params }) => {
		return mockHonors.find((award) => award.id === params.id) ?? mockHonors[0]
	}),
	getListHonorTeamsMockHandler(() => mockTeams),
]
