import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useEffect, useState } from 'react'
import { OlympiadTimeline } from './OlympiadTimeline'
import { ArrowRight, ArrowUpRight, CalendarPlus } from 'lucide-react'
import {
	eventCalendar,
	eventPhase,
	milestoneIndex,
	timeUntilVietnamMidnight,
	useOlympiadSchedule,
} from '../data/olympiad'
import { useUniversityNews } from '../data/news'
import { Link } from '@tanstack/react-router'
import './olympiad.css'

const teamPhoto = '/humg/HUMG-2026-doi-tuyen.webp'

function useVietnamToday() {
	const [today, update] = useState(Date.now)
	useEffect(() => {
		// Align the next update to midnight in Vietnam. Refresh on return from sleep.
		let timer: number
		function sync() {
			const now = Date.now()
			update(now)
			clearTimeout(timer)
			timer = window.setTimeout(sync, timeUntilVietnamMidnight(now))
		}
		sync()
		document.addEventListener('visibilitychange', sync)
		return () => {
			window.clearTimeout(timer)
			document.removeEventListener('visibilitychange', sync)
		}
	}, [])
	return today
}

export function OlympiadCard() {
	const today = useVietnamToday()
	const query = useOlympiadSchedule()

	if (query.isPending) return <Skeleton shape="panel" />
	if (query.isError) {
		return (
			<div className="surface stack" role="alert">
				<p>Chưa tải được lịch Olympic Toán sinh viên.</p>
				<Button
					variant="ghost"
					size="plain"
					type="button"
					onClick={() => void query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	}

	const schedule = query.data
	const phase = eventPhase(schedule, today)
	return (
		<Link className="olympiad-card" to="/contests">
			<img src={teamPhoto} alt="" />
			<div>
				<small>Ảnh HUMG · Quy Nhơn 2026</small>
				<h2>{schedule.cardTitle}</h2>
				<div className="olympiad-card-foot">
					<span>
						{typeof phase === 'number' ? schedule.cardLocation : phase}
					</span>
					<span>
						Xem lịch <ArrowRight className="icon-small" />
					</span>
				</div>
			</div>
		</Link>
	)
}

export function OlympiadBanner() {
	const newsQuery = useUniversityNews()
	const teamStory = newsQuery.data?.find((item) => item.id === '9290')
	return (
		<div className="olympiad-banner">
			<OlympiadSchedule />
			<figure>
				<img
					src={teamPhoto}
					alt="Đội tuyển Olympic Toán HUMG tại Quy Nhơn năm 2026"
				/>
				<figcaption>
					Quy Nhơn 2026 ·{' '}
					{teamStory ? (
						<a href={teamStory.url} target="_blank" rel="noopener noreferrer">
							Ảnh HUMG <ArrowUpRight className="icon-small" />
						</a>
					) : (
						<span>Ảnh HUMG</span>
					)}
				</figcaption>
			</figure>
		</div>
	)
}

export function OlympiadSchedule({ timeline = false }: { timeline?: boolean }) {
	const today = useVietnamToday()
	const query = useOlympiadSchedule()

	if (query.isPending) {
		return <Skeleton shape={timeline ? 'preview' : 'panel'} />
	}

	if (query.isError) {
		return (
			<div
				className={timeline ? 'landing-state' : 'surface stack'}
				role="alert"
			>
				<p>Chưa tải được lịch Olympic Toán sinh viên.</p>
				<Button
					variant="ghost"
					size="plain"
					type="button"
					onClick={() => void query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	}

	const schedule = query.data
	const phase = eventPhase(schedule, today)

	return (
		<section
			className={timeline ? 'olympiad-schedule' : 'olympiad-schedule surface'}
			aria-label={
				schedule.shortTitle
					? `Lịch ${schedule.shortTitle}`
					: 'Lịch Olympic Toán sinh viên'
			}
		>
			{timeline ? (
				<>
					<div className="olympiad-heading">
						<h3>{schedule.title}</h3>
						<p>
							{schedule.organizer} tổ chức · {schedule.location} ·{' '}
							{schedule.dateRange}
						</p>
					</div>
					{schedule.milestones.length ? (
						<OlympiadTimeline
							schedule={schedule}
							today={today}
							initialIndex={milestoneIndex(schedule, today)}
						/>
					) : (
						<div className="landing-state">
							<p>Chưa có mốc lịch Olympic Toán sinh viên được công bố.</p>
						</div>
					)}
				</>
			) : (
				<>
					<small className="muted">Toàn quốc · {schedule.dateRange}</small>
					<h2>{schedule.shortTitle}</h2>
					<p className="olympiad-count">
						{typeof phase === 'number' ? (
							<>
								<strong>Còn {phase} ngày</strong> đến ngày tập trung tại{' '}
								{schedule.location}
							</>
						) : (
							<>
								<strong>{phase}</strong> · {schedule.location}
							</>
						)}
					</p>
					{schedule.milestones.length ? (
						<dl>
							{schedule.milestones.map(({ period, title, detail }) => (
								<div key={period}>
									<dt>{period}</dt>
									<dd>
										<Collapsible>
											<CollapsibleTrigger>{title}</CollapsibleTrigger>
											<CollapsibleContent forceMount>
												<p>{detail}</p>
											</CollapsibleContent>
										</Collapsible>
									</dd>
								</div>
							))}
						</dl>
					) : (
						<p className="muted">
							Chưa có mốc lịch Olympic Toán sinh viên được công bố.
						</p>
					)}
				</>
			)}
			<div className="olympiad-links">
				{phase !== 'Đã kết thúc' && (
					<Button
						asChild
						variant={timeline ? 'ghost' : 'default'}
						size={timeline ? 'plain' : 'default'}
					>
						<a
							href={eventCalendar(schedule, today)}
							download={schedule.downloadName}
						>
							<CalendarPlus />
							Thêm vào lịch
						</a>
					</Button>
				)}
				<a
					href={schedule.notice}
					aria-label={schedule.noticeLabel}
					target="_blank"
					rel="noopener noreferrer"
				>
					{schedule.noticeLabel}
					<ArrowUpRight />
				</a>
			</div>
		</section>
	)
}
