import { Spotlight } from '@/features/university'
import { Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
	ChartNoAxesColumn,
	FileCheck,
	ListRestart,
	Plus,
	Trophy,
	UserRound,
	Users,
} from 'lucide-react'
import { Laurel } from '@/components/ui/marks'
import { Avatar } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import type {
	HonorAward,
	HonorCollection,
	HonorPerson,
	HonorRanking,
	HonorTeam,
	HonorTransaction,
	SetList,
} from '@/generated/model'
import { api } from '@/lib/api'
import { Choice, type Props, Resource } from '../component/common'
import { useFilters } from '../hook/useFilters'
import { date, signed, subjects } from '../lib/format'
import { teamStandings } from '../lib/teamStandings'
import { Claims } from './Claims'
import { Collection } from './Collection'
import '../honors.css'

function Members({ people }: { people: HonorPerson[] }) {
	return (
		<div className="cluster honor-members">
			{people.map((m) => (
				<Link from="/" key={m.id} href={'/users/' + m.id}>
					<Avatar value={m.avatar} name={m.name} />
					{m.name}
				</Link>
			))}
		</div>
	)
}
function Awards({ items }: { items: HonorAward[] }) {
	if (!items.length)
		return <EmptyState icon={Laurel}>Chưa có thành tích phù hợp.</EmptyState>
	return (
		<div className="grid-list honor-list">
			{items.map((a) => (
				<Link
					from="/"
					key={a.id}
					className="surface stack honor-card"
					href={'/honors/' + a.id}
				>
					<span className="cluster">
						<Laurel aria-hidden="true" />
						Giải {a.prize} · {a.level}
					</span>
					<h3>{a.ownerName}</h3>
					<div>
						{a.event} {a.year}
					</div>
					<small className="muted">
						{a.school} · {subjects[a.subject]}
					</small>
				</Link>
			))}
		</div>
	)
}
function Gallery({
	items,
	user,
}: {
	items: HonorAward[]
	user: Props['user']
}) {
	const { value, set, reset } = useFilters()
	const school = value('school'),
		subject = value('subject'),
		year = value('year'),
		type = value('type')
	const filtered = items.filter(
		(a) =>
			(!school || a.school === school) &&
			(!year || String(a.year) === year) &&
			(!subject || subject === a.subject) &&
			(!type || (a.teamId ? 'Tập thể' : 'Cá nhân') === type),
	)
	return (
		<>
			<Spotlight />
			<div className="page-heading">
				<h2>Thành tích đã xác thực</h2>
				{(!user || user.role === 'student' || user.role === 'team_leader') && (
					<div className="cluster">
						<Link
							className="primary"
							from="/"
							href={user ? '/claims' : '/login?returnTo=/claims'}
						>
							<Plus className="icon-default" /> Khai báo thành tích
						</Link>
						{user && (
							<Link from="/" href="/claims?sent=all">
								<FileCheck className="icon-default" /> Hồ sơ đã gửi
							</Link>
						)}
					</div>
				)}
			</div>
			{items.length > 0 && (
				<div className="surface cluster honor-filters">
					<Choice
						label="Trường"
						all
						values={[...new Set(items.map((a) => a.school).filter(Boolean))]}
						value={school}
						onChange={set('school')}
					/>
					<Choice
						label="Môn"
						all
						values={Object.keys(subjects)}
						value={subject}
						onChange={set('subject')}
					/>
					<Choice
						label="Năm"
						all
						values={[...new Set(items.map((a) => String(a.year)))]
							.sort()
							.reverse()}
						value={year}
						onChange={set('year')}
					/>
					<Choice
						label="Loại giải"
						all
						values={['Cá nhân', 'Tập thể']}
						value={type}
						onChange={set('type')}
					/>
					<button type="button" className="secondary" onClick={reset}>
						<ListRestart className="icon-default" /> Xóa lọc
					</button>
				</div>
			)}
			<Awards items={filtered} />
		</>
	)
}
function Share({
	award: a,
	user,
}: Pick<Props, 'user'> & { award: HonorAward }) {
	if (a.postId)
		return (
			<Link from="/" href={'/posts/' + a.postId}>
				Xem bài viết · {a.event}
			</Link>
		)
	return (
		user?.id === a.ownerId && (
			<Link from="/" className="primary" href={'/posts/new?award=' + a.id}>
				{a.teamId ? 'Tạo bài chung' : 'Chia sẻ thành tích'}
			</Link>
		)
	)
}
function Detail({
	award: a,
	user,
}: Pick<Props, 'user'> & { award: HonorAward }) {
	const cache = useQueryClient()
	const tag = useMutation({
		mutationFn: (accept: boolean) =>
			api.post('/honors/' + a.id + '/tag', { accept }),
		onSuccess: () => cache.invalidateQueries(),
	})
	return (
		<article className="surface stack">
			<div className="cluster">
				<Trophy aria-hidden="true" />
				Giải {a.prize} · {a.level} · {a.year}
			</div>
			<h2>{a.event}</h2>
			<Link
				from="/"
				href={a.teamId ? '/teams/' + a.teamId : '/users/' + a.ownerId}
			>
				{a.ownerName} · {a.school}
			</Link>
			<p>
				{subjects[a.subject]} · {a.category} · Đơn vị tổ chức {a.organizer}
			</p>
			{a.teamId && a.members.length > 0 && (
				<>
					<h3>Thành viên công khai</h3>
					<Members people={a.members} />
				</>
			)}
			{user && a.consent === 'pending' && (
				<>
					<p>Bạn đã nhận Honor. Bạn có muốn công khai thành tích trên hồ sơ?</p>
					<div className="cluster">
						<button
							type="button"
							disabled={tag.isPending}
							onClick={() => tag.mutate(true)}
						>
							Hiện trên hồ sơ
						</button>
						<button
							type="button"
							disabled={tag.isPending}
							className="secondary"
							onClick={() => tag.mutate(false)}
						>
							Từ chối gắn thẻ
						</button>
					</div>
				</>
			)}
			<div className="cluster">
				<Share award={a} user={user} />
			</div>
		</article>
	)
}
function Teams({ path, user, items }: Props & { items: HonorTeam[] }) {
	if (path === '/teams')
		return items.length ? (
			<div className="grid-list honor-list">
				{items.map((t) => (
					<Link
						from="/"
						className="surface stack honor-team"
						key={t.id}
						href={'/teams/' + t.id}
					>
						<Users aria-hidden="true" />
						<h2>{t.name}</h2>
						{t.school} · {subjects[t.subject]}
					</Link>
				))}
			</div>
		) : (
			<EmptyState icon={Users}>Chưa có đội tuyển.</EmptyState>
		)
	const t = items.find((t) => '/teams/' + t.id === path)
	if (!t) return <p>Nội dung không còn tồn tại.</p>
	return (
		<>
			<section className="surface stack honor-team">
				<h2 className="cluster">
					<Users className="icon-nav" />
					{t.name}
				</h2>
				<p>
					{t.school} · {subjects[t.subject]}
				</p>
				<p>
					Đội trưởng{' '}
					<Link from="/" href={'/users/' + t.captain.id}>
						<Avatar value={t.captain.avatar} name={t.captain.name} />
						{t.captain.name}
					</Link>
				</p>
				<h3>Thành viên công khai</h3>
				<Members people={t.members} />
				{user?.id === t.captain.id && (
					<Link from="/" href={'/claims?team=' + t.id}>
						Khai báo giải tập thể
					</Link>
				)}
				{t.setIds.length > 0 && (
					<Resource<SetList> user={user} url="/sets">
						{({ sets }) => (
							<div className="cluster">
								{sets
									.filter((s) => t.setIds.includes(s.id))
									.map((s) => (
										<Link
											from="/"
											className="secondary"
											key={s.id}
											href={'/sets/' + s.id}
										>
											{s.name}
										</Link>
									))}
							</div>
						)}
					</Resource>
				)}
			</section>
			<Resource<HonorAward[]> user={user} url="/honors">
				{(awards) => {
					const list = awards.filter((a) => a.teamId === t.id)
					return (
						<>
							<Awards items={list} />
							{list.map((a) => (
								<Share key={a.id} award={a} user={user} />
							))}
						</>
					)
				}}
			</Resource>
		</>
	)
}
function TeamRanking({ items }: { items: HonorAward[] }) {
	const { value, set } = useFilters()
	const school = value('school')
	const subject = value('subject')
	const awards = items.filter((a) => a.teamId)
	const rows = teamStandings(
		awards.filter(
			(a) =>
				(!school || school === a.school) && (!subject || subject === a.subject),
		),
	)
	return (
		<>
			<div className="surface cluster honor-filters">
				<Choice
					label="Môn"
					all
					values={Object.keys(subjects)}
					value={subject}
					onChange={set('subject')}
				/>
				<Choice
					label="Trường"
					all
					values={[...new Set(awards.map((a) => a.school).filter(Boolean))]}
					value={school}
					onChange={set('school')}
				/>
			</div>
			<p>
				Xếp theo số giải tập thể công khai đã xác thực. Các đội có cùng số giải
				đứng cùng hạng.
			</p>
			{rows.length ? (
				<div className="surface honor-table">
					<div className="honor-row honor-squads muted">
						<small>Hạng</small>
						<small>Đội tuyển · Trường</small>
						<small>Số giải</small>
					</div>
					{rows.map((r) => (
						<div key={r.id} className="honor-row honor-squads">
							<b data-rank={r.rank}>#{r.rank}</b>
							<div>
								<Link from="/" href={'/teams/' + r.id}>
									{r.name}
								</Link>
								<p>{r.school}</p>
							</div>
							<strong>{r.count}</strong>
						</div>
					))}
				</div>
			) : (
				<EmptyState icon={Trophy}>Chưa có giải tập thể phù hợp.</EmptyState>
			)}
		</>
	)
}
function Standings({ user }: Pick<Props, 'user'>) {
	const { value } = useFilters()
	const teams = value('group') === 'teams'
	return (
		<>
			<div className="cluster honor-switch">
				<Link
					activeOptions={{ exact: true }}
					className="secondary"
					aria-current={!teams ? 'page' : undefined}
					to="/honors/ranking"
				>
					<UserRound className="icon-small" />
					Cá nhân
				</Link>
				<Link
					activeOptions={{ exact: true }}
					from="/"
					className="secondary"
					aria-current={teams ? 'page' : undefined}
					href="/honors/ranking?group=teams"
				>
					<Users className="icon-small" />
					Đội tuyển
				</Link>
			</div>
			{teams ? (
				<Resource<HonorAward[]> url="/honors" user={user}>
					{(items) => <TeamRanking items={items} />}
				</Resource>
			) : (
				<Resource<HonorRanking[]> url="/rankings" user={user}>
					{(items) => <Ranking items={items} user={user} />}
				</Resource>
			)}
		</>
	)
}
function Ranking({
	items,
	user,
}: {
	items: HonorRanking[]
	user: Props['user']
}) {
	const { value, set } = useFilters()
	const school = value('school'),
		subject = value('subject', 'ALG'),
		metric = value('metric', 'Rating')
	const rows = items.filter(
		(r) =>
			r.metric === metric &&
			(!school || r.school === school) &&
			(metric !== 'Rating' || r.subject === subject),
	)
	const mine = rows.findIndex((r) => r.id === user?.id)
	const above =
		mine < 0 ? -1 : rows.findIndex((r) => r.score === rows[mine].score) - 1
	let rank = 0
	return (
		<>
			<div className="surface cluster honor-filters">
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
					values={[...new Set(items.map((i) => i.school).filter(Boolean))]}
					value={school}
					onChange={set('school')}
					all
				/>
			</div>
			{mine >= 0 && (
				<div className="surface cluster honor-pin">
					<strong>
						#{above + 2} · {rows[mine].name} · {rows[mine].score} {metric}
					</strong>
					{rows[mine].score === rows[0].score
						? 'Bạn đang dẫn đầu'
						: 'Cách người ngay trên ' +
							(rows[above].score - rows[mine].score) +
							' điểm'}
				</div>
			)}
			{!rows.length && <p>Chưa có dữ liệu xếp hạng.</p>}
			<div className="surface honor-table">
				<div className="honor-row muted">
					<small>Hạng</small>
					<small>Thành viên · Trường</small>
					<small>Điểm</small>
					<small>+/−</small>
				</div>
				{rows.map((r, i) => {
					if (i === 0 || rows[i - 1].score !== r.score) rank = i + 1
					return (
						<div className="honor-row" data-self={user?.id === r.id} key={r.id}>
							<b data-rank={rank}>#{rank}</b>
							<div>
								<Link from="/" href={'/users/' + r.id}>
									<Avatar value={r.avatar} name={r.name} />
									{r.name}
								</Link>{' '}
								{r.title}
								<div className="muted">{r.school}</div>
							</div>
							<strong>{r.score}</strong>
							<span className="badge">{signed(r.delta)}</span>
						</div>
					)
				})}
			</div>
		</>
	)
}
function Points({ items }: { items: HonorTransaction[] }) {
	const { value, set } = useFilters()
	const metric = value('metric')
	const rows = items.filter((r) => !metric || r.metric === metric)
	return (
		<>
			<h1>Lịch sử điểm</h1>
			<Choice
				label="Loại điểm"
				all
				value={metric}
				values={['Rating', 'Honor', 'XP']}
				onChange={set('metric')}
			/>
			{!rows.length && <p>Hoạt động đầu tiên của bạn sẽ xuất hiện ở đây</p>}
			{rows.map((r) => (
				<section key={r.date + r.source + r.after} className="surface stack">
					<strong>
						{r.source} {subjects[r.subject]}
					</strong>
					<small>{date(r.date)}</small>
					<div className="cluster">
						{r.before}
						<span className="badge">{signed(r.delta)}</span>→ {r.after}{' '}
						{r.metric}
					</div>
				</section>
			))}
		</>
	)
}
export function HonorsPage({ path, user }: Props) {
	if (
		!user &&
		['/points', '/collection', '/claims', '/manage/claims'].includes(path)
	)
		return (
			<Link
				from="/"
				href={'/login?returnTo=' + encodeURIComponent(path + location.search)}
			>
				Đăng nhập để tiếp tục
			</Link>
		)
	if (path === '/points')
		return (
			<Resource<HonorTransaction[]> url="/points" user={user}>
				{(items) => <Points items={items} />}
			</Resource>
		)
	if (path === '/collection' && user)
		return (
			<Resource<HonorCollection> user={user} url="/collection">
				{(data) => <Collection data={data} user={user} />}
			</Resource>
		)
	if (path.endsWith('/claims') && user)
		return <Claims user={user} manage={path === '/manage/claims'} />
	const teams = path.startsWith('/teams'),
		ranking = path === '/honors/ranking'
	return (
		<div className="stack">
			<h1>Vinh danh</h1>
			<nav aria-label="Vinh danh" className="view-tabs">
				{[
					['/honors', 'Thành tích'],
					['/teams', 'Đội tuyển'],
					['/honors/ranking', 'Bảng xếp hạng'],
				].map(([url, name]) => (
					<Link
						activeOptions={{ exact: true }}
						from="/"
						href={url}
						key={url}
						aria-current={
							(teams ? '/teams' : ranking ? path : '/honors') === url
								? 'page'
								: undefined
						}
					>
						{url === '/teams' ? (
							<Users className="icon-default" />
						) : url === '/honors' ? (
							<Laurel className="icon-default" />
						) : (
							<ChartNoAxesColumn className="icon-default" />
						)}
						{name}
					</Link>
				))}
			</nav>
			{teams ? (
				<Resource<HonorTeam[]> url="/teams" user={user}>
					{(items) => <Teams items={items} path={path} user={user} />}
				</Resource>
			) : ranking ? (
				<Standings user={user} />
			) : path === '/honors' ? (
				<Resource<HonorAward[]> url={path} user={user}>
					{(items) => <Gallery items={items} user={user} />}
				</Resource>
			) : (
				<Resource<HonorAward> url={path} user={user}>
					{(award) => <Detail user={user} award={award} />}
				</Resource>
			)}
		</div>
	)
}
