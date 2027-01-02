import { Button } from '@/components/ui/button'
import { useLocation, useNavigate, Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle, Lightbulb, MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import type {
	LearningQuestion,
	PracticeFeedback,
	PracticeSet,
	PracticeCatalog,
	QuestionList,
} from '@/generated/model'
import { api } from '@/lib/api'
import { Answer, Load } from '../component/controls'
import { filterMistakes } from '../lib/roadmap'
import {
	invalidateProgress,
	login,
	student,
	subjects,
	useCommand,
	useLoad,
	type Viewer,
	validNumber,
} from '../lib/shared'
import { findGuide, guides, guidePath } from '@/features/materials'
import { StudyGuide } from '../component/StudyGuide'
import { Library } from './Library'
import '../learning.css'

type PracticeProps = {
	id: string
	user: Viewer
	run: boolean
}

export function Practice({ id, user, run }: PracticeProps) {
	const { searchStr } = useLocation()
	const params = new URLSearchParams(searchStr)
	if (!id) {
		if (params.get('view') === 'notes') {
			const guide = findGuide(params.get('guide'))
			if (guide)
				return (
					<StudyGuide
						key={guide.id + ':' + user?.id + ':' + params.get('set')}
						guide={guide}
						setId={params.get('set')}
						user={user}
					/>
				)
			return <Library user={user} data={{ sets: [], mistakes: [] }} />
		}
		if (params.get('view') === 'mistakes')
			return <Round mode="mistakes" user={user} params={params} library />
		return <Catalog user={user} />
	}
	if (run && (id === 'quick' || id === 'daily' || id === 'mistakes'))
		return <Round mode={id} params={params} user={user} />
	return <SetContent id={id} run={run} user={user} params={params} />
}

function Catalog({ user }: { user: Viewer }) {
	const query = useLoad<PracticeCatalog>('/practice/catalog', user)
	return (
		<Load query={query}>
			{(data) => (
				<Library user={user} data={{ sets: data.sets, mistakes: [] }} />
			)}
		</Load>
	)
}

function NoQuestions() {
	return (
		<p className="surface">
			Chưa có câu hỏi phù hợp. <Link to="/practice">Về thư viện</Link>
		</p>
	)
}

function Round({
	mode,
	user,
	params,
	library,
}: {
	mode: 'daily' | 'quick' | 'mistakes'
	user: Viewer
	params: URLSearchParams
	library?: boolean
}) {
	const count =
		mode === 'quick' && params.get('count') === '10' ? '&count=10' : ''
	const query = useLoad<QuestionList>(
		`/practice/round?mode=${mode}${count}`,
		user,
	)
	return (
		<Load query={query} waitForRefresh={!library}>
			{({ questions }) => {
				if (library)
					return (
						<Library user={user} data={{ sets: [], mistakes: questions }} />
					)
				const items =
					mode === 'mistakes'
						? filterMistakes(
								questions,
								params.get('subject') || '',
								params.get('topic') || '',
								params.get('search') || '',
							)
						: questions
				if (!items.length && mode !== 'mistakes') return <NoQuestions />
				return (
					<Runner
						key={mode + params.toString()}
						back="/practice"
						id={mode}
						questions={items}
					/>
				)
			}}
		</Load>
	)
}

function SetContent({
	id,
	user,
	run,
	params,
}: PracticeProps & { params: URLSearchParams }) {
	const query = useLoad<PracticeSet>(`/sets/${encodeURIComponent(id)}`, user)
	return (
		<Load query={query} waitForRefresh={run}>
			{(set) => {
				if (!run) return <Detail set={set} user={user} />
				const resume = params.get('resume') === '1'
				const questions = resume
					? set.questions.filter(
							(q) => q.state !== 'correct' && q.kind !== 'essay',
						)
					: set.questions
				if (!questions.length) return <NoQuestions />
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
	const navigate = useNavigate()
	const { searchStr } = useLocation()
	const from = new URLSearchParams(searchStr).get('from')
	const guide = guides.find((g) => g.setId === s.id)
	return (
		<div className="stack study-focus">
			<Link
				from="/"
				href={
					from
						? `/posts/${encodeURIComponent(from)}`
						: `/practice?subject=${s.subject}`
				}
			>
				<ArrowLeft className="icon-default" />{' '}
				{from ? 'Quay lại bài viết' : 'Thư viện'}
			</Link>
			<section className="surface stack">
				<small>
					{subjects[s.subject]} · {s.topic} · {s.source}
				</small>
				<h1>{s.name}</h1>
				<p>{s.goal}</p>
				{guide && (
					<Link from="/" href={guidePath(guide)}>
						Ôn kiến thức · {guide.title}
					</Link>
				)}
				<p>
					{s.questions.length} câu · Thi thử {s.minutes} phút · Không thay đổi
					Rating
				</p>
				{student(user) ? (
					<div className="cluster">
						<Button asChild variant="platform">
							<Link from="/" className="primary" href={`/practice/run/${s.id}`}>
								Luyện từng câu
							</Link>
						</Button>
						<Button
							variant="platform"
							type="button"
							className="secondary"
							disabled={command.isPending}
							onClick={() => {
								if (confirm(`Bắt đầu thi thử trong ${s.minutes} phút?`))
									command.mutate(
										{ url: `/exams/mock-${s.id}/start` },
										{
											onSuccess: () =>
												navigate({
													to: '/exam/$id',
													params: { id: 'mock-' + s.id },
												}),
										},
									)
							}}
						>
							Thi thử
						</Button>
						<Button
							variant="platform"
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
						</Button>
						<Link
							from="/"
							href={`/posts/new?kind=discussion&subject=${s.subject}&set=${encodeURIComponent(s.id)}`}
						>
							<MessagesSquare className="icon-default" />
							Rủ bạn học cùng
						</Link>
						{command.error && <p role="alert">{command.error.message}</p>}
					</div>
				) : (
					!user && (
						<Button asChild variant="platform">
							<Link from="/" className="primary" href={login(`/sets/${s.id}`)}>
								Đăng nhập để luyện
							</Link>
						</Button>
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
	const graded = items.filter((item) => item.kind !== 'essay').length
	if (!q)
		return (
			<section className="surface stack study-focus">
				<h1>{!items.length ? 'Bạn đã xử lý hết câu sai' : 'Hoàn thành'}</h1>
				{graded > 0 && (
					<p className="result-score">
						Đúng {count}/{graded} câu tự chấm
					</p>
				)}
				{items.length > graded && (
					<p>{items.length - graded} câu tự luận tự đối chiếu với lời giải.</p>
				)}
				<div className="cluster">
					<Button asChild variant="platform">
						<Link from="/" className="primary" href={back}>
							{back === '/practice' ? 'Về thư viện' : 'Về lộ trình'}
						</Link>
					</Button>
					{graded > count && (
						<Button asChild variant="platform">
							<Link className="secondary" to="/practice/run/mistakes">
								Luyện câu sai
							</Link>
						</Button>
					)}
				</div>
			</section>
		)
	return (
		<div className="stack study-focus">
			<Link from="/" href={back}>
				<ArrowLeft className="icon-default" />{' '}
				{back === '/practice' ? 'Ôn luyện' : 'Lộ trình'}
			</Link>
			<section className="surface stack">
				<div className="page-heading">
					<h1>{id === 'daily' ? 'Thử thách hôm nay' : subjects[q.subject]}</h1>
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
	const client = useQueryClient()
	const check = useMutation({
		onSuccess: () => invalidateProgress(client),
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
			{hint && !f && <p className="study-hint">{q.hint}</p>}
			{check.error && (
				<p role="alert">Chưa kiểm tra được câu trả lời. Hãy thử lại.</p>
			)}
			{f && (
				<section className="stack" role="status">
					{done ? (
						<>
							<strong className="cluster">
								<CheckCircle />
								{f.correct ? `Chính xác! +${f.xp} XP` : 'Tự đối chiếu lời giải'}
							</strong>
							<p className="study-text">{f.solution}</p>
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
					<Button
						variant="platform"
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
					</Button>
				)}
				{q.hint && !f && (
					<Button
						variant="platform"
						type="button"
						className="secondary cluster"
						onClick={() => toggle(!hint)}
					>
						<Lightbulb className="icon-default" />
						{hint ? 'Ẩn' : 'Xem'} gợi ý
					</Button>
				)}
				{f && (!daily || done) && (
					<Button
						variant="platform"
						type="button"
						className={done ? 'primary' : 'secondary'}
						onClick={() => next(f.correct)}
					>
						{last ? 'Kết thúc' : 'Câu tiếp'}
					</Button>
				)}
			</div>
		</>
	)
}
