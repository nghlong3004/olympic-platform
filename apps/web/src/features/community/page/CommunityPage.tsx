import {
	ArrowRight,
	Bookmark,
	CalendarDays,
	ChartNoAxesCombined,
	Clock3,
	Trophy,
	Map as MapIcon,
	Medal,
	MessagesSquare,
	PenLine,
	Search,
} from 'lucide-react'
import { DailyChallenge } from '@/features/learning'
import type { CommunitySidebar, PublicProfile } from '@/generated/model'
import { Person, Progress, Status, Subjects, Tabs } from '../component/common'
import {
	date,
	filter,
	login,
	param,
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
		return user ? <Notices user={user} /> : <Access user={user} />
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
					<a href="/home">Về trang chủ</a>
				</>
			) : (
				<a href={login()}>Đăng nhập để tiếp tục</a>
			)}
		</section>
	)
}
function Home({ user }: Viewer) {
	const feed = param('feed') || 'all'
	const study = feed === 'study'
	const selected = Object.hasOwn(subjects, param('course'))
		? param('course')
		: ''
	const compose = study
		? '/posts/new?kind=discussion&subject=' + selected
		: '/posts/new'
	const me = useRead<PublicProfile>(`/profiles/${user?.id}`, user, !!user)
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
			<div className="stack cm-main">
				<div className="cm-daily stack">
					<DailyChallenge user={user} />
					{user && student(user) && me.data?.dailyGoal && (
						<div className="surface stack">
							<div className="cm-between">
								<strong>
									Hôm nay · {me.data.practicedToday ?? 0}/{me.data.dailyGoal}{' '}
									câu
								</strong>
								<span>{me.data.streak ?? 0} ngày liên tiếp</span>
							</div>
							<progress
								aria-label="Mục tiêu mỗi ngày"
								value={Math.min(me.data.practicedToday ?? 0, me.data.dailyGoal)}
								max={me.data.dailyGoal}
							/>
							<div className="cm-between">
								<a href="/practice/run/quick">
									Luyện nhanh <ArrowRight className="icon-small" />
								</a>
								<a href={`/users/${user.id}?edit=1`}>Đổi mục tiêu</a>
							</div>
						</div>
					)}
				</div>
				<div className="cm-feed stack">
					<div className="cm-between">
						<h1>{study ? 'Học cùng' : 'Bảng tin'}</h1>
						{(!user || student(user)) && (
							<a className="primary" href={user ? compose : login(compose)}>
								{study ? (
									<>
										<MessagesSquare className="icon-default" />
										Mở thảo luận
									</>
								) : (
									<>
										<PenLine className="icon-default" />
										Chia sẻ kinh nghiệm
									</>
								)}
							</a>
						)}
					</div>
					<Tabs
						name="feed"
						active={feed}
						tabs={{
							all: ['Mới nhất', Clock3],
							study: ['Học cùng', MessagesSquare],
							honors: ['Vinh danh', Trophy],
							saved: ['Đã lưu', Bookmark],
						}}
					/>
					<details open={!!param('search') || !!selected || study}>
						<summary className="cluster">
							<Search className="icon-small" />
							Tìm và lọc bài viết
						</summary>
						<search>
							<form className="stack surface" action="/home">
								<input type="hidden" name="feed" value={feed} />
								<label>
									Từ khóa
									<input
										name="search"
										type="search"
										maxLength={120}
										defaultValue={param('search')}
									/>
								</label>
								<label>
									{study ? 'Môn thảo luận' : 'Môn học'}
									<select
										name="course"
										defaultValue={selected}
										onChange={(e) => {
											if (study) e.currentTarget.form?.requestSubmit()
										}}
									>
										<option value="">Mọi môn</option>
										<Subjects />
									</select>
								</label>
								<div className="cluster">
									<button className="primary" type="submit">
										Tìm bài viết
									</button>
									<a href={filter({ course: '', search: '', page: '' })}>
										Xóa bộ lọc
									</a>
								</div>
							</form>
						</search>
					</details>
					{study && (
						<div className="cm-between cm-study">
							<p>
								Chọn một đề để cùng giải và trao đổi cách làm trong bình luận.
							</p>
						</div>
					)}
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
			</div>
			<div className="stack cm-side">
				<aside className="stack cm-stats">
					{user ? (
						me.data ? (
							<Progress profile={me.data} subject={subject} personal />
						) : (
							<Status query={me} />
						)
					) : (
						<section className="surface stack">
							<h2 className="cluster">
								<ChartNoAxesCombined className="icon-large" />
								Tiến độ của bạn
							</h2>
							<p>Đăng nhập để lưu bài và theo dõi điểm từng môn.</p>
							<a className="secondary" href={login()}>
								Đăng nhập
							</a>
						</section>
					)}
					<a
						className="surface cm-road"
						href={'/practice?view=roadmap&subject=' + subject}
					>
						<MapIcon className="icon-nav" /> Lộ trình học{' '}
						<ArrowRight className="icon-default" />
					</a>
				</aside>
				<div className="cm-upcoming">
					{data ? (
						<section className="surface stack">
							<h2 className="cluster">
								<CalendarDays className="icon-large" />
								Kỳ thi sắp tới
							</h2>
							{data.contest.id ? (
								<div>
									<a href={`/contests/${data.contest.id}`}>
										{data.contest.name}
									</a>
									<p>{date(data.opensAt)}</p>
								</div>
							) : (
								<p>Chưa có kỳ thi mới.</p>
							)}
							<a href="/contests">
								Xem lịch thi <ArrowRight className="icon-default" />
							</a>
						</section>
					) : (
						<Status query={side} />
					)}
				</div>
				{data && (
					<aside className="cm-leaders surface stack">
						<h2 className="cluster">
							<Medal className="icon-large" />
							Dẫn đầu môn
						</h2>
						<p>{subjects[subject]}</p>
						{data.leaders.map((p) => (
							<div className="cm-between" key={p.id}>
								<Person person={p} />
								<b>{p.rating}</b>
							</div>
						))}
						{!data.leaders.length && <p>Chưa có thứ hạng.</p>}
						<a href={`/honors/ranking?subject=${subject}`}>
							Bảng xếp hạng <ArrowRight className="icon-default" />
						</a>
					</aside>
				)}
			</div>
		</div>
	)
}
