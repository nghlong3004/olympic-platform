import { useMutation } from '@tanstack/react-query'
import {
	ArrowRight,
	Bookmark,
	BookOpen,
	CheckCircle,
	Clock,
	Lightbulb,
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
import { Answer, Load, Select } from '../component/controls'
import { QuestionForm } from '../component/Questions'
import {
	login,
	student,
	subjects,
	useCommand,
	useLoad,
	type Viewer,
	validNumber,
} from '../lib/shared'
import '../learning.css'

export function DailyChallenge({ user }: { user: Viewer }) {
	const query = useLoad<SetList>('/sets', user)
	if (user && !student(user)) return null
	return (
		<Load query={query}>
			{({ daily: q, completed }) => (
				<section className="study-hero stack">
					<svg viewBox="0 0 240 200" aria-hidden="true">
						<g fill="none" stroke="currentColor" strokeWidth="1.4">
							<ellipse
								cx="120"
								cy="105"
								rx="111"
								ry="40"
								transform="rotate(-32 120 105)"
							/>
							<ellipse
								cx="120"
								cy="105"
								rx="111"
								ry="40"
								transform="rotate(32 120 105)"
							/>
							<circle cx="120" cy="105" r="75" strokeDasharray="4 8" />
						</g>
						<path fill="var(--oh-hero-art-top-face)" d="M120 33 181 68 120 103 59 68Z" />
						<path fill="var(--oh-hero-art-left-face)" d="M59 68 120 103 120 176 59 141Z" />
						<path fill="var(--oh-hero-art-right-face)" d="M120 103 181 68 181 141 120 176Z" />
						<path
							fill="none"
							stroke="var(--oh-hero-art-stroke)"
							strokeWidth="2"
							opacity=".74"
							d="M79 80v73m21-62v73m40 0V91m21 62V80M59 92l61 35 61-35M59 116l61 35 61-35M79 57l61 34m-40-46 61 35m0-23-61 34m40-46L79 80"
						/>
						<g fill="var(--oh-hero-art-star)">
							<circle cx="39" cy="159" r="9" />
							<circle cx="196" cy="47" r="6" />
							<path d="m55 18 4 10 10 4-10 4-4 10-4-10-10-4 10-4z" />
						</g>
					</svg>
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
										user ? '/practice/run/daily' : login('/practice/run/daily')
									}
								>
									{completed ? 'Xem lại' : 'Giải ngay'} <ArrowRight className="icon-default" />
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
			)}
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
				const questions =
					id === 'daily'
						? data.daily
							? [data.daily]
							: []
						: id === 'mistakes'
							? data.mistakes
							: (set?.questions ?? [])
				if (!questions.length && id !== 'mistakes')
					return (
						<p className="surface">
							Chưa có câu hỏi phù hợp. <a href="/practice">Về thư viện</a>
						</p>
					)
				return <Runner key={id} id={id} questions={questions} />
			}}
		</Load>
	)
}
function Library({ data, user }: { data: SetList; user: Viewer }) {
	const [subject, choose] = useState(
		new URLSearchParams(location.search).get('subject') || 'ALG',
	)
	const [term, search] = useState('')
	const [topic, filter] = useState('')
	const [mode, toggle] = useState('Tất cả')
	const [form, show] = useState(false)
	const sets = data.sets.filter((s) => s.subject === subject)
	const matches = (s: { topic: string }) => !topic || topic === s.topic
	const shown = sets.filter(
		(s) =>
			matches(s) &&
			s.name.toLowerCase().includes(term.toLowerCase()) &&
			(mode === 'Tất cả' || s.saved),
	)
	const mistakes = data.mistakes.filter(
		(q) =>
			q.subject === subject &&
			matches(q) &&
			q.text.toLowerCase().includes(term.toLowerCase()),
	)
	const topics =
		mode === 'Câu sai'
			? data.mistakes.filter((q) => q.subject === subject)
			: sets
	return (
		<div className="stack">
			<div className="cluster">
				<h1>Ôn luyện</h1>
				{student(user) && (
					<button
						type="button"
						className="secondary"
						onClick={() => show(!form)}
					>
						{form ? 'Đóng biểu mẫu' : 'Đóng góp câu hỏi'}
					</button>
				)}
			</div>
			{form && <QuestionForm done={() => show(false)} contribution />}
			<div className="cluster">
				{Object.entries(subjects).map(([key, label]) => (
					<button
						key={key}
						type="button"
						className={key === subject ? 'primary' : 'secondary'}
						aria-pressed={key === subject}
						onClick={() => {
							choose(key)
							filter('')
						}}
					>
						{label}
					</button>
				))}
			</div>
			<div className="surface cluster">
				<input
					type="search"
					placeholder="Tìm theo tên"
					aria-label="Tìm theo tên"
					value={term}
					onChange={(e) => search(e.target.value)}
				/>
				<Select
					label="Chuyên đề"
					value={topic}
					change={filter}
					all="Mọi chuyên đề"
					options={Array.from(new Set(topics.map((s) => s.topic)))}
				/>
				<Select
					label="Chế độ"
					value={mode}
					change={(v) => {
						toggle(v)
						filter('')
					}}
					options={['Tất cả', 'Đã lưu', 'Câu sai']}
				/>
			</div>
			{mode === 'Câu sai' ? (
				<section className="surface stack">
					<h2>Sổ câu sai</h2>
					{mistakes.length ? (
						<>
							{mistakes.map((q) => (
								<p key={q.id}>{q.text}</p>
							))}
							<a className="primary" href="/practice/run/mistakes">
								Luyện lại tất cả câu sai
							</a>
						</>
					) : (
						<p>Bạn đã xử lý hết câu sai</p>
					)}
				</section>
			) : shown.length ? (
				<div className="grid-list">
					{shown.map((s) => {
						const count = s.questions.filter(
							(q) => q.state === 'correct',
						).length
						return (
							<article key={s.id} className="surface stack">
								<div className="cluster">
									<BookOpen className="icon-large" />
									{s.topic}
									{s.saved && <Bookmark className="icon-default" fill="currentColor" />}
								</div>
								<h2>{s.name}</h2>
								<p>{s.goal}</p>
								<progress
									value={count}
									max={s.questions.length}
									aria-label="Tiến độ"
								/>
								<div className="cluster">
									Đúng {count}/{s.questions.length} câu <Clock className="icon-small" />
									{s.minutes} phút
								</div>
								<a href={`/sets/${s.id}`} className="primary">
									Xem bộ đề
								</a>
							</article>
						)
					})}
				</div>
			) : (
				<p className="surface">Không có bộ đề phù hợp.</p>
			)}
		</div>
	)
}
function Detail({ set: s, user }: { set: PracticeSet; user: Viewer }) {
	const command = useCommand()
	const from = new URLSearchParams(location.search).get('from')
	return (
		<div className="stack">
			<a
				href={
					from
						? `/posts/${encodeURIComponent(from)}`
						: `/practice?subject=${s.subject}`
				}
			>
				← {from ? 'Quay lại bài viết' : 'Thư viện'}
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
						{q.state === 'correct'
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
	id,
	questions,
}: {
	id: string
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
					<a className="primary" href="/practice">
						Về thư viện
					</a>
					<a className="secondary" href="/practice/run/mistakes">
						Luyện câu sai
					</a>
				</div>
			</section>
		)
	return (
		<div className="stack">
			<a href="/practice">← Ôn luyện</a>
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
