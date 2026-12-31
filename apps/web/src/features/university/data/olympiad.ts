// Notice 1 specifies calendar dates for the student event, not exam start times.
export const notice =
	'https://www.vms.org.vn/post/thong-bao-so-1-olympic-toan-hoc-sinh-vien-va-hoc-sinh-nam-2027'
const firstDay = '2027-03-29'
const endExclusive = '2027-04-04'
const day = 86_400_000
const start = Date.parse(firstDay + 'T00:00:00+07:00')
const end = Date.parse(endExclusive + 'T00:00:00+07:00')

export function eventPhase(now: number) {
	if (now >= end) return 'Đã kết thúc'
	if (now >= start) return 'Đang diễn ra'
	return Math.ceil((start - now) / day)
}

export function eventCalendar(now: number) {
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//HUMG Olympic//VI',
		'BEGIN:VEVENT',
		'UID:olympic-toan-sinh-vien-2027@olympic.humg.edu.vn',
		'DTSTAMP:' +
			new Date(now).toISOString().replace(/[-:]/g, '').split('.')[0] +
			'Z',
		'DTSTART;VALUE=DATE:' + firstDay.replaceAll('-', ''),
		'DTEND;VALUE=DATE:' + endExclusive.replaceAll('-', ''),
		'SUMMARY:Olympic Toán học sinh viên 2027',
		'LOCATION:Trường Đại học Quảng Nam',
		'URL:' + notice.slice(0, 65),
		' ' + notice.slice(65),
		'END:VEVENT',
		'END:VCALENDAR',
		'',
	]
	return (
		'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'))
	)
}
