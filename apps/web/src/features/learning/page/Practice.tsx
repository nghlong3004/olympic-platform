import { useMutation } from '@tanstack/react-query'
import {
	ArrowLeft,
	ArrowRight,
	CheckCircle,
	Lightbulb,
	MessagesSquare,
	Zap,
} from 'lucide-react'
import { useState } from 'react'
import type {
	LearningQuestion,
	PracticeFeedback,
	PracticeSet,
	SetList,
} from '@/generated/model'
import { api } from '@/lib/api'
import { Answer, Load } from '../component/controls'
import { filterMistakes, quickQuestions } from '../lib/roadmap'
import {
	login,
	student,
	subjects,
	useCommand,
	useLoad,
	type Viewer,
	validNumber,
} from '../lib/shared'
import { Library } from './Library'
import '../learning.css'

export function DailyChallenge({ user }: { user: Viewer }) {
	const query = useLoad<SetList>('/sets', user)
	if (user && !student(user)) return null
	return (
		<Load query={query} shape="panel">
			{({ daily: q, completed, sets }) => {
				const partial =
					user &&
					sets.find(
						(s) =>
							s.questions.some(
								(q) => q.state === 'correct' || q.state === 'wrong',
							) &&
							s.questions.some(
								(q) => q.kind !== 'essay' && q.state !== 'correct',
							),
					)
				return (
					<>
						<section className="study-hero landscape stack">
							<strong className="cluster">
								<Zap className="icon-default" fill="currentColor" />
								Thử thách hôm nay
							</strong>
							{q ? (
								<>
									<div>
										<small>
											{subjects[q.subject]} · {q.topic}
										</small>
										<h2>{q.text}</h2>
									</div>
									<div className="cluster">
										<a
											className="primary cluster"
											href={
												user
													? '/practice/run/daily'
													: login('/practice/run/daily')
											}
										>
											{completed ? 'Xem lại' : 'Giải ngay'}{' '}
											<ArrowRight className="icon-default" />
										</a>
										<strong>
											{completed ? 'Đã hoàn thành' : '+20 XP thưởng ngày'}
										</strong>
									</div>
								</>
							) : (
								<p>Chưa có thử thách cho hôm nay.</p>
							)}
						</section>
						{partial && (
							<a
								className="surface cluster"
								href={`/practice/run/${partial.id}?resume=1`}
							>
								Tiếp tục luyện · {partial.name}
								<ArrowRight className="icon-default" />
							</a>
						)}
					</>
				)
			}}
		</Load>
	)
}
export function Practice({
	id,
	user,
	run,
}: {
	id: string
	user: Viewer
	run: boolean
}) {
	const query = useLoad<SetList>('/sets', user)
	return (
		<Load query={query}>
			{(data) => {
				if (!id) return <Library data={data} user={user} />
				const set = data.sets.find((s) => s.id === id)
				if (!run)
					return set ? (
						<Detail set={set} user={user} />
					) : (
						<p>Không tìm thấy bộ đề.</p>
					)
				const params = new URLSearchParams(location.search)
				const resume = set && params.get('resume') === '1'
				const questions =
					id === 'quick'
						? quickQuestions(data.sets, params.get('count') === '10' ? 10 : 5)
						: id === 'daily'
							? data.daily
								? [data.daily]
								: []
							: id === 'mistakes'
								? filterMistakes(
										data.mistakes,
										params.get('subject') || '',
										params.get('topic') || '',
										params.get('search') || '',
									)
								: resume
									? set.questions.filter(
											(q) => q.state !== 'correct' && q.kind !== 'essay',
										)
									: (set?.questions ?? [])
				if (!questions.length && id !== 'mistakes')
					return (
						<p className="surface">
							Chưa có câu hỏi phù hợp. <a href="/practice">Về thư viện</a>
						</p>
					)
				const back = resume
					? `/practice?view=roadmap&subject=${set.subject}${params.get('saved') === '1' ? '&saved=1' : ''}`
					: '/practice'
				return <Runner back={back} key={id} id={id} questions={questions} />
			}}
		</Load>
	)
}
function Detail({ set: s, user }: { set: PracticeSet; user: Viewer }) {
	const command = useCommand()
	const from = new URLSearchParams(location.search).get('from')
	return (
		<div className="stack study-focus">
			<a
				href={
					from
						? `/posts/${encodeURIComponent(from)}`
						: `/practice?subject=${s.subject}`
				}
			>
				<ArrowLeft className="icon-default" />{' '}
				{from ? 'Quay lại bài viết' : 'Thư viện'}
			</a>
			<section className="surface stack">
				<small>
					{subjects[s.subject]} · {s.topic} · {s.source}
				</small>
				<h1>{s.name}</h1>
				<p>{s.goal}</p>
				<p>
					{s.questions.length} câu · Thi thử {s.minutes} phút · Không thay đổi
					Rating
				</p>
				{student(user) ? (
					<div className="cluster">
						<a className="primary" href={`/practice/run/${s.id}`}>
							Luyện từng câu
						</a>
						<button
							type="button"
							className="secondary"
							disabled={command.isPending}
							onClick={() => {
								if (confirm(`Bắt đầu thi thử trong ${s.minutes} phút?`))
									command.mutate(
										{ url: `/exams/mock-${s.id}/start` },
										{ onSuccess: () => location.assign(`/exam/mock-${s.id}`) },
									)
							}}
						>
							Thi thử
						</button>
						<button
							className="secondary"
							type="button"
							disabled={command.isPending}
							onClick={() =>
								command.mutate({
									url: `/sets/${s.id}`,
									body: { saved: !s.saved },
								})
							}
						>
							{s.saved ? 'Bỏ lưu' : 'Lưu bộ đề'}
						</button>
						<a
							href={`/posts/new?kind=discussion&subject=${s.subject}&set=${encodeURIComponent(s.id)}`}
						>
							<MessagesSquare className="icon-default" />
							Rủ bạn học cùng
						</a>
						{command.error && <p role="alert">{command.error.message}</p>}
					</div>
				) : (
					!user && (
						<a className="primary" href={login(`/sets/${s.id}`)}>
							Đăng nhập để luyện
						</a>
					)
				)}
			</section>
			{s.questions.map((q, i) => (
				<article key={q.id} className="surface stack">
					<strong>
						Câu {i + 1} ·{' '}
						{q.kind === 'essay'
							? 'Tự luận'
							: q.state === 'correct'
								? 'Đã đúng'
								: q.state === 'wrong'
									? 'Cần luyện lại'
									: 'Chưa làm'}
					</strong>
					{q.text}
				</article>
			))}
		</div>
	)
}
function Runner({
	back,
	id,
	questions,
}: {
	id: string
	back: string
	questions: LearningQuestion[]
}) {
	const [items] = useState(questions)
	const [i, advance] = useState(0)
	const [count, score] = useState(0)
	const q = items[i]
	if (!q)
		return (
			<section className="surface stack">
				<h1>{!items.length ? 'Bạn đã xử lý hết câu sai' : 'Hoàn thành'}</h1>
				<p>
					Đúng {count}/{items.filter((v) => v.kind !== 'essay').length} câu tự
					chấm được
				</p>
				<div className="cluster">
					<a className="primary" href={back}>
						{back === '/practice' ? 'Về thư viện' : 'Về lộ trình'}
					</a>
					<a className="secondary" href="/practice/run/mistakes">
						Luyện câu sai
					</a>
				</div>
			</section>
		)
	return (
		<div className="stack study-focus">
			<a href={back}>
				<ArrowLeft className="icon-default" />{' '}
				{back === '/practice' ? 'Ôn luyện' : 'Lộ trình'}
			</a>
			<section className="surface stack">
				<div className="cluster">
					<strong>
						{id === 'daily' ? 'Thử thách hôm nay' : subjects[q.subject]}
					</strong>
					Câu {i + 1}/{items.length}
				</div>
				<progress aria-label="Tiến độ" max={items.length} value={i + 1} />
				<Exercise
					key={q.id}
					q={q}
					daily={id === 'daily'}
					last={i + 1 === items.length}
					next={(correct) => {
						if (correct) score(count + 1)
						advance(i + 1)
					}}
				/>
			</section>
		</div>
	)
}
function Exercise({
	q,
	daily,
	last,
	next,
}: {
	q: LearningQuestion
	daily: boolean
	last: boolean
	next: (correct: boolean) => void
}) {
	const [answer, write] = useState('')
	const [hint, toggle] = useState(false)
	const check = useMutation({
		mutationFn: () =>
			api.post<PracticeFeedback>(
				`/practice/${q.id}/check`,
				{ answer, daily },
				crypto.randomUUID(),
			),
	})
	const f = check.data
	const done = f?.correct || (!!f && q.kind === 'essay')
	return (
		<>
			<Answer
				q={q}
				value={answer}
				change={(s) => {
					write(s)
					check.reset()
				}}
				disabled={done || check.isPending}
			/>
			{hint && <p className="badge">{q.hint}</p>}
			{f && (
				<section className="stack" role="status">
					{done ? (
						<>
							<strong className="cluster">
								<CheckCircle />
								{f.correct ? `Chính xác! +${f.xp} XP` : 'Tự đối chiếu lời giải'}
							</strong>
							{f.solution}
							{f.rewards.map((v) => (
								<p key={v}>Đã mở khóa {v}</p>
							))}
						</>
					) : (
						<p className="error">
							{q.kind === 'number'
								? 'Kết quả nằm ngoài sai số cho phép.'
								: 'Phương án này chưa đúng.'}{' '}
							{q.hint} Hãy thử lại.
						</p>
					)}
				</section>
			)}
			<div className="cluster">
				{!done && (
					<button
						type="button"
						className="primary"
						disabled={
							check.isPending ||
							!answer.trim() ||
							(q.kind === 'number' && !validNumber(answer))
						}
						onClick={() => check.mutate()}
					>
						Kiểm tra
					</button>
				)}
				{q.hint && !done && (
					<button
						type="button"
						className="secondary cluster"
						onClick={() => toggle(!hint)}
					>
						<Lightbulb className="icon-default" />
						{hint ? 'Ẩn' : 'Xem'} gợi ý
					</button>
				)}
				{f && (!daily || done) && (
					<button
						type="button"
						className={done ? 'primary' : 'secondary'}
						onClick={() => next(f.correct)}
					>
						{last ? 'Kết thúc' : 'Câu tiếp'}
					</button>
				)}
			</div>
		</>
	)
}
