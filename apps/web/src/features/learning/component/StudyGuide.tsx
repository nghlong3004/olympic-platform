import { Select, SelectItem } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StudyPDF } from './StudyPDF'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Copy, Download, Lightbulb } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import {
	type Guide,
	guidePath,
	pdfPath,
	proceedings,
} from '@/features/materials'
import type { PracticeCatalog, PracticeSummary } from '@/generated/model'
import { progress } from '../lib/roadmap'
import { student, subjects, useLoad, type Viewer } from '../lib/shared'
import { useBookmarks } from '../lib/guides'
import { Formula, SaveGuide } from './GuideShelf'

function Prepare({
	guide,
	sets,
	initial,
}: {
	guide: Guide
	sets: PracticeSummary[]
	initial?: PracticeSummary
}) {
	const [selection, choose] = useState<string>()
	const [manual, show] = useState(false)
	const selected = sets.find((s) => s.id === (selection ?? initial?.id))
	const url = new URL(guidePath(guide, selected?.id ?? ''), location.origin)
		.href
	async function copy() {
		try {
			await navigator.clipboard.writeText(url)
			toast.success('Đã sao chép liên kết. Dán vào nhóm lớp để chia sẻ.')
		} catch {
			show(true)
		}
	}
	return (
		<aside className="surface stack guide-prep">
			<h2>Chuẩn bị cho lớp</h2>
			<label>
				Bộ đề đi kèm
				<Select
					value={selected?.id ?? ''}
					onValueChange={(value) => choose(value)}
				>
					<SelectItem value="">Chỉ gửi chuyên đề</SelectItem>
					{sets.map((s) => (
						<SelectItem value={s.id} key={s.id}>
							{s.name}
						</SelectItem>
					))}
				</Select>
			</label>
			<Button
				variant="platform"
				type="button"
				className="primary"
				onClick={copy}
			>
				<Copy className="icon-small" />
				Sao chép liên kết cho lớp
			</Button>
			{manual && (
				<label>
					Sao chép thủ công
					<Input
						platform
						readOnly
						value={url}
						onFocus={(e) => e.target.select()}
					/>
				</label>
			)}
			<small>
				Liên kết cho phép tự luyện và xem lời giải. Để phát trên lớp, dùng phiếu
				không kèm đáp án.
			</small>
			<Button asChild variant="platform">
				<a download className="secondary" href={pdfPath(guide, true)}>
					<Download className="icon-small" />
					Tải phiếu không đáp án
				</a>
			</Button>
			<div className="guide-author">
				<Link from="/" href={'/manage/contests?create=set&guide=' + guide.id}>
					Soạn bộ đề theo chuyên đề <ArrowRight className="icon-small" />
				</Link>
				<Link
					from="/"
					href={'/manage/contests?create=questions&guide=' + guide.id}
				>
					Tạo câu hỏi hoặc nhập PDF
				</Link>
			</div>
		</aside>
	)
}

function PracticeNext({
	guide,
	set,
	user,
}: {
	guide: Guide
	set?: PracticeSummary
	user: Viewer
}) {
	if (!set)
		return (
			<Button asChild variant="platform">
				<Link
					className="secondary"
					from="/"
					href={'/practice?subject=' + guide.subject}
				>
					Xem bộ đề {subjects[guide.subject]}
					<ArrowRight className="icon-small" />
				</Link>
			</Button>
		)
	const { correct, total } = progress(set.questions)
	const resume = student(user) && correct > 0 && correct < total
	const path = student(user)
		? '/practice/run/' + set.id + (resume ? '?resume=1' : '')
		: '/sets/' + set.id
	return (
		<section className="surface guide-next">
			<div>
				<small>
					Bộ đề đi kèm · {set.questions.length} câu
					{student(user) &&
						total > 0 &&
						' · Đã đúng ' + correct + '/' + total + ' câu tự chấm'}
				</small>
				<h3>
					<Link from="/" href={'/sets/' + set.id}>
						{set.name}
					</Link>
				</h3>
			</div>
			<Button asChild variant="platform">
				<Link from="/" href={path} className="primary">
					{resume ? 'Học tiếp' : student(user) ? 'Luyện từng câu' : 'Xem bộ đề'}
					<ArrowRight className="icon-small" />
				</Link>
			</Button>
		</section>
	)
}

