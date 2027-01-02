import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'
import { OlympiadTimeline } from './OlympiadTimeline'
import { ArrowRight, ArrowUpRight, CalendarPlus } from 'lucide-react'
import {
	eventCalendar,
	eventPhase,
	milestoneIndex,
	milestones,
	notice,
	timeUntilVietnamMidnight,
} from '../data/olympiad'
import { Link } from '@tanstack/react-router'
import news from '../data/humg.json'
import './olympiad.css'

const teamStory = news.find((item) => item.id === '9290')
const teamPhoto = '/humg/HUMG-2026-doi-tuyen.webp'

function useOlympiad() {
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
	return { today, phase: eventPhase(today) }
}

export function OlympiadCard() {
	const { phase } = useOlympiad()
	return (
		<Link className="olympiad-card" to="/contests">
			<img src={teamPhoto} alt="" />
			<div>
				<small>Ảnh HUMG · Quy Nhơn 2026</small>
				<h2>Olympic Toán 2027</h2>
				<div className="olympiad-card-foot">
					<span>{typeof phase === 'number' ? '29/03 · Quảng Nam' : phase}</span>
					<span>
						Xem lịch <ArrowRight className="icon-small" />
					</span>
				</div>
			</div>
		</Link>
	)
}

export function OlympiadBanner() {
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
					<a href={teamStory?.url} target="_blank" rel="noreferrer">
						Ảnh HUMG <ArrowUpRight className="icon-small" />
					</a>
				</figcaption>
			</figure>
		</div>
	)
}

export function OlympiadSchedule({ timeline = false }: { timeline?: boolean }) {
	const { today, phase } = useOlympiad()
	return (
		<section
			className={timeline ? 'olympiad-schedule' : 'olympiad-schedule surface'}
			aria-label="Lịch Olympic Toán sinh viên 2027"
		>
			{timeline ? (
				<>
					<p className="olympiad-overview">
						{typeof phase === 'number'
							? `Còn ${phase} ngày đến ngày tập trung`
							: phase}
						<span>Trường Đại học Quảng Nam</span>
					</p>
					<OlympiadTimeline
						today={today}
						initialIndex={milestoneIndex(today)}
					/>
				</>
			) : (
				<>
					<small className="muted">Toàn quốc · 29/03 – 03/04/2027</small>
					<h2>Olympic Toán sinh viên 2027</h2>
					<p className="olympiad-count">
						{typeof phase === 'number' ? (
							<>
								<strong>Còn {phase} ngày</strong> đến ngày tập trung tại Trường
								Đại học Quảng Nam
							</>
						) : (
							<>
								<strong>{phase}</strong> · Trường Đại học Quảng Nam
							</>
						)}
					</p>
					<dl>
						{milestones.map(({ period, title, detail }) => (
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
				</>
			)}
			<div className="olympiad-links">
				{phase !== 'Đã kết thúc' && (
					<Button asChild variant="platform">
						<a
							className={timeline ? undefined : 'primary'}
							href={eventCalendar(today)}
							download="Olympic-Toan-2027.ics"
						>
							<CalendarPlus />
							Thêm vào lịch
						</a>
					</Button>
				)}
				<a
					href={notice}
					aria-label="Thông báo số 1 · Hội Toán học Việt Nam"
					target="_blank"
					rel="noreferrer"
				>
					Thông báo số 1 <span>· VMS</span>
					<ArrowUpRight />
				</a>
			</div>
		</section>
	)
}
