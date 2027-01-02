import { Tabs } from 'radix-ui'
import { type CSSProperties, useState } from 'react'
import { milestones, timelineDate, timelineProgress } from '../data/olympiad'
import './olympiad-timeline.css'

export function OlympiadTimeline({
	today,
	initialIndex,
}: {
	today: number
	initialIndex: number
}) {
	const [selection, setSelection] = useState<string>()
	const { fraction, inRange } = timelineProgress(today)

	return (
		<Tabs.Root
			className="exam-timeline"
			value={selection ?? milestones[initialIndex].date}
			onValueChange={setSelection}
			style={{ '--milestones': milestones.length } as CSSProperties}
		>
			<p className="timeline-today">
				Hôm nay · {timelineDate.format(today)} (giờ Việt Nam)
			</p>
			<Tabs.List className="timeline-milestones" aria-label="Mốc lịch thi">
				<div className="timeline-track" aria-hidden="true">
					<div
						className="timeline-elapsed"
						style={{ width: `${fraction * 100}%` }}
					>
						{inRange && <span className="timeline-now" />}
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
					<h3>{title}</h3>
					<p>{detail}</p>
				</Tabs.Content>
			))}
		</Tabs.Root>
	)
}
