import { Button } from '@/components/ui/button'
import {
	FormSelect,
	SelectItem,
	Select as UISelect,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { ReviewDecision } from '../component/ReviewDecision'
import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type {
	ExamAppeal,
	ExamAppeals,
	ExamBoard,
	ExamGrade,
	ExamReview,
	SubmissionAppeal,
} from '@/generated/model'
import { Answer, Load, Select } from '../component/controls'
import {
	invalidateProgress,
	validNumber,
	format,
	useCommand,
	useLoad,
	useNow,
	type Viewer,
} from '../lib/shared'

export function Results({
	id,
	user,
	manage = false,
}: {
	id: string
	user: Viewer
	manage?: boolean
}) {
	const url = manage ? `/manage/contests/${id}/grade` : `/results/${id}`
	const query = useLoad<ExamBoard>(url, user)
	return (
		<Load query={query}>
			{(b) => (
				<div className={manage ? 'stack' : 'stack study-focus'}>
					<Link
						from="/"
						href={
							manage
								? '/manage/contests'
								: id.startsWith('mock-')
									? `/sets/${id.slice(5)}`
									: `/contests/${id}`
						}
					>
						<ArrowLeft className="icon-default" /> Quay lại
					</Link>
					<h1>{b.name}</h1>
					{manage ? (
						<Grading board={b} id={id} />
					) : (
						<Result board={b} id={id} />
					)}
				</div>
			)}
		</Load>
	)
}
function Result({ board: b, id }: { board: ExamBoard; id: string }) {
	const [retry, start] = useState(false)
	const v = b.mine
	const mock = id.startsWith('mock-')
	const client = useQueryClient()
	useEffect(() => {
		if (b.published && v?.submitted) invalidateProgress(client)
	}, [client, b.published, v?.submitted])
	if (!b.published)
		return (
			<section className="surface stack">
				<h2>{v?.pending ? 'Chờ chấm tự luận' : 'Đã nhận bài'}</h2>
				{v && (
					<>
						<strong>Mã bài {v.attempt}</strong>
						<p>
							Nộp lúc {format(v.submitted)} · Đã trả lời {v.answered} câu
						</p>
					</>
				)}
			</section>
		)
	const wrong = b.questions.filter(
		(q) =>
			q.kind !== 'essay' &&
			q.answer &&
			v?.marks?.some((m) => m.id === q.id && m.score === 0),
	)
	if (retry && wrong.length)
		return <Retry questions={wrong} exit={() => start(false)} />
	return (
		<>
			{v && (
				<section className="surface stack">
					<h2 className="result-score">
						{v.score}/{b.total} điểm
					</h2>
					{mock ? (
						<p>Thi thử · Không tính điểm tự luận và Rating.</p>
					) : (
						<>
							<p>
								Hạng {v.rank}/{b.entries.length}{' '}
								{v.prize && `· Giải ${v.prize}`}
							</p>
							<strong>
								Rating {v.before} → {v.after}
							</strong>
							<p>
								{!b.rated
									? 'Cuộc thi không tính Rating'
									: b.entries.length < 2
										? 'Cần ít nhất hai bài hợp lệ để tính Rating'
										: 'Rating được tính từ điểm thi so với từng đối thủ và Rating trước thi.'}
							</p>
						</>
					)}
					{wrong.length > 0 && (
						<>
							<p>
								Cần ôn · {[...new Set(wrong.map((q) => q.topic))].join(', ')}
							</p>
							<Button
								variant="platform"
								type="button"
								className="primary"
								onClick={() => start(true)}
							>
								Luyện lại câu sai ({wrong.length})
							</Button>
						</>
					)}
				</section>
			)}
			{!mock && (
				<section className="surface stack">
					<h2>Bảng kết quả</h2>
					{!b.entries.length && <p>Không có bài nộp.</p>}
					{b.entries.map((entry) => (
						<div key={entry.userId} className="cluster">
							<strong>#{entry.rank}</strong>
							<Link from="/" href={`/users/${entry.userId}`}>
								{entry.name}
							</Link>
							{entry.score} điểm {entry.prize && `· Giải ${entry.prize}`}
						</div>
					))}
				</section>
			)}
			{v && (
				<>
					<Review board={b} entry={v} />
					<div className="page-heading">
						<Link to="/practice">Về thư viện ôn luyện</Link>
						<Link to="/contests">Xem lịch thi</Link>
					</div>
					{!mock && <AppealForm board={b} id={id} />}
				</>
			)}
		</>
	)
}
function Retry({
	questions,
	exit,
}: {
	questions: ExamBoard['questions']
	exit: () => void
}) {
	const [index, next] = useState(0)
	const [answer, write] = useState('')
	const [checked, check] = useState(false)
	const q = questions[index]
	const numeric = q.kind === 'number'
	const correct = numeric
		? Math.abs(
				Number(answer.replace(',', '.')) - Number(q.answer?.replace(',', '.')),
			) <= (q.tolerance ?? 0)
		: answer === q.answer
	return (
		<section className="surface stack">
			<strong>
				Luyện lại · Câu {index + 1}/{questions.length}
			</strong>
			<p>Chỉ tự kiểm tra, không thay đổi điểm thi hay XP.</p>
			<Answer
				q={q}
				value={answer}
				change={(v) => {
					write(v)
					check(false)
				}}
			/>
			{checked && (
				<div role="status">
					<strong>{correct ? 'Chính xác!' : 'Chưa đúng. Hãy thử lại.'}</strong>
					{correct && <p>{q.solution}</p>}
				</div>
			)}
			<div className="cluster">
				<Button
					variant="platform"
					type="button"
					className="primary"
					disabled={!answer.trim() || (numeric && !validNumber(answer))}
					onClick={() => check(true)}
				>
					Kiểm tra
				</Button>
				{index + 1 < questions.length && (
					<Button
						variant="platform"
						type="button"
						className="secondary"
						onClick={() => {
							write('')
							check(false)
							next(index + 1)
						}}
					>
						Câu tiếp
					</Button>
				)}
				<Button variant="platform" type="button" onClick={exit}>
					Về kết quả
				</Button>
			</div>
		</section>
	)
}
function Review({ board, entry }: { board: ExamBoard; entry: ExamReview }) {
	return board.questions.map((q, i) => {
		const mark = entry.marks?.find((m) => m.id === q.id)
		const answer = entry.answers?.find((a) => a.id === q.id)?.value
		return (
			<article className="surface stack" key={q.id}>
				<strong>
					Câu {i + 1} ·{' '}
					{mark?.score == null ? 'Tự luận' : `${mark.score}/${q.points} điểm`}
				</strong>
				<h3>{q.text}</h3>
				{q.options.map((o) => (
					<p key={o.code}>
						{o.code}. {o.text}
					</p>
				))}
				<p className="study-text">Bài làm · {answer || 'Trống'}</p>
				<p>{q.kind === 'essay' ? q.rubric : `Đáp án · ${q.answer}`}</p>
				<p className="study-text">{q.solution}</p>
				{mark?.comment && <p>Nhận xét · {mark.comment}</p>}
			</article>
		)
	})
}
function AppealForm({ board, id }: { board: ExamBoard; id: string }) {
	const command = useCommand()
	const { control, register, handleSubmit, reset } = useForm<SubmissionAppeal>({
		defaultValues: { question: board.questions[0]?.id ?? '' },
	})
	return (
		<form
			className="surface stack"
			onSubmit={handleSubmit((body) =>
				command.mutate(
					{ url: `/results/${id}/appeals`, body },
					{ onSuccess: () => reset() },
				),
			)}
		>
			<h2>Gửi khiếu nại</h2>
			<FormSelect aria-label="Câu khiếu nại" control={control} name="question">
				{board.questions.map((q, i) => (
					<SelectItem value={q.id} key={q.id}>
						Câu {i + 1}
					</SelectItem>
				))}
			</FormSelect>
			<label>
				Lý do
				<Textarea platform required maxLength={3000} {...register('reason')} />
			</label>
			<Button
				variant="platform"
				type="submit"
				disabled={command.isPending}
				className="secondary"
			>
				Gửi khiếu nại
			</Button>
			{command.isSuccess && (
				<Link to="/notifications">Theo dõi phản hồi trong thông báo</Link>
			)}
		</form>
	)
}
export function Appeals({ admin }: { admin: boolean }) {
	const query = useLoad<ExamAppeals>('/manage/appeals')
	return (
		<div className="stack">
			<h1>Khiếu nại bài thi</h1>
			<Load query={query}>
				{({ appeals }) =>
					appeals.length ? (
						appeals.map((a) => (
							<AppealCard key={a.id} appeal={a} admin={admin} />
						))
					) : (
						<p>Không có khiếu nại chờ xử lý.</p>
					)
				}
			</Load>
		</div>
	)
}
function AppealCard({
	appeal: a,
	admin,
}: {
	appeal: ExamAppeal
	admin: boolean
}) {
	const [mode, choose] = useState<'refer' | 'respond'>()
	return (
		<article className="surface stack">
			<h2>{a.name}</h2>
			<p>
				{a.student} · Mã bài {a.attempt}
			</p>
			<p>{a.question}</p>
			<p>Bài làm của sinh viên — {a.answer || 'Bỏ trống'}</p>
			<p>Nhận xét — {a.comment || 'Chưa có'}</p>
			<p>Lý do khiếu nại — {a.reason}</p>
			{a.referral && <p>Ghi chú quản trị — {a.referral}</p>}
			{mode ? (
				<ReviewDecision
					id={a.id}
					action={mode}
					cancel={() => choose(undefined)}
				/>
			) : (
				<div className="cluster">
					{admin && !a.referral && (
						<Button
							variant="platform"
							type="button"
							className="secondary"
							onClick={() => choose('refer')}
						>
							Chuyển giảng viên xem lại
						</Button>
					)}
					<Button
						variant="platform"
						className="primary"
						type="button"
						onClick={() => choose('respond')}
					>
						Phản hồi
					</Button>
				</div>
			)}
		</article>
	)
}

function Grading({ board: b, id }: { board: ExamBoard; id: string }) {
	const [filter, change] = useState('')
	const [selected, choose] = useState('')
	const now = useNow(b.now)
	const command = useCommand()
	const list = b.entries.filter(
		(v) => !filter || (filter === 'Chờ chấm') === v.pending,
	)
	const entry = list.find((v) => v.attempt === selected) ?? list[0]
	const next = list[list.indexOf(entry) + 1]
	const pending = b.entries.filter((v) => v.pending).length
	const blocked = now < Date.parse(b.close) || !!pending || b.published
	return (
		<>
			<section className="surface stack">
				<h2>
					{b.entries.length} bài · {pending} chờ chấm
				</h2>
				<p>Đóng đề lúc {format(b.close)}</p>
				<Button
					variant="platform"
					className="primary"
					type="button"
					disabled={blocked || command.isPending}
					onClick={() => {
						if (confirm(`Công bố kết quả và cập nhật ${b.entries.length} bài?`))
							command.mutate({
								url: `/manage/contests/${id}/publish`,
								body: { count: b.entries.length },
								key: `publish-${id}`,
							})
					}}
				>
					{b.published ? 'Đã công bố' : 'Công bố kết quả'}
				</Button>
				<div className="cluster">
					<Select
						label="Trạng thái"
						options={['Chờ chấm', 'Đã chấm']}
						all="Tất cả"
						value={filter}
						change={change}
					/>
					{entry && (
						<UISelect
							aria-label="Chọn bài"
							value={entry.attempt}
							onValueChange={(value) => choose(value)}
						>
							{list.map((v) => (
								<SelectItem key={v.attempt} value={v.attempt}>
									{v.name} · {v.attempt}
								</SelectItem>
							))}
						</UISelect>
					)}
				</div>
			</section>
			{entry ? (
				<>
					<Review board={b} entry={entry} />
					{!b.published && (
						<GradeForm
							key={entry.attempt}
							entry={entry}
							b={b}
							id={id}
							next={() => choose(next?.attempt ?? '')}
						/>
					)}
				</>
			) : (
				<p>Không có bài phù hợp.</p>
			)}
		</>
	)
}
function GradeForm({
	b,
	id,
	entry,
	next,
}: {
	b: ExamBoard
	id: string
	entry: ExamReview
	next: () => void
}) {
	const command = useCommand()
	const essays = b.questions.filter((q) => q.kind === 'essay')
	const { control, register, handleSubmit, watch } = useForm<ExamGrade>({
		defaultValues: {
			attempt: entry.attempt,
			prize: entry.prize || '',
			marks: essays.map(
				(q) =>
					entry.marks?.find((m) => m.id === q.id) ?? { id: q.id, comment: '' },
			),
		},
	})
	return (
		<form
			className="surface stack"
			onSubmit={handleSubmit((body) =>
				command.mutate(
					{ url: `/manage/contests/${id}/grade`, body },
					{ onSuccess: next },
				),
			)}
		>
			<h2>Chấm bài · {entry.name}</h2>
			{essays.map((q, i) => (
				<section key={q.id} className="stack">
					<label>
						Điểm câu {b.questions.indexOf(q) + 1} (tối đa {q.points})
						<Input
							platform
							type="number"
							required
							step=".01"
							min={0}
							max={q.points}
							{...register(`marks.${i}.score`, { valueAsNumber: true })}
						/>
					</label>
					<label>
						Nhận xét khi trừ điểm
						<Textarea
							platform
							maxLength={5000}
							required={(watch(`marks.${i}.score`) ?? 0) < (q.points ?? 0)}
							{...register(`marks.${i}.comment`)}
						/>
					</label>
				</section>
			))}
			<label>
				Giải chính thức
				<FormSelect control={control} name="prize">
					<SelectItem value="">Không trao giải</SelectItem>
					{['Nhất', 'Nhì', 'Ba', 'Khuyến khích'].map((s) => (
						<SelectItem key={s}>{s}</SelectItem>
					))}
				</FormSelect>
			</label>
			<Button
				variant="platform"
				className="primary"
				type="submit"
				disabled={command.isPending}
			>
				Lưu và chuyển bài kế
			</Button>
		</form>
	)
}
