import { Button } from '@/components/ui/button'
import { SelectItem, Select } from '@/components/ui/select'
import { Link, useNavigate } from '@tanstack/react-router'
import { Skeleton } from '@/components/ui/skeleton'
import type { PostAuthor, PublicProfile } from '@/generated/model'
import { Avatar } from '@/components/ui/avatar'
import { useFilters, rank, subjects } from '../hook/shared'

export function Status({
	query,
	shape = 'panel',
}: {
	shape?: 'post' | 'panel'
	query: { error: Error | null; refetch: () => unknown }
}) {
	return query.error ? (
		<div className="surface stack">
			<p role="alert">{query.error.message}</p>
			<div className="cluster">
				<Button
					variant="platform"
					type="button"
					className="secondary"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
				<Link to="/home">Về trang chủ</Link>
			</div>
		</div>
	) : (
		<Skeleton shape={shape} />
	)
}
export function Person({ person: p }: { person: PostAuthor }) {
	const tier = rank(p.rating)
	return (
		<Link from="/" href={`/users/${p.id}`} className="cm-person">
			<span
				className="cm-avatar"
				data-scholar={p.frame === 'Học giả'}
				title={p.frame}
				aria-hidden="true"
			>
				<Avatar value={p.avatar} name={p.name} />
			</span>
			<span>
				<strong style={{ color: `var(--oh-rank-${tier.toLowerCase()})` }}>
					{p.name}
				</strong>
				<small>{[p.title, p.school, tier].filter(Boolean).join(' · ')}</small>
			</span>
		</Link>
	)
}
export function Subjects() {
	return Object.entries(subjects).map(([id, name]) => (
		<SelectItem key={id} value={id}>
			{name}
		</SelectItem>
	))
}
export function Progress({
	profile: p,
	personal = false,
	subject,
}: {
	profile: PublicProfile
	personal?: boolean
	subject: string
}) {
	const { filter } = useFilters()
	const navigate = useNavigate({ from: '/' })
	const rating = p.ratings.find((r) => r.subject === subject)?.value ?? 1200
	return (
		<section className="surface stack">
			{personal ? <Person person={p.person} /> : <h2>Năng lực</h2>}
			<Select
				aria-label="Môn đang xem"
				value={subject}
				onValueChange={(value) =>
					void navigate({
						href: filter({ subject: value }),
						resetScroll: false,
					})
				}
			>
				<Subjects />
			</Select>
			<div className="cm-between">
				<span>
					<small>Rating · {rank(rating)}</small>
					<strong className="cm-value">{rating}</strong>
				</span>
				<span>
					<small>Honor</small>
					<strong className="cm-value">{p.honor}</strong>
				</span>
			</div>
			<div>
				<div className="cm-between">
					<b>Cấp {Math.floor(p.xp / 100) + 1}</b>
					<small>{p.xp % 100}/100 XP</small>
				</div>
				<progress
					value={p.xp % 100}
					max={100}
					aria-label="XP đến cấp tiếp theo"
				/>
			</div>
		</section>
	)
}
export function Tabs({
	name,
	active,
	tabs,
}: {
	name: string
	active: string
	tabs: Record<string, string>
}) {
	const { filter } = useFilters()
	return (
		<div className="view-tabs">
			{Object.entries(tabs).map(([key, text]) => (
				<Link
					activeOptions={{ exact: true }}
					from="/"
					key={key}
					aria-current={active === key ? 'page' : undefined}
					resetScroll={false}
					href={filter({ [name]: key, page: '' })}
				>
					{text}
				</Link>
			))}
		</div>
	)
}
