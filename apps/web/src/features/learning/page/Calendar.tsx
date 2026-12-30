import {
	ArrowLeft,
	ArrowRight,
	CalendarDays,
	Clock3,
	Users,
} from 'lucide-react'
import { useState } from 'react'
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
	const [subject, choose] = useState('')
	const [level, setLevel] = useState('')
	const [status, filter] = useState('')
	const [registered, toggle] = useState(false)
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
				<a href="/contests">
					<ArrowLeft className="icon-default" /> Lịch thi
				</a>
			) : (
				<>
					<h1>Lịch thi</h1>
					<div className="surface contest-filters">
						<Select
							label="Môn"
							options={subjects}
							all="Mọi môn"
							change={choose}
							value={subject}
						/>
						<Select
							label="Cấp tổ chức"
							options={levels}
							all="Mọi cấp"
							change={setLevel}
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
							change={filter}
						/>
						<label>
							<input
								type="checkbox"
								checked={registered}
								onChange={(e) => toggle(e.target.checked)}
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
							<a href="/contests">
								Xem tất cả kỳ thi <ArrowRight className="icon-default" />
							</a>
						) : (
							<a href="/practice">
								Ôn luyện trong lúc chờ <ArrowRight className="icon-default" />
							</a>
						)
					}
				>
					Không có cuộc thi phù hợp.
				</EmptyState>
			)}
			{list.map((c) => (
				<article key={c.id} className="surface stack">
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
						<a className="secondary" href={`/contests/${c.id}`}>
							Xem chi tiết <ArrowRight className="icon-default" />
						</a>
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
	const command = useCommand()
	const state = phase(c, now)
	if (c.published || state === 'Đã nộp')
		return (
			<a className="primary" href={`/results/${c.id}`}>
				{c.published ? 'Xem kết quả' : 'Xem biên nhận'}
			</a>
		)
	if (state === 'Đã đóng') return <p>Đã hết giờ</p>
	if (!user)
		return (
			<a className="primary" href={login(`/contests/${c.id}`)}>
				Đăng nhập để đăng ký
			</a>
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
					<button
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
					</button>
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
			<a className="primary" href={`/exam/${c.id}`}>
				Tiếp tục làm bài · {time}
			</a>
		)
	return (
		<button
			className="primary"
			disabled={command.isPending}
			type="button"
			onClick={() => {
				if (confirm(`Thời gian còn lại ${time}. Bắt đầu thi?`))
					command.mutate(
						{ url: `/exams/${c.id}/start` },
						{ onSuccess: () => location.assign(`/exam/${c.id}`) },
					)
			}}
		>
			Vào thi
		</button>
	)
}
