import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import {
	ArrowLeft,
	ArrowRight,
	ChartNoAxesColumn,
	LocateFixed,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useGetIndividualStandings } from '@/generated/olympic'
import { Choice, type Props } from '../component/common'
import { useFilters } from '../hook/useFilters'
import { signed, subjects } from '../lib/format'

export function Ranking({ user }: Pick<Props, 'user'>) {
	const { value, set } = useFilters()
	const school = value('school')
	const m = value('metric')
	const metric = m === 'XP' || m === 'Honor' ? m : 'Rating'
	const s = value('subject')
	const subject = s === 'CAL' || s === 'ENG' ? s : 'ALG'
	const p = Number(value('page'))
	const page = Number.isInteger(p) && p > 0 && p <= 1000000 ? p : 1
	const params = {
		metric,
		school,
		subject: metric === 'Rating' ? subject : undefined,
		page,
	} as const
	const query = useGetIndividualStandings(params, {
		query: {
			queryKey: ['honors', 'standings', params, user?.id, user?.role],
			retry: false,
		},
	})
	const data = query.data
	const schools = data?.schools ?? []
	const pages = Math.ceil((data?.total ?? 0) / (data?.size ?? 20))
	const mine = data?.self
	function go(n: number) {
		set('page')(n === 1 ? '' : String(n))
		document.querySelector('.rank-filters')?.scrollIntoView({ block: 'start' })
	}
	return (
		<>
			<div className="surface cluster honor-filters rank-filters">
				<Choice
					label="Điểm"
					values={['Rating', 'Honor', 'XP']}
					value={metric}
					onChange={set('metric')}
				/>
				{metric === 'Rating' && (
					<Choice
						label="Môn"
						values={Object.keys(subjects)}
						value={subject}
						onChange={set('subject')}
					/>
				)}
				<Choice
					label="Trường"
					values={
						school && !schools.includes(school) ? [school, ...schools] : schools
					}
					value={school}
					onChange={set('school')}
					all
				/>
			</div>
			{query.isPending ? (
				<Skeleton shape="rows" />
			) : query.isError ? (
				<div className="surface cluster" role="alert">
					Chưa tải được bảng xếp hạng.
					<Button
						variant="platform"
						type="button"
						className="secondary"
						onClick={() => query.refetch()}
					>
						Thử lại
					</Button>
				</div>
			) : (
				data && (
					<>
						{mine && (
							<aside className="surface cluster honor-pin">
								<strong>
									#{mine.rank} · {user?.displayName} · {mine.score} {metric}
								</strong>
								<span>
									{mine.gap === 0
										? 'Bạn đang dẫn đầu'
										: `Cách người ngay trên ${mine.gap} điểm`}
								</span>
								{mine.page !== page && (
									<Button
										variant="platform"
										type="button"
										className="secondary"
										onClick={() => go(mine.page)}
									>
										<LocateFixed className="icon-small" />
										Vị trí của tôi
									</Button>
								)}
							</aside>
						)}
						{data.items.length ? (
							<div className="surface honor-table rank-table">
								<table aria-label="Bảng xếp hạng cá nhân">
									<thead>
										<tr className="honor-row muted">
											<th scope="col">Hạng</th>
											<th scope="col">Thành viên</th>
											<th scope="col">Điểm</th>
											<th scope="col" aria-label="Biến động">
												+/−
											</th>
										</tr>
									</thead>
									<tbody>
										{data.items.map((r) => (
											<tr
												key={r.id}
												className="honor-row"
												data-self={user?.id === r.id}
											>
												<td>
													<b data-rank={r.rank}>#{r.rank}</b>
												</td>
												<td>
													<div className="rank-person">
														<Avatar value={r.avatar} name={r.name} />
														<div>
															<Link from="/" href={`/users/${r.id}`}>
																{r.name}
															</Link>
															{r.title && <small>{r.title}</small>}
															{r.school && (
																<small className="muted">{r.school}</small>
															)}
														</div>
													</div>
												</td>
												<td>
													<strong>{r.score}</strong>
												</td>
												<td>
													<span className="badge">{signed(r.delta)}</span>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						) : (
							<EmptyState icon={ChartNoAxesColumn}>
								{page > 1
									? 'Trang này không còn dữ liệu.'
									: 'Chưa có dữ liệu xếp hạng.'}
							</EmptyState>
						)}
						{page > pages && page > 1 ? (
							<Button
								variant="platform"
								className="secondary"
								type="button"
								onClick={() => go(1)}
							>
								Về trang đầu
							</Button>
						) : (
							pages > 1 && (
								<nav className="cluster rank-pages" aria-label="Trang xếp hạng">
									<Button
										variant="platform"
										type="button"
										className="secondary"
										aria-label="Trang trước"
										disabled={page === 1}
										onClick={() => go(page - 1)}
									>
										<ArrowLeft className="icon-default" />
									</Button>
									<span aria-live="polite">
										Trang {page} / {pages}
									</span>
									<Button
										variant="platform"
										type="button"
										className="secondary"
										aria-label="Trang sau"
										disabled={page >= pages}
										onClick={() => go(page + 1)}
									>
										<ArrowRight className="icon-default" />
									</Button>
								</nav>
							)
						)}
					</>
				)
			)}
		</>
	)
}
