// Notice 1 specifies calendar dates for the student event, not exam start times.
export const notice =
	'https://www.vms.org.vn/post/thong-bao-so-1-olympic-toan-hoc-sinh-vien-va-hoc-sinh-nam-2027'
const firstDay = '2027-03-29'
const endExclusive = '2027-04-04'
const day = 86_400_000
const start = Date.parse(firstDay + 'T00:00:00+07:00')
const end = Date.parse(endExclusive + 'T00:00:00+07:00')

export const milestones = [
	{
		label: '12/03',
		period: '01/01 – 12/03',
		until: '2027-03-13',
		title: 'Hạn đăng ký đội tuyển',
		detail:
			'Từ 01/01 đến hết 12/03, các trường gửi danh sách sinh viên theo môn và bảng thi.',
	},
	{
		label: '29/03',
		period: '29/03',
		until: '2027-03-30',
		title: 'Tập trung tại Quảng Nam',
		detail:
			'Các đoàn đến Trường Đại học Quảng Nam và làm thủ tục đăng ký tại điểm thi.',
	},
	{
		label: '30/03',
		period: '30/03 – 02/04',
		until: '2027-04-03',
		title: 'Khai mạc kỳ thi',
		detail:
			'Chương trình từ 30/03 đến 02/04 gồm lễ khai mạc, các buổi thi, chấm bài và xét giải.',
	},
	{
		label: '03/04',
		period: '03/04',
		until: endExclusive,
		title: 'Tổng kết và trao giải',
		detail:
			'Các đội tuyển dự lễ tổng kết và nhận giải tại Trường Đại học Quảng Nam vào thứ Bảy, 03/04.',
	},
]

export function milestoneIndex(now: number) {
	const index = milestones.findIndex(
		({ until }) => now < Date.parse(until + 'T00:00:00+07:00'),
	)
	return index === -1 ? milestones.length - 1 : index
}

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
