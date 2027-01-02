import { Button } from '@/components/ui/button'
import type { DailyPractice } from '@/generated/model'
import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useGetDailyPractice } from '@/generated/olympic'
import { recentList } from '@/lib/query'
import { Load } from './controls'
import { login, student, subjects, type Viewer } from '../lib/shared'
import '../learning.css'

export function DailyChallenge({ user }: { user: Viewer }) {
	if (user && !student(user)) return null
	return <Challenge user={user} />
}
function Challenge({ user }: { user: Viewer }) {
	const query = useGetDailyPractice<DailyPractice, Error>({ query: recentList })
	return (
		<Load query={query} shape="panel" waitForRefresh>
			{({ daily: q, completed, resume: partial }) => {
				return (
					<section className="study-hero surface">
						<small>
							{q ? 'Thử thách hôm nay · ' + subjects[q.subject] : 'Ôn luyện'}
						</small>
						{q ? (
							<>
								<div>
									<h2>{q.text}</h2>
								</div>
								<div className="study-actions">
									<Button asChild variant="platform">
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
									</Button>
									<small>{completed ? 'Đã hoàn thành' : '+20 XP'}</small>
								</div>
							</>
						) : (
							<>
								<h2>Khởi động cùng Olympic</h2>
								<div className="study-actions">
									<Button asChild variant="platform">
										<Link
											className="primary"
											to={user ? '/practice' : '/'}
											hash={user ? undefined : 'kham-pha'}
										>
											{user ? 'Mở thư viện' : 'Thử giải một câu'}{' '}
											<ArrowRight className="icon-default" />
										</Link>
									</Button>
								</div>
							</>
						)}
						{partial && (
							<Link
								from="/"
								className="study-resume"
								href={`/practice/run/${partial.id}?resume=1`}
							>
								Tiếp tục luyện · {partial.name}
								<ArrowRight className="icon-default" />
							</Link>
						)}
					</section>
				)
			}}
		</Load>
	)
}
