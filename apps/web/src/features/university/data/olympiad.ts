// Notice 1 specifies calendar dates for the student event, not exam start times.
// Source file: apps/web/public/data/olympiad.json (replaceable with an API endpoint later).
import { useQuery } from '@tanstack/react-query'
import {
	fetchPublicJson,
	isHttpsUrl,
	isIsoDate,
	isNonEmptyString,
	isRecord,
	publicDataQueryOptions,
} from '@/lib/publicData'

const day = 86_400_000
const vietnamOffset = 7 * 3_600_000

export type OlympiadMilestoneRecord = {
	date: string
	shortTitle: string
	until: string
	title: string
	detail: string
}

export type OlympiadMilestone = OlympiadMilestoneRecord & {
	first: string
	last?: string
	period: string
}

export type OlympiadScheduleData = {
	uid: string
	summary: string
	title: string
	shortTitle: string
	cardTitle: string
	organizer: string
	location: string
	cardLocation: string
	dateRange: string
	downloadName: string
	notice: string
	noticeLabel: string
	firstDay: string
	endExclusive: string
	start: number
	end: number
	anchors: number[]
	milestones: OlympiadMilestone[]
}

export const olympiadQueryKey = ['public-data', 'olympiad'] as const

function midnight(date: string) {
	return Date.parse(`${date}T00:00:00+07:00`)
}

export function timeUntilVietnamMidnight(now: number) {
	return day - ((now + vietnamOffset) % day)
}

export const timelineDate = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Asia/Ho_Chi_Minh',
	day: '2-digit',
	month: '2-digit',
})

function parseMilestone(raw: unknown, index: number): OlympiadMilestone {
	if (!isRecord(raw)) {
		throw new Error(`Invalid olympiad milestone at [${index}]`)
	}
	const { date, shortTitle, until, title, detail } = raw
	if (!isIsoDate(date) || !isIsoDate(until)) {
		throw new Error(`Invalid olympiad milestone date at [${index}]`)
	}
	const startMs = midnight(date)
	const untilMs = midnight(until)
	if (untilMs <= startMs) {
		throw new Error(`Olympiad milestone until must be after date at [${index}]`)
	}
	if (
		!isNonEmptyString(shortTitle) ||
		!isNonEmptyString(title) ||
		!isNonEmptyString(detail)
	) {
		throw new Error(`Invalid olympiad milestone copy at [${index}]`)
	}
	const inclusiveEnd = untilMs - day
	const first = timelineDate.format(startMs)
	const last =
		inclusiveEnd > startMs ? timelineDate.format(inclusiveEnd) : undefined
	return {
		date,
		shortTitle,
		until,
		title,
		detail,
		first,
		last,
		period: last ? `${first} – ${last}` : first,
	}
}

export function parseOlympiadSchedule(raw: unknown): OlympiadScheduleData {
	if (!isRecord(raw)) {
		throw new Error('Olympiad dataset must be an object')
	}
	const {
		uid,
		summary,
		title,
		shortTitle,
		cardTitle,
		organizer,
		location,
		cardLocation,
		dateRange,
		downloadName,
		notice,
		noticeLabel,
		firstDay,
		endExclusive,
		milestones,
	} = raw

	if (
		!isNonEmptyString(uid) ||
		!isNonEmptyString(summary) ||
		!isNonEmptyString(title) ||
		!isNonEmptyString(shortTitle) ||
		!isNonEmptyString(cardTitle) ||
		!isNonEmptyString(organizer) ||
		!isNonEmptyString(location) ||
		!isNonEmptyString(cardLocation) ||
		!isNonEmptyString(dateRange) ||
		!isNonEmptyString(downloadName) ||
		!isNonEmptyString(noticeLabel)
	) {
		throw new Error('Missing required olympiad metadata fields')
	}
	if (!isHttpsUrl(notice)) {
		throw new Error('Olympiad notice must be an HTTPS URL')
	}
	if (!isIsoDate(firstDay) || !isIsoDate(endExclusive)) {
		throw new Error('Invalid olympiad event date range')
	}
	const start = midnight(firstDay)
	const end = midnight(endExclusive)
	if (end <= start) {
		throw new Error('Olympiad endExclusive must be after firstDay')
	}
	if (!Array.isArray(milestones)) {
		throw new Error('Olympiad milestones must be an array')
	}

	const parsedMilestones = milestones.map((item, i) => parseMilestone(item, i))
	const anchors = parsedMilestones.map(({ date }) => midnight(date))

	return {
		uid,
		summary,
		title,
		shortTitle,
		cardTitle,
		organizer,
		location,
		cardLocation,
		dateRange,
		downloadName,
		notice,
		noticeLabel,
		firstDay,
		endExclusive,
		start,
		end,
		anchors,
		milestones: parsedMilestones,
	}
}

export function fetchOlympiadSchedule(
	signal?: AbortSignal,
): Promise<OlympiadScheduleData> {
	return fetchPublicJson('olympiad.json', parseOlympiadSchedule, { signal })
}

export function useOlympiadSchedule() {
	return useQuery({
		queryKey: olympiadQueryKey,
		queryFn: ({ signal }) => fetchOlympiadSchedule(signal),
		...publicDataQueryOptions,
	})
}

export function timelineProgress(schedule: OlympiadScheduleData, now: number) {
	const { anchors, end } = schedule
	if (!anchors.length) return { fraction: 0, inRange: false }
	const today = now + timeUntilVietnamMidnight(now) - day
	const inRange = today >= anchors[0] && today < end
	if (today < anchors[0]) return { fraction: 0, inRange }
	if (today >= end) return { fraction: 1, inRange }

	const index = anchors.findLastIndex((anchor) => anchor <= today)
	const next = anchors[index + 1] ?? end
	const elapsed = (today - anchors[index]) / (next - anchors[index])
	// The final half-column includes the closing day through Vietnam midnight.
	const offset = index + elapsed * (index === anchors.length - 1 ? 0.5 : 1)
	return { fraction: offset / (anchors.length - 0.5), inRange }
}

export function milestoneIndex(schedule: OlympiadScheduleData, now: number) {
	if (!schedule.milestones.length) return 0
	const index = schedule.milestones.findIndex(
		({ until }) => now < midnight(until),
	)
	return index === -1 ? schedule.milestones.length - 1 : index
}

export function eventPhase(schedule: OlympiadScheduleData, now: number) {
	if (now >= schedule.end) return 'Đã kết thúc'
	if (now >= schedule.start) return 'Đang diễn ra'
	return Math.ceil((schedule.start - now) / day)
}

export function eventCalendar(schedule: OlympiadScheduleData, now: number) {
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//HUMG Olympic//VI',
		'BEGIN:VEVENT',
		`UID:${schedule.uid}`,
		'DTSTAMP:' +
			new Date(now).toISOString().replace(/[-:]/g, '').split('.')[0] +
			'Z',
		'DTSTART;VALUE=DATE:' + schedule.firstDay.replaceAll('-', ''),
		'DTEND;VALUE=DATE:' + schedule.endExclusive.replaceAll('-', ''),
		`SUMMARY:${schedule.summary}`,
		`LOCATION:${schedule.location}`,
		'URL:' + schedule.notice.slice(0, 65),
		...(schedule.notice.length > 65 ? [' ' + schedule.notice.slice(65)] : []),
		'END:VEVENT',
		'END:VCALENDAR',
		'',
	]
	return (
		'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'))
	)
}
