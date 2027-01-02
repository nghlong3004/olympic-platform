// Notice 1 specifies calendar dates for the student event, not exam start times.
export const notice =
	'https://www.vms.org.vn/post/thong-bao-so-1-olympic-toan-hoc-sinh-vien-va-hoc-sinh-nam-2027'
const firstDay = '2027-03-29'
const endExclusive = '2027-04-04'
const day = 86_400_000
const vietnamOffset = 7 * 3_600_000

function midnight(date: string) {
	return Date.parse(`${date}T00:00:00+07:00`)
}

const start = midnight(firstDay)
const end = midnight(endExclusive)

export function timeUntilVietnamMidnight(now: number) {
	return day - ((now + vietnamOffset) % day)
}

export const timelineDate = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Asia/Ho_Chi_Minh',
	day: '2-digit',
	month: '2-digit',
})

export const milestones = [
	{
		date: '2027-01-01',
		shortTitle: 'Đăng ký đội tuyển',
		until: '2027-03-13',
		title: 'Hạn đăng ký đội tuyển',
		detail:
			'Từ 01/01 đến hết 12/03, các trường gửi danh sách sinh viên theo môn và bảng thi.',
	},
	{
		date: firstDay,
		shortTitle: 'Tập trung',
		until: '2027-03-30',
		title: 'Tập trung tại Quảng Nam',
		detail:
			'Các đoàn đến Trường Đại học Quảng Nam và làm thủ tục đăng ký tại điểm thi.',
	},
	{
		date: '2027-03-30',
		shortTitle: 'Khai mạc và thi',
		until: '2027-04-03',
		title: 'Khai mạc kỳ thi',
		detail:
			'Chương trình từ 30/03 đến 02/04 gồm lễ khai mạc, các buổi thi, chấm bài và xét giải.',
	},
	{
		date: '2027-04-03',
		shortTitle: 'Trao giải',
		until: endExclusive,
		title: 'Tổng kết và trao giải',
		detail:
			'Các đội tuyển dự lễ tổng kết và nhận giải tại Trường Đại học Quảng Nam vào thứ Bảy, 03/04.',
	},
].map((milestone) => {
	const start = midnight(milestone.date)
	const inclusiveEnd = midnight(milestone.until) - day
	const first = timelineDate.format(start)
	const last =
		inclusiveEnd > start ? timelineDate.format(inclusiveEnd) : undefined
	return {
		...milestone,
		first,
		last,
		period: last ? `${first} – ${last}` : first,
	}
})

const anchors = milestones.map(({ date }) => midnight(date))

export function timelineProgress(now: number) {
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

export function milestoneIndex(now: number) {
	const index = milestones.findIndex(({ until }) => now < midnight(until))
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
