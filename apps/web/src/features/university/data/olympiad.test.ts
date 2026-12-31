import { it, expect } from 'vitest'
import { eventPhase, eventCalendar, milestoneIndex, notice } from './olympiad'

it('counts down to the first student day and includes the April 3 closing ceremony in Vietnam', () => {
	expect(eventPhase(Date.parse('2027-01-01T12:30:00+07:00'))).toBe(87)
	expect(eventPhase(Date.parse('2027-03-28T16:59:59Z'))).toBe(1)
	expect(eventPhase(Date.parse('2027-03-28T17:00:00Z'))).toBe('Đang diễn ra')
	expect(eventPhase(Date.parse('2027-04-03T16:59:59Z'))).toBe('Đang diễn ra')
	expect(eventPhase(Date.parse('2027-04-03T17:00:00Z'))).toBe('Đã kết thúc')
})
it('exports an all-day calendar event with the official URL and exclusive end date', () => {
	const ics = decodeURIComponent(eventCalendar(0).split(',')[1]).replaceAll(
		'\r\n ',
		'',
	)
	expect(ics).toContain(
		'DTSTART;VALUE=DATE:20270329\r\nDTEND;VALUE=DATE:20270404',
	)
	expect(ics).toContain('URL:' + notice)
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
		expect(milestoneIndex(Date.parse(`2027-${date}T00:00:00+07:00`))).toBe(
			index,
		)
	}
})