function Checkpoint({
	guide,
	heading,
}: {
	guide: Guide
	heading: React.RefObject<HTMLHeadingElement | null>
}) {
	const [answers, setAnswers] = useState<number[]>([])
	const [index, move] = useState(0)
	const [hint, toggle] = useState(false)

	const items = guide.questions
	const question = items[index]
	const answer = answers[index]
	const correct = question?.correct === answer
	const score = answers.filter((a, i) => items[i].correct === a).length
	function go(next: number) {
		toggle(false)
		if (!next) setAnswers([])
		move(next)
		heading.current?.focus({ preventScroll: true })
		heading.current?.scrollIntoView({ block: 'start' })
	}
	return (
		<section className="surface stack guide-check">
			<h2 tabIndex={-1} ref={heading}>
				{question
					? 'Tự luyện · Câu ' + (index + 1) + '/' + items.length
					: 'Bạn đã trả lời đúng ' + score + '/' + items.length + ' câu'}
			</h2>
			<progress
				aria-label="Tiến độ tự luyện"
				max={items.length}
				value={answers.length}
			/>
			{question ? (
				<>
					<p>{question.question}</p>
					<div className="guide-options">
						{question.answers.map((a, i) => (
							<Button
								variant="platform"
								key={a}
								type="button"
								className="secondary"
								aria-pressed={answer === i}
								disabled={answer !== undefined}
								data-answer={
									answer === undefined
										? undefined
										: i === question.correct
											? 'right'
											: answer === i
												? 'wrong'
												: undefined
								}
								onClick={() => setAnswers([...answers, i])}
							>
								{'ABC'[i]}. {a}
							</Button>
						))}
					</div>
					{answer === undefined ? (
						<>
							<Button
								variant="platform"
								type="button"
								className="secondary"
								aria-expanded={hint}
								onClick={() => toggle(!hint)}
							>
								<Lightbulb className="icon-small" />
								{hint ? 'Ẩn' : 'Xem'} gợi ý
							</Button>
							{hint && <p>{question.hint}</p>}
						</>
					) : (
						<>
							<div role="status">
								<strong>
									{correct
										? 'Chính xác!'
										: 'Đáp án đúng là ' +
											'ABC'[question.correct] +
											'. ' +
											question.answers[question.correct] +
											'.'}
								</strong>{' '}
								{question.solution}
							</div>
							<Button
								variant="platform"
								className="primary"
								type="button"
								onClick={() => go(index + 1)}
							>
								{index === items.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'}
								<ArrowRight className="icon-small" />
							</Button>
						</>
					)}
					<small>
						Phỏng theo{' '}
						<a
							target="_blank"
							rel="noreferrer"
							href={proceedings + '#page=' + question.page}
						>
							Olympic 2024 · {question.source} · trang {question.page}
						</a>
					</small>
				</>
			) : (
				<>
					{answers.map(
						(a, i) =>
							a !== items[i].correct && (
								<div key={items[i].question}>
									<strong>
										Câu {i + 1}. {items[i].question}
									</strong>
									<p>{items[i].solution}</p>
								</div>
							),
					)}
					<Button
						variant="platform"
						className="secondary"
						type="button"
						onClick={() => go(0)}
					>
						Làm lại
					</Button>
				</>
			)}
			<small>
				Phần tự luyện không tính XP và không lưu điểm vào tài khoản.
			</small>
		</section>
	)
}

export function StudyGuide({
	guide,
	setId,
	user,
}: {
	guide: Guide
	setId: string | null
	user: Viewer
}) {
	const practice = useRef<HTMLHeadingElement>(null)
	const teacher = user?.role === 'lecturer'
	const bookmarks = useBookmarks(user)
	const catalog = useLoad<PracticeCatalog>('/practice/catalog', user)
	const sets =
		catalog.data?.sets.filter((s) => s.subject === guide.subject) ?? []
	const set = sets.find((s) => s.id === (setId ?? guide.setId))
	const sharedSet = Boolean(setId && set)
	const next = !teacher && setId !== '' && (!catalog.isFetching || set) && (
		<PracticeNext guide={guide} set={set} user={user} />
	)
	return (
		<div className="stack guide-reader">
			<div className="guide-links">
				<Link from="/" href={'/practice?view=notes&subject=' + guide.subject}>
					<ArrowLeft className="icon-small" />
					Kho tài liệu
				</Link>
				{teacher && <Link to="/manage/contests">Khu giảng dạy</Link>}
				{student(user) && <SaveGuide guide={guide} bookmarks={bookmarks} />}
			</div>
			<header className="guide-header">
				<small>
					{subjects[guide.subject]} · {guide.questions.length} câu tự luyện
				</small>
				<h1>{guide.title}</h1>
				<p>{guide.goal}</p>
				<div className="cluster">
					{!teacher && (
						<Button
							variant="platform"
							type="button"
							className="primary"
							onClick={() => {
								practice.current?.focus({ preventScroll: true })
								practice.current?.scrollIntoView({ block: 'start' })
							}}
						>
							Tự luyện
						</Button>
					)}
					<StudyPDF path={pdfPath(guide)} title={guide.title} />
				</div>
			</header>
			{setId && !set && !catalog.isFetching && (
				<p role="status">
					Chưa tìm thấy bộ đề đi kèm cho môn này. Bạn vẫn có thể đọc và tự
					luyện.
				</p>
			)}
			{sharedSet && next}
			<div className={teacher ? 'guide-columns' : 'stack'}>
				{teacher && <Prepare guide={guide} sets={sets} initial={set} />}
				<div className="stack">
					<article className="surface stack guide-text">
						<Formula guide={guide} />
						<h2>Kiến thức cần nhớ</h2>
						{guide.method.map((line) => (
							<p key={line}>{line}</p>
						))}
						<h2>Ví dụ có lời giải</h2>
						<strong>{guide.example}</strong>
						<ol>
							{guide.steps.map((step) => (
								<li key={step}>{step}</li>
							))}
						</ol>
						<aside>
							<strong>Lỗi thường gặp</strong>
							<p>{guide.pitfall}</p>
						</aside>
					</article>
					<Checkpoint guide={guide} heading={practice} />
					{!sharedSet && next}
				</div>
			</div>
		</div>
	)
}
