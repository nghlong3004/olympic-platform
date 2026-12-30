import { expect, it } from 'vitest'
import { teamStandings } from './teamStandings'

it('excludes individual awards and assigns equal ranks by public team award count', () => {
	const items = ['A', 'C', 'B', '', 'A', 'B'].map((teamId) => ({
		teamId,
		ownerName: teamId,
		school: 'PTIT',
	}))
	expect(teamStandings(items).map((t) => [t.id, t.count, t.rank])).toEqual([
		['A', 2, 1],
		['B', 2, 1],
		['C', 1, 3],
	])
	expect(teamStandings([])).toEqual([])
})
