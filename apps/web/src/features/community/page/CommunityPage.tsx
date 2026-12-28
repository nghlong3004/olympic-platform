import { CalendarDays, Medal, PenLine } from 'lucide-react'
import { DailyChallenge } from '@/features/learning'
import type { CommunitySidebar, PublicProfile } from '@/generated/model'
import { Person, Progress, Status, Tabs } from '../component/common'
import {
	date,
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
				<div className="cm-daily">
					<DailyChallenge user={user} />
				</div>
				<div className="cm-feed stack">
					<div className="cm-between">
						<h1>Bảng tin</h1>
						{(!user || student(user)) && (
							<a
								className="primary"
								href={user ? '/posts/new' : login('/posts/new')}
							>
								<PenLine className="icon-default" />
								Chia sẻ kinh nghiệm
							</a>
						)}
					</div>
					<Tabs
						name="feed"
						active={feed}
						tabs={{ all: 'Mới nhất', honors: 'Vinh danh', saved: 'Đã lưu' }}
					/>
					{feed === 'saved' && !user ? (
						<Access user={user} />
					) : (
						<PostList user={user} feed={feed} />
					)}
				</div>
			</div>
			<div className="stack cm-side">
				<aside className="stack cm-stats">
					{user ? (
						me.data ? (
							<Progress profile={me.data} subject={subject} />
						) : (
							<Status query={me} />
						)
					) : (
						<section className="surface stack">
							<h2>Tiến độ của bạn</h2>
							<p>Đăng nhập để lưu bài và theo dõi điểm từng môn.</p>
							<a className="secondary" href={login()}>
								Đăng nhập
							</a>
						</section>
					)}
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
							<a href="/contests">Xem lịch thi →</a>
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
						<a href={`/honors/ranking?subject=${subject}`}>Bảng xếp hạng →</a>
					</aside>
				)}
			</div>
		</div>
	)
}
