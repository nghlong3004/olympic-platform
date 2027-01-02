import { Tabs } from 'radix-ui'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import {
	eventPhase,
	type OlympiadScheduleData,
	timelineDate,
	timelineProgress,
} from '../data/olympiad'
import './olympiad-timeline.css'

function shouldRevealImmediately() {
	if (typeof window === 'undefined') return true
	if (typeof IntersectionObserver === 'undefined') return true
	return (
		window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
	)
}

export function OlympiadTimeline({
	schedule,
	today,
	initialIndex,
}: {
	schedule: OlympiadScheduleData
	today: number
	initialIndex: number
}) {
	const [selection, setSelection] = useState<string>()
	const [entered, setEntered] = useState(shouldRevealImmediately)
	const rootRef = useRef<HTMLDivElement>(null)
	const { milestones } = schedule
	const { fraction } = timelineProgress(schedule, today)
	const phase = eventPhase(schedule, today)
	const progress = entered ? fraction : 0
	const statusText =
		typeof phase === 'number'
			? `Còn ${phase} ngày đến ngày tập trung. Hôm nay ${timelineDate.format(today)} (giờ Việt Nam).`
			: `${phase}. Hôm nay ${timelineDate.format(today)} (giờ Việt Nam).`

	useEffect(() => {
		if (entered) return
		const node = rootRef.current
		if (!node || typeof IntersectionObserver === 'undefined') {
			setEntered(true)
			return
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setEntered(true)
					observer.disconnect()
				}
			},
			{ threshold: 0.2 },
		)
		observer.observe(node)
		return () => observer.disconnect()
	}, [entered])

	if (!milestones.length) return null

	const activeMilestone =
		milestones.find((item) => item.date === selection)?.date ??
		milestones[Math.min(initialIndex, milestones.length - 1)].date

	return (
		<Tabs.Root
			ref={rootRef}
			className="exam-timeline"
			value={activeMilestone}
			onValueChange={setSelection}
			style={{ '--milestones': milestones.length } as CSSProperties}
		>
			<p className="sr-only" role="status">
				{statusText}
			</p>
			<Tabs.List className="timeline-milestones" aria-label="Mốc lịch thi">
				<div className="timeline-track" aria-hidden="true">
					<div
						className="timeline-elapsed"
						style={{ width: `${progress * 100}%` }}
					>
						<span className="timeline-now" />
					</div>
				</div>
				{milestones.map(({ date, first, last, shortTitle, period }) => (
					<Tabs.Trigger
						key={date}
						value={date}
						className="timeline-milestone"
						aria-label={`${shortTitle}, ${period}`}
					>
						<span className="timeline-date">
							<time dateTime={date}>{first}</time>
							{last && <span>– {last}</span>}
						</span>
						<span className="timeline-marker" aria-hidden="true" />
						<span className="timeline-label">{shortTitle}</span>
					</Tabs.Trigger>
				))}
			</Tabs.List>
			{milestones.map(({ date, title, detail }) => (
				<Tabs.Content key={date} value={date} className="timeline-detail">
					<h4>{title}</h4>
					<p>{detail}</p>
				</Tabs.Content>
			))}
		</Tabs.Root>
	)
}
