import { Link } from '@tanstack/react-router'
import { ArrowRight, Zap } from 'lucide-react'
import type { SetList } from '@/generated/model'
import { Load } from './controls'
import { login, student, subjects, useLoad, type Viewer } from '../lib/shared'
import '../learning.css'

export function DailyChallenge({ user }: { user: Viewer }) {
	if (user && !student(user)) return null
	return <Challenge user={user} />
}
function Challenge({ user }: { user: Viewer }) {
	const query = useLoad<SetList>('/sets', user)
	return (
		<Load query={query} shape="panel">
			{({ daily: q, completed, sets }) => {
				const partial =
					user &&
					sets.find(
						(s) =>
							s.questions.some(
								(q) => q.state === 'correct' || q.state === 'wrong',
							) &&
							s.questions.some(
								(q) => q.kind !== 'essay' && q.state !== 'correct',
							),
					)
				return (
					<>
						<section className="study-hero landscape stack">
							<strong className="cluster">
								<Zap className="icon-default" fill="currentColor" />
								{q ? 'Thử thách hôm nay' : 'Ôn luyện'}
							</strong>
							{q ? (
								<>
									<div>
										<small>
											{subjects[q.subject]} · {q.topic}
										</small>
										<h2>{q.text}</h2>
									</div>
									<div className="cluster">
										<Link
											from="/"
											className="primary cluster"
											href={
												user
													? '/practice/run/daily'
													: login('/practice/run/daily')
											}
										>
											{completed ? 'Xem lại' : 'Giải ngay'}{' '}
											<ArrowRight className="icon-default" />
										</Link>
										<strong>
											{completed ? 'Đã hoàn thành' : '+20 XP thưởng ngày'}
										</strong>
									</div>
								</>
							) : (
								<>
									<h2>Khởi động cùng Olympic</h2>
									<div className="cluster">
										<Link
											className="primary"
											to={user ? '/practice' : '/'}
											hash={user ? undefined : 'kham-pha'}
										>
											{user ? 'Mở thư viện' : 'Thử giải một câu'}{' '}
											<ArrowRight className="icon-default" />
										</Link>
									</div>
								</>
							)}
						</section>
						{partial && (
							<Link
								from="/"
								className="surface cluster"
								href={`/practice/run/${partial.id}?resume=1`}
							>
								Tiếp tục luyện · {partial.name}
								<ArrowRight className="icon-default" />
							</Link>
						)}
					</>
				)
			}}
		</Load>
	)
}
