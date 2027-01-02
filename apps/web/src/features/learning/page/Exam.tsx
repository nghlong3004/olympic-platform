import { Button } from '@/components/ui/button'
import { Link, useBlocker, useNavigate } from '@tanstack/react-router'
import { Flag, Timer } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ExamAnswer, ExamRoom } from '@/generated/model'
import { api } from '@/lib/api'
import { Answer, Load } from '../component/controls'
import {
	countdown,
	useLoad,
	useNow,
	type Viewer,
	validNumber,
} from '../lib/shared'

export function Exam({ id, user }: { id: string; user: Viewer }) {
	const query = useLoad<ExamRoom>(`/exams/${id}`, user)
	return (
		<Load query={query}>
			{(v) => <Room key={v.attempt} id={id} initial={v} />}
		</Load>
	)
}
function Room({ id, initial: v }: { id: string; initial: ExamRoom }) {
	const [i, setIndex] = useState(0)
	const [answers, setAnswers] = useState(v.answers)
	const [saved, setSaved] = useState(v.answers)
	const [failed, fail] = useState(false)
	const [sending, send] = useState(false)
	const [online, connect] = useState(navigator.onLine)
	const [lastSaved, stamp] = useState('')
	const [drawer, toggle] = useState(false)
	const now = useNow(v.now)
	const remaining = Date.parse(v.expires) - now
	const revision = useRef(v.revision)
	const queue = useRef(Promise.resolve())
	const busy = useRef(false)
	const go = useNavigate({ from: '/' })
	const result = `/results/${id}`
	const expired = remaining <= 0
	const invalid = answers.some(
		(a) =>
			a.value &&
			v.questions.find((q) => q.id === a.id)?.kind === 'number' &&
			!validNumber(a.value),
	)
	const dirty = answers !== saved
	const save = useCallback(
		(list: ExamAnswer[]) => {
			queue.current = queue.current.then(async () => {
				if (busy.current) return
				try {
					await api.put(`/exams/${id}`, {
						revision: revision.current,
						attempt: v.attempt,
						answers: list,
					})
					revision.current++
					setSaved(list)
					stamp(new Date().toLocaleTimeString('vi-VN'))
					fail(false)
				} catch {
					fail(true)
				}
			})
		},
		[id, v.attempt],
	)
	useEffect(() => {
		if (!dirty || invalid || expired || sending) return
		const latest = answers.at(-1)
		const immediate = v.questions.some(
			(item) => item.id === latest?.id && item.kind === 'choice',
		)
		const timer = setTimeout(() => save(answers), immediate ? 0 : 180)
		return () => clearTimeout(timer)
	}, [answers, dirty, save, expired, sending, invalid, v.questions])
	useBlocker({
		disabled: !dirty || expired || sending || Boolean(v.submitted),
		shouldBlockFn: () =>
			!window.confirm(
				'Bạn còn câu trả lời chưa lưu. Rời phòng thi và bỏ các thay đổi này?',
			),
	})
	useEffect(() => {
		if (v.submitted) {
			void go({ href: result, replace: true })
			return
		}
		if (!expired) return
		// The server atomically finalizes the last persisted revision at expiry.
		const timer = setTimeout(
			() => void go({ href: result, replace: true }),
			500,
		)
		return () => clearTimeout(timer)
	}, [expired, result, v.submitted, go])
	useEffect(() => {
		function connection() {
			connect(navigator.onLine)
		}
		function changeQuestion(e: KeyboardEvent) {
			if (
				invalid ||
				expired ||
				sending ||
				drawer ||
				e.defaultPrevented ||
				e.altKey ||
				e.metaKey ||
				e.ctrlKey ||
				e.shiftKey
			)
				return
			if (
				e.target instanceof Element &&
				e.target.closest('textarea,input,select,[contenteditable],[role=menu]')
			)
				return
			if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
			e.preventDefault()
			setIndex((n) =>
				Math.min(
					v.questions.length - 1,
					Math.max(0, n + (e.key === 'ArrowRight' ? 1 : -1)),
				),
			)
		}
		window.addEventListener('offline', connection)
		window.addEventListener('online', connection)
		window.addEventListener('keydown', changeQuestion)
		return () => {
			window.removeEventListener('offline', connection)
			window.removeEventListener('online', connection)
			window.removeEventListener('keydown', changeQuestion)
		}
	}, [invalid, expired, sending, drawer, v.questions.length])
	const q = v.questions[i]
	if (!q || v.submitted || expired)
		return <p role="status">Đang nhận biên nhận…</p>
	const current = answers.find((a) => a.id === q.id) ?? {
		id: q.id,
		value: '',
		flagged: false,
	}
	const patch = (item: ExamAnswer) =>
		setAnswers([...answers.filter((a) => a.id !== item.id), item])
	const count = answers.filter((a) => a.value.trim()).length
	const flagged = answers.filter((a) => a.flagged).length
	const navigate = (index: number) => {
		setIndex(index)
		toggle(false)
	}
	async function submit() {
		if (
			busy.current ||
			!confirm(
				'Còn ' +
					(v.questions.length - count) +
					' câu trống và ' +
					flagged +
					' câu đánh dấu. Nộp bài ngay?',
			)
		)
			return
		busy.current = true
		send(true)
		await queue.current
		try {
			await api.post(
				`/exams/${id}/submit`,
				{ attempt: v.attempt, answers, revision: revision.current },
				`${v.attempt}-${revision.current}`,
			)
			void go({ href: result, replace: true, ignoreBlocker: true })
		} catch {
			busy.current = false
			send(false)
			fail(true)
		}
	}
	return (
		<div className="stack study-room">
			<div className="surface cluster study-clock">
				<h1>{v.name}</h1>
				<span>
					{count}/{v.questions.length} câu
				</span>
				<span role="status">
					{failed ? 'Lỗi lưu bài' : dirty ? 'Chưa lưu' : 'Đã lưu'}
				</span>
				<strong className={remaining <= 60000 ? 'cluster error' : 'cluster'}>
					<Timer className="icon-default" />
					{countdown(remaining)}
				</strong>
				<progress
					aria-label="Số câu đã trả lời"
					max={v.questions.length}
					value={count}
				/>
			</div>
			{!online && (
				<p role="alert">
					Đã mất kết nối. Giữ trang này mở và kiểm tra trạng thái lưu khi có
					mạng.
				</p>
			)}
			{lastSaved && <small>Lần lưu gần nhất · {lastSaved}</small>}
			{remaining <= 60000 && (
				<strong role="alert">
					Còn tối đa 60 giây. Bài sẽ tự nộp khi hết giờ.
				</strong>
			)}
			{failed && (
				<div role="alert" className="cluster">
					Kiểm tra kết nối. Nếu đang mở nhiều thẻ, hãy tải lại bài đã lưu.
					<Button
						variant="platform"
						className="secondary"
						type="button"
						disabled={invalid || sending}
						onClick={() => save(answers)}
					>
						Thử lưu lại
					</Button>
				</div>
			)}
			<div className="split">
				<section className="surface stack">
					<div className="page-heading">
						<strong>
							Câu {i + 1}/{v.questions.length} · {q.points} điểm
						</strong>
						<Button
							variant="platform"
							className="secondary cluster"
							type="button"
							disabled={sending}
							aria-pressed={current.flagged}
							onClick={() => patch({ ...current, flagged: !current.flagged })}
						>
							<Flag
								className="icon-default"
								fill={current.flagged ? 'currentColor' : 'none'}
							/>
							{current.flagged ? 'Bỏ đánh dấu' : 'Đánh dấu'}
						</Button>
					</div>
					<Answer
						q={q}
						value={current.value}
						change={(value) => patch({ ...current, value })}
						disabled={sending}
					/>
					<div className="cluster">
						<Button
							variant="platform"
							className="secondary"
							disabled={i === 0 || invalid}
							type="button"
							onClick={() => navigate(i - 1)}
						>
							Trước
						</Button>
						<Button
							variant="platform"
							className="primary"
							disabled={i === v.questions.length - 1 || invalid}
							type="button"
							onClick={() => navigate(i + 1)}
						>
							Sau
						</Button>
						{current.value && (
							<Button
								variant="platform"
								type="button"
								className="secondary"
								disabled={sending}
								onClick={() => patch({ ...current, value: '' })}
							>
								Xóa đáp án
							</Button>
						)}
					</div>
				</section>
				<aside className="surface stack">
					<Button
						variant="platform"
						type="button"
						className="secondary study-toggle"
						aria-expanded={drawer}
						onClick={() => toggle(!drawer)}
					>
						Danh sách câu hỏi
					</Button>
					<div className={`study-grid${drawer ? ' open' : ''}`}>
						{v.questions.map((item, n) => {
							const a = answers.find((ans) => ans.id === item.id)
							return (
								<Button
									variant="platform"
									key={item.id}
									type="button"
									aria-current={i === n ? 'step' : undefined}
									aria-label={
										'Câu ' +
										(n + 1) +
										(a?.value ? ' đã làm' : ' chưa làm') +
										(a?.flagged ? ' đánh dấu' : '')
									}
									className="secondary"
									data-answered={!!a?.value}
									disabled={invalid}
									onClick={() => navigate(n)}
								>
									{n + 1}
									{a?.flagged && (
										<Flag
											className="icon-small"
											fill="currentColor"
											aria-hidden="true"
										/>
									)}
								</Button>
							)
						})}
					</div>
					<small>
						{flagged} đánh dấu · {v.questions.length - count} câu trống
					</small>
					<Button
						variant="platform"
						type="button"
						className="primary"
						disabled={sending || invalid}
						onClick={submit}
					>
						{sending ? 'Đang nộp…' : 'Nộp bài'}
					</Button>
					<Link
						from="/"
						href={
							id.startsWith('mock-')
								? `/sets/${id.slice(5)}`
								: `/contests/${id}`
						}
					>
						Rời phòng thi
					</Link>
				</aside>
			</div>
		</div>
	)
}
