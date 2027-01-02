import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectItem } from '@/components/ui/select'
import { OlympiadCard, Spotlight } from '@/features/university'
import { Suspense, useRef } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Plus, Search } from 'lucide-react'
import { homeFor } from '@/app/routes'
import { roleNames } from '@/features/identity'
import { DailyChallenge } from '@/features/learning'
import type { CommunitySidebar, PublicProfile } from '@/generated/model'
import { Person, Progress, Status, Subjects, Tabs } from '../component/common'
import {
	date,
	useFilters,
	login,
	student,
	subjects,
	useRead,
	type Viewer,
} from '../hook/shared'
import { Compose } from './compose'
import { Notices, Reports } from './inbox'
import { Detail, PostList } from './posts'
import { Profile } from './profile'
import { Teams } from './teams'
import '../community.css'

export function CommunityPage({ path, user }: Viewer & { path: string }) {
	if (path === '/notifications')
		return user ? <Notices /> : <Access user={user} />
	if (path === '/manage/teams')
		return user?.role === 'admin' ? (
			<Teams user={user} />
		) : (
			<Access user={user} />
		)
	if (path === '/manage/reports')
		return user?.role === 'admin' ? (
			<Reports user={user} />
		) : (
			<Access user={user} />
		)
	if (path === '/posts/new')
		return user && student(user) ? (
			<Compose user={user} />
		) : (
			<Access user={user} />
		)
	if (path.startsWith('/posts/'))
		return <Detail user={user} id={path.split('/')[2]} />
	if (path.startsWith('/users/'))
		return <Profile user={user} id={path.split('/')[2]} />
	return <Home user={user} />
}

function Access({ user }: Viewer) {
	return (
		<section className="surface stack">
			{user ? (
				<>
					<h1>Bạn không có quyền xem nội dung này</h1>
					<Link to="/home">Về trang chủ</Link>
				</>
			) : (
				<Link from="/" href={login()}>
					Đăng nhập để tiếp tục
				</Link>
			)}
		</section>
	)
}
function Home({ user }: Viewer) {
	const { param, filter } = useFilters()
	const navigate = useNavigate({ from: '/' })
	const searchForm = useRef<HTMLFormElement>(null)
	function submitSearch(form: HTMLFormElement, course?: string) {
		const fields = new FormData(form)
		void navigate({
			href: filter({
				course: course ?? String(fields.get('course') || ''),
				search: String(fields.get('search') || '').trim(),
				page: '',
			}),
			resetScroll: false,
		})
	}
	const feed = param('feed') || 'all'
	const study = feed === 'study'
	const selected = Object.hasOwn(subjects, param('course'))
		? param('course')
		: ''
	const compose = study
		? '/posts/new?kind=discussion&subject=' + selected
		: '/posts/new'
	const me = useRead<PublicProfile>(
		`/profiles/${user?.id}`,
		user,
		student(user),
	)
	const subject = Object.hasOwn(subjects, param('subject'))
		? param('subject')
		: me.data?.subject || 'ALG'
	const side = useRead<CommunitySidebar>(
		`/community-sidebar?subject=${subject}`,
		user,
	)
	const data = side.data
	return (
		<div className="cm-home">
			<div className="cm-overview">
				{user && !student(user) ? (
					<section className="surface">
						<small>{roleNames[user.role]}</small>
						<h2>{user.displayName}</h2>
						<div className="cm-between">
							<Button asChild variant="platform">
								<Link to={homeFor(user.role)} className="primary">
									Vào khu quản lý <ArrowRight className="icon-small" />
								</Link>
							</Button>
						</div>
					</section>
				) : (
					<div className="cm-daily">
						<Suspense fallback={<Skeleton />}>
							<DailyChallenge user={user} />
						</Suspense>
					</div>
				)}
				{user && student(user) && !me.data ? (
					<Status query={me} />
				) : (
					<DailyGoal user={user} profile={me.data} subject={subject} />
				)}
				<OlympiadCard />
			</div>
			<div className="cm-feed stack">
				<div className="cm-between">
					<h1>{study ? 'Học cùng' : 'Bảng tin'}</h1>
					{(!user || student(user)) && (
						<Link from="/" href={user ? compose : login(compose)}>
							<Plus className="icon-small" />
							{study ? 'Mở thảo luận' : 'Đăng bài'}
						</Link>
					)}
				</div>
				<Tabs
					name="feed"
					active={feed}
					tabs={{
						all: 'Mới nhất',
						study: 'Học cùng',
						honors: 'Vinh danh',
						saved: 'Đã lưu',
					}}
				/>
				<Collapsible
					key={String(!!param('search') || !!selected || study)}
					defaultOpen={!!param('search') || !!selected || study}
				>
					<CollapsibleTrigger className="cluster">
						<Search className="icon-small" />
						Tìm và lọc bài viết
					</CollapsibleTrigger>
					<CollapsibleContent forceMount>
						<search>
							<form
								className="stack surface"
								action="/home"
								key={filter({})}
								ref={searchForm}
								onSubmit={(event) => {
									event.preventDefault()
									submitSearch(event.currentTarget)
								}}
							>
								<input type="hidden" name="feed" value={feed} />
								<label>
									Từ khóa
									<Input
										platform
										name="search"
										type="search"
										maxLength={120}
										defaultValue={param('search')}
									/>
								</label>
								<label>
									{study ? 'Môn thảo luận' : 'Môn học'}
									<Select
										name="course"
										defaultValue={selected}
										onValueChange={(course) => {
											if (study && searchForm.current)
												submitSearch(searchForm.current, course)
										}}
									>
										<SelectItem value="">Mọi môn</SelectItem>
										<Subjects />
									</Select>
								</label>
								<div className="cluster">
									<Button variant="platform" className="primary" type="submit">
										Tìm bài viết
									</Button>
									<Link
										from="/"
										resetScroll={false}
										href={filter({ course: '', search: '', page: '' })}
									>
										Xóa bộ lọc
									</Link>
								</div>
							</form>
						</search>
					</CollapsibleContent>
				</Collapsible>
				{study && (
					<div className="cm-between cm-study">
						<p>
							Chọn một đề để cùng giải và trao đổi cách làm trong bình luận.
						</p>
					</div>
				)}
				{feed === 'honors' && !param('search') && !selected && <Spotlight />}
				{feed === 'saved' && !user ? (
					<Access user={user} />
				) : (
					<PostList
						user={user}
						feed={study ? 'all' : feed}
						study={study}
						subject={selected}
					/>
				)}
			</div>
			<div className="stack cm-side">
				{data ? (
					<>
						{data.contest.id && (
							<section className="surface stack">
								<small className="muted">
									Kỳ thi trên hệ thống · {date(data.opensAt)}
								</small>
								<h2>
									<Link from="/" href={'/contests/' + data.contest.id}>
										{data.contest.name}
										<ArrowRight className="icon-small" />
									</Link>
								</h2>
							</section>
						)}
						<aside className="cm-leaders surface stack">
							<div className="cm-between">
								<h2>Dẫn đầu môn</h2>
								<Select
									aria-label="Môn xếp hạng"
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
							</div>
							{data.leaders.map((p) => (
								<div className="cm-between" key={p.id}>
									<Person person={p} />
									<b>{p.rating}</b>
								</div>
							))}
							{!data.leaders.length && <p>Chưa có thứ hạng.</p>}
							<Link from="/" href={`/honors/ranking?subject=${subject}`}>
								Bảng xếp hạng <ArrowRight className="icon-default" />
							</Link>
						</aside>
					</>
				) : (
					<Status query={side} />
				)}
				{me.data && student(user) && (
					<Progress profile={me.data} subject={subject} personal />
				)}
			</div>
		</div>
	)
}

