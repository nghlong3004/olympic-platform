import { expect, it } from 'vitest'
import { readPublicDataJson } from '@/test/publicDataHandlers'
import {
	eventCalendar,
	eventPhase,
	milestoneIndex,
	parseOlympiadSchedule,
	timelineProgress,
} from './olympiad'

const rawOlympiad = readPublicDataJson('olympiad.json') as Record<
	string,
	unknown
>
const schedule = parseOlympiadSchedule(rawOlympiad)

it('counts down to the first student day and includes the April 3 closing ceremony in Vietnam', () => {
	expect(eventPhase(schedule, Date.parse('2027-01-01T12:30:00+07:00'))).toBe(87)
	expect(eventPhase(schedule, Date.parse('2027-03-28T16:59:59Z'))).toBe(1)
	expect(eventPhase(schedule, Date.parse('2027-03-28T17:00:00Z'))).toBe(
		'Đang diễn ra',
	)
	expect(eventPhase(schedule, Date.parse('2027-04-03T16:59:59Z'))).toBe(
		'Đang diễn ra',
	)
	expect(eventPhase(schedule, Date.parse('2027-04-03T17:00:00Z'))).toBe(
		'Đã kết thúc',
	)
})

it('exports an all-day calendar event with the official URL and exclusive end date', () => {
	const ics = decodeURIComponent(
		eventCalendar(schedule, 0).split(',')[1],
	).replaceAll('\r\n ', '')
	expect(ics).toContain(
		'DTSTART;VALUE=DATE:20270329\r\nDTEND;VALUE=DATE:20270404',
	)
	expect(ics).toContain('URL:' + schedule.notice)
})

it('opens on the next relevant milestone at midnight in Vietnam', () => {
	for (const [date, index] of [
		['03-12', 0],
		['03-13', 1],
		['03-29', 1],
		['03-30', 2],
		['04-02', 2],
		['04-03', 3],
		['04-04', 3],
	]) {
		expect(
			milestoneIndex(schedule, Date.parse(`2027-${date}T00:00:00+07:00`)),
		).toBe(index)
	}
})

it('interpolates the calendar day across adjacent milestone columns in Vietnam', () => {
	for (const [iso, columns, inRange] of [
		['2026-12-31T16:59:59Z', 0, false],
		['2026-12-31T17:00:00Z', 0, true],
		['2027-02-14T12:00:00+07:00', 44 / 87, true],
		['2027-03-12T23:30:00+07:00', 70 / 87, true],
		['2027-03-20T00:00:00+07:00', 78 / 87, true],
		['2027-03-29T00:00:00+07:00', 1, true],
		['2027-03-30T00:00:00+07:00', 2, true],
		['2027-04-02T12:00:00+07:00', 2.75, true],
		['2027-04-03T16:59:59Z', 3, true],
		['2027-04-03T17:00:00Z', 3.5, false],
		['2027-04-20T12:00:00+07:00', 3.5, false],
	] as const) {
		const result = timelineProgress(schedule, Date.parse(iso))
		expect(result.fraction, iso).toBeCloseTo(columns / 3.5)
		expect(result.inRange, iso).toBe(inRange)
	}
})

it('rejects malformed olympiad schedule payloads', () => {
	expect(() => parseOlympiadSchedule(null)).toThrow()
	expect(() =>
		parseOlympiadSchedule({
			...rawOlympiad,
			notice: 'http://example.com',
		}),
	).toThrow()
	expect(() =>
		parseOlympiadSchedule({
			...rawOlympiad,
			firstDay: '2027-04-04',
			endExclusive: '2027-03-29',
		}),
	).toThrow()
})
