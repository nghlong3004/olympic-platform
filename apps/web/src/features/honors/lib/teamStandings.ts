import type { HonorAward } from '@/generated/model'

export function teamStandings(
	awards: Pick<HonorAward, 'teamId' | 'ownerName' | 'school'>[],
) {
	const teams = new Map<
		string,
		{ id: string; name: string; school: string; count: number }
	>()
	for (const a of awards) {
		if (!a.teamId) continue
		const team = teams.get(a.teamId) ?? {
			id: a.teamId,
			name: a.ownerName,
			school: a.school,
			count: 0,
		}
		team.count++
		teams.set(a.teamId, team)
	}
	const rows = [...teams.values()].sort(
		(a, b) => b.count - a.count || a.name.localeCompare(b.name, 'vi'),
	)
	let rank = 0
	return rows.map((team, i) => {
		if (i === 0 || rows[i - 1].count !== team.count) rank = i + 1
		return { ...team, rank }
	})
}
