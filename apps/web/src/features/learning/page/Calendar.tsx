import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
	ArrowLeft,
	ArrowRight,
	CalendarDays,
	Clock3,
	Users,
} from 'lucide-react'
import {
	useNavigate,
	Link,
	useRouter,
	useLocation,
} from '@tanstack/react-router'
import { OlympiadBanner } from '@/features/university'
import { EmptyState } from '@/components/ui/empty-state'
import type { ContestInfo, ContestList } from '@/generated/model'
import { Load, Select } from '../component/controls'
import {
	countdown,
	format,
	levels,
	login,
	student,
	subjects,
	useCommand,
	useLoad,
	useNow,
	type Viewer,
} from '../lib/shared'
export function Calendar({ id, user }: { id?: string; user: Viewer }) {
	const query = useLoad<ContestList>('/contests', user)
	return (
		<Load query={query}>
			{(data) => <Schedule key={data.now} id={id} user={user} data={data} />}
		</Load>
	)
}
export function Status({
	contest: c,
	now,
}: {
	contest: ContestInfo
	now: number
}) {
	return <span className="badge">{phase(c, now)}</span>
}
function phase(c: ContestInfo, now: number) {
	if (c.draft) return 'Bản nháp'
	if (c.published) return 'Đã công bố'
	if (c.submitted || (c.expires && Date.parse(c.expires) <= now))
		return 'Đã nộp'
	if (now >= Date.parse(c.spec.close)) return 'Đã đóng'
	if (now >= Date.parse(c.spec.open)) return 'Đang thi'
	if (now >= Date.parse(c.spec.deadline)) return 'Đã đóng đăng ký'
	return 'Đang nhận đăng ký'
}
function Schedule({
	data,
	id,
	user,
}: {
	data: ContestList
	id?: string
	user: Viewer
}) {
	const now = useNow(data.now)
	const { history } = useRouter()
	const { searchStr } = useLocation()
	const params = new URLSearchParams(searchStr)
	function update(key: string, value: string) {
		if (value) params.set(key, value)
		else params.delete(key)
		history.replace('/contests?' + params)
	}
	const subject = params.get('subject') || ''
	const level = params.get('level') || ''
	const status = params.get('status') || ''
	const registered = params.get('registered') === '1'
	const list = data.contests.filter((c) =>
		id
			? c.id === id
			: (!subject || subject === c.spec.subject) &&
				(!level || level === c.spec.level) &&
				(!status || phase(c, now) === status) &&
				(!registered || c.registered),
	)
	return (
		<div className="stack">
			{id ? (
				<Link from="/" href={`/contests${searchStr}`}>
					<ArrowLeft className="icon-default" /> Lịch thi
				</Link>
			) : (
				<>
					<header className="page-heading">
						<h1>Lịch thi</h1>
					</header>
					{!registered &&
						!status &&
						(!level || level === 'Toàn quốc') &&
						(!subject || subject === 'ALG' || subject === 'CAL') && (
							<OlympiadBanner />
						)}
					<div className="page-heading">
						<h2>Cuộc thi trên hệ thống</h2>
						<small className="muted" role="status">
							{list.length} kỳ thi
						</small>
					</div>
					<div className="surface contest-filters">
						<Select
							label="Môn"
							options={subjects}
							all="Mọi môn"
							change={(v) => update('subject', v)}
							value={subject}
						/>
						<Select
							label="Cấp tổ chức"
							options={levels}
							all="Mọi cấp"
							change={(v) => update('level', v)}
							value={level}
						/>
						<Select
							label="Trạng thái"
							options={[
								'Đang nhận đăng ký',
								'Đã đóng đăng ký',
								'Đang thi',
								'Đã nộp',
								'Đã đóng',
								'Đã công bố',
							]}
							all="Mọi trạng thái"
							value={status}
							change={(v) => update('status', v)}
						/>
						<label>
							<Checkbox
								checked={registered}
								onCheckedChange={(checked) =>
									update('registered', checked ? '1' : '')
								}
							/>{' '}
							Đã đăng ký
						</label>
					</div>
				</>
			)}
			{!list.length && (
				<EmptyState
					icon={CalendarDays}
					action={
						id || subject || level || status || registered ? (
							<Link to="/contests">
								Xem tất cả kỳ thi <ArrowRight className="icon-default" />
							</Link>
						) : (
							<Link to="/practice">
								Ôn luyện trong lúc chờ <ArrowRight className="icon-default" />
							</Link>
						)
					}
				>
					Chưa có cuộc thi phù hợp trên hệ thống.
				</EmptyState>
			)}
			{list.map((c) => (
				<article key={c.id} className="surface stack contest-summary">
					<div className="cluster">
						<Status contest={c} now={now} />
						<span>{c.spec.rated ? 'Có tính Rating' : 'Không xếp hạng'}</span>
						{c.registered && <strong>Đã đăng ký</strong>}
					</div>
					<h2>{c.spec.name}</h2>
					<p>
						{subjects[c.spec.subject]} · {c.spec.organizer} · {c.spec.level}
					</p>
					<div className="cluster">
						<span className="meta-item">
							<CalendarDays className="icon-default" />
							{format(c.spec.open)} – {format(c.spec.close)}
						</span>
						<span className="meta-item">
							<Clock3 className="icon-default" />
							{c.spec.minutes} phút
						</span>
						<span className="meta-item">
							<Users className="icon-default" />
							{c.count} đăng ký
						</span>
					</div>
					{!id && !c.registered && now < Date.parse(c.spec.deadline) && (
						<p>Hạn đăng ký · {format(c.spec.deadline)}</p>
					)}
					{c.registered && now < Date.parse(c.spec.open) && (
						<div className="cluster">
							{!id && (
								<strong>
									Mở sau {countdown(Date.parse(c.spec.open) - now)}
								</strong>
							)}
							<a download="olympic.ics" href={calendarLink(c)}>
								Thêm vào lịch · Nhắc trước 15 phút
							</a>
						</div>
					)}
					{id ? (
						<>
							<p className="study-text">{c.spec.rules}</p>
							<p>
								Đối tượng {c.spec.school || 'mọi trường'} · Hạn đăng ký{' '}
								{format(c.spec.deadline)}
							</p>
							<p>
								{c.choice} trắc nghiệm · {c.number} câu số · {c.essay} tự luận{' '}
								{c.essay > 0 ? 'do giảng viên chấm' : ''} · Tổng {c.total} điểm
							</p>
							<p>
								Xếp hạng theo tổng điểm từ cao đến thấp. Bằng điểm cùng hạng.
							</p>
							<Action c={c} now={now} user={user} />
						</>
					) : (
						<Button asChild variant="platform">
							<Link
								from="/"
								className="secondary"
								href={`/contests/${c.id}${searchStr}`}
							>
								Xem chi tiết <ArrowRight className="icon-default" />
							</Link>
						</Button>
					)}
				</article>
			))}
		</div>
	)
}
function Action({
	c,
	now,
	user,
}: {
	c: ContestInfo
	now: number
	user: Viewer
}) {
	const navigate = useNavigate()
	const command = useCommand()
	const state = phase(c, now)
	if (c.published || state === 'Đã nộp')
		return (
			<Button asChild variant="platform">
				<Link from="/" className="primary" href={`/results/${c.id}`}>
					{c.published ? 'Xem kết quả' : 'Xem biên nhận'}
				</Link>
			</Button>
		)
	if (state === 'Đã đóng') return <p>Đã hết giờ</p>
	if (!user)
		return (
			<Button asChild variant="platform">
				<Link from="/" className="primary" href={login(`/contests/${c.id}`)}>
					Đăng nhập để đăng ký
				</Link>
			</Button>
		)
	if (!student(user)) return <p>Cuộc thi dành cho sinh viên.</p>
	if (!c.eligible) return <p>Chỉ dành cho sinh viên {c.spec.school}.</p>
	if (
		state === 'Đang nhận đăng ký' ||
		(state === 'Đã đóng đăng ký' && c.registered)
	)
		return (
			<div className="cluster">
				{c.registered && (
					<strong>Mở sau {countdown(Date.parse(c.spec.open) - now)}</strong>
				)}
				{state === 'Đang nhận đăng ký' && (
					<Button
						variant="platform"
						className={c.registered ? 'secondary' : 'primary'}
						type="button"
						disabled={command.isPending}
						onClick={() => {
							if (
								confirm(
									c.registered
										? 'Hủy đăng ký kỳ thi này?'
										: 'Bạn đã đọc và đồng ý với thể lệ cuộc thi?',
								)
							)
								command.mutate({
									url: `/contests/${c.id}/registration`,
									body: { registered: !c.registered },
								})
						}}
					>
						{c.registered ? 'Hủy đăng ký' : 'Đăng ký'}
					</Button>
				)}
			</div>
		)
	if (!c.registered) return <p>Đã quá hạn đăng ký.</p>
	const time = countdown(
		c.expires
			? Date.parse(c.expires) - now
			: Math.min(c.spec.minutes * 60000, Date.parse(c.spec.close) - now),
	)
	if (c.attempt)
		return (
			<Button asChild variant="platform">
				<Link from="/" className="primary" href={`/exam/${c.id}`}>
					Tiếp tục làm bài · {time}
				</Link>
			</Button>
		)
	return (
		<Button
			variant="platform"
			className="primary"
			disabled={command.isPending}
			type="button"
			onClick={() => {
				if (confirm(`Thời gian còn lại ${time}. Bắt đầu thi?`))
					command.mutate(
						{ url: `/exams/${c.id}/start` },
						{
							onSuccess: () =>
								navigate({ to: '/exam/$id', params: { id: c.id } }),
						},
					)
			}}
		>
			Vào thi
		</Button>
	)
}

function calendarLink({ id, spec }: ContestInfo) {
	const timestamp = (d: Date) =>
		d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
	const title = spec.name.replace(/[\\,;]/g, '\\$&').replace(/[\r\n]+/g, '\\n')
	return (
		'data:text/calendar;charset=utf-8,' +
		encodeURIComponent(
			[
				'BEGIN:VCALENDAR',
				'VERSION:2.0',
				'PRODID:-//HUMG//Olympic//VI',
				'BEGIN:VEVENT',
				'UID:' + id + '@olympic.humg.edu.vn',
				'DTSTAMP:' + timestamp(new Date()),
				'DTSTART:' + timestamp(new Date(spec.open)),
				'DTEND:' + timestamp(new Date(spec.close)),
				'SUMMARY:' + title,
				'URL:' + location.origin + '/contests/' + id,
				'BEGIN:VALARM',
				'TRIGGER:-PT15M',
				'ACTION:DISPLAY',
				'DESCRIPTION:' + title,
				'END:VALARM',
				'END:VEVENT',
				'END:VCALENDAR',
				'',
			].join('\r\n'),
		)
	)
}
