import { type ReactNode, useEffect, useState } from 'react'
import { ArrowUpRight, CalendarPlus } from 'lucide-react'
import {
	eventCalendar,
	eventPhase,
	milestoneIndex,
	milestones,
	notice,
} from '../data/olympiad'
import './olympiad.css'

export function OlympiadSchedule({
	children,
}: {
	children?: (index: number) => ReactNode
}) {
	const [today, update] = useState(Date.now)
	useEffect(() => {
		// Align the next update to midnight in Vietnam. Refresh on return from sleep.
		let timer: number
		function sync() {
			const now = Date.now()
			update(now)
			clearTimeout(timer)
			timer = window.setTimeout(
				sync,
				86_400_000 - ((now + 7 * 3_600_000) % 86_400_000),
			)
		}
		sync()
		document.addEventListener('visibilitychange', sync)
		return () => {
			window.clearTimeout(timer)
			document.removeEventListener('visibilitychange', sync)
		}
	}, [])
	const phase = eventPhase(today)
	return (
		<section
			className="olympiad-schedule"
			aria-label="Lịch Olympic Toán sinh viên 2027"
		>
			<div className="olympiad-overview">
				<div>
					<p className="olympiad-phase">
						{typeof phase === 'number' ? (
							<>
								Còn <b>{phase}</b> ngày
							</>
						) : (
							phase
						)}
					</p>
					{typeof phase === 'number' && (
						<p className="olympiad-target">đến ngày tập trung</p>
					)}
				</div>
				<div className="olympiad-venue">
					<strong>29/03 – 03/04/2027</strong>
					<p>Trường Đại học Quảng Nam</p>
				</div>
			</div>
			{children ? (
				children(milestoneIndex(today))
			) : (
				<details>
					<summary>Các mốc cần nhớ</summary>
					<dl>
						{milestones.map(({ period, title, detail }) => (
							<div key={period}>
								<dt>{period}</dt>
								<dd>
									<strong>{title}</strong>
									<p>{detail}</p>
								</dd>
							</div>
						))}
					</dl>
				</details>
			)}
			<div className="olympiad-links">
				{phase !== 'Đã kết thúc' && (
					<a href={eventCalendar(today)} download="Olympic-Toan-2027.ics">
						<CalendarPlus />
						Thêm vào lịch
					</a>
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