function DailyGoal({
	user,
	profile,
	subject,
}: Viewer & { profile?: PublicProfile; subject: string }) {
	const goal = profile?.dailyGoal
	const done = profile?.practicedToday ?? 0
	if (user && !student(user))
		return (
			<section className="surface">
				<small>Thư viện</small>
				<h2>Đề thi và tài liệu</h2>
				<div className="cm-between">
					<Link from="/" href="/practice?view=notes">
						Kho tài liệu
					</Link>
					<Link to="/documents">Đọc PDF và ảnh</Link>
				</div>
			</section>
		)
	return (
		<section className="surface">
			<small>Mục tiêu hôm nay</small>
			{profile && goal ? (
				<>
					<div className="cm-goal">
						<strong>
							{done} / {goal} câu
						</strong>{' '}
						<small>{profile.streak ?? 0} ngày liên tiếp</small>
					</div>
					<progress
						aria-label="Mục tiêu mỗi ngày"
						value={Math.min(done, goal)}
						max={goal}
					/>
				</>
			) : (
				<h2>
					{user
						? 'Đặt số câu bạn muốn luyện mỗi ngày.'
						: 'Đăng nhập để lưu bài và theo dõi tiến độ.'}
				</h2>
			)}
			<div className="cm-between">
				{user ? (
					<Link
						from="/"
						href={
							goal ? '/practice/run/quick' : '/users/' + user.id + '?edit=1'
						}
					>
						{goal
							? done >= goal
								? 'Luyện thêm'
								: 'Luyện tiếp'
							: 'Đặt mục tiêu'}{' '}
						<ArrowRight className="icon-small" />
					</Link>
				) : (
					<Link from="/" href={login()}>
						Đăng nhập <ArrowRight className="icon-small" />
					</Link>
				)}
				<Link from="/" href={'/practice?view=roadmap&subject=' + subject}>
					Lộ trình học
				</Link>
			</div>
		</section>
	)
}
