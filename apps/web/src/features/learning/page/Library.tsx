import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Link, useLocation, useRouter } from '@tanstack/react-router'
import {
	ArrowLeft,
	ArrowRight,
	Bookmark,
	BookOpen,
	CircleCheck,
	Clock,
	LibraryBig,
	Plus,
	Search,
	ScanText,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import type {
	FeedPost,
	PracticeSummary,
	LearningQuestion,
} from '@/generated/model'
import { Load, Select } from '../component/controls'
import { guides, guidePath } from '@/features/materials'
import { StudyPDF } from '../component/StudyPDF'
import { matchPapers, useBookmarks, matchGuides } from '../lib/guides'
import { GuideShelf } from '../component/GuideShelf'
import { QuestionForm } from '../component/QuestionForm'
import { filterMistakes, progress, roadmap } from '../lib/roadmap'
import {
	login,
	student,
	subjects,
	useCommand,
	useLoad,
	type Viewer,
} from '../lib/shared'

const views = [
	['sets', 'Bộ đề'],
	['notes', 'Tài liệu'],
	['roadmap', 'Lộ trình'],
	['mistakes', 'Câu sai'],
] as const

export function Library({
	data,
	user,
}: {
	data: { sets: PracticeSummary[]; mistakes: LearningQuestion[] }
	user: Viewer
}) {
	const { searchStr } = useLocation()
	const { history } = useRouter()
	const params = new URLSearchParams(searchStr)
	const view = views.find(([key]) => key === params.get('view'))?.[0] ?? 'sets'
	const planned = view === 'roadmap'
	const notes = view === 'notes'
	const mistakes = view === 'mistakes'
	const selected = params.get('subject') || ''
	const subject = Object.hasOwn(subjects, selected)
		? selected
		: planned
			? 'ALG'
			: ''
	const saved = !mistakes && student(user) && params.get('saved') === '1'
	const [form, show] = useState(false)
	const term = params.get('q') ?? ''
	const topic = params.get('topic') ?? ''
	const query = term.trim().toLocaleLowerCase('vi')
	function url(changes: Record<string, string>) {
		const next = new URLSearchParams(params)
		next.delete('page')
		next.delete('guide')
		next.delete('set')
		for (const [key, value] of Object.entries(changes)) {
			if (value) next.set(key, value)
			else next.delete(key)
		}
		return '/practice?' + next
	}
	const matches = (s: { subject: string }) => !subject || s.subject === subject
	const sets =
		notes || mistakes
			? []
			: data.sets.filter((s) => matches(s) && (!saved || s.saved))
	const wrong = mistakes ? data.mistakes.filter(matches) : []
	const topics = [...new Set((mistakes ? wrong : sets).map((s) => s.topic))]
	const current = topics.includes(topic) ? topic : ''
	function match(t: string, text: string) {
		return (
			(!current || current === t) &&
			text.toLocaleLowerCase('vi').includes(query)
		)
	}
	const shown =
		planned || (!query && !current)
			? sets
			: sets.filter((s) =>
					match(s.topic, [s.name, s.goal, s.topic, s.source].join(' ')),
				)
	const retry = filterMistakes(wrong, '', current, query)
	const retryParams = new URLSearchParams({
		subject,
		topic: current,
		search: query,
	})
	return (
		<div className="stack library">
			<header className="page-heading">
				<h1>
					{params.get('view') === 'mock' ? 'Chọn bộ đề thi thử' : 'Ôn luyện'}
				</h1>
				<div className="cluster">
					{user?.role === 'lecturer' && (
						<Link to="/manage/contests">
							<ArrowLeft className="icon-small" />
							Khu giảng dạy
						</Link>
					)}
					<Button asChild variant="platform">
						<Link className="secondary" to="/documents">
							<ScanText className="icon-small" />
							Đọc PDF và ảnh
						</Link>
					</Button>
					{!notes && student(user) && !form && (
						<Button
							variant="platform"
							className="secondary"
							type="button"
							onClick={() => show(true)}
						>
							<Plus className="icon-small" />
							Đóng góp câu hỏi
						</Button>
					)}
				</div>
			</header>
			{params.get('view') === 'mock' && (
				<p>
					Chọn bộ đề rồi nhấn “Thi thử” để bắt đầu tính giờ. Kết quả không ảnh
					hưởng đến Rating.
				</p>
			)}
			{form && <QuestionForm done={() => show(false)} contribution />}
			<nav className="view-tabs" aria-label="Ôn luyện">
				{views
					.filter(([key]) => !user || student(user) || key !== 'mistakes')
					.map(([key, label]) => (
						<Link
							activeOptions={{ exact: true }}
							from="/"
							key={key}
							href={url({
								view: key,
								subject: selected,
								saved: '',
								q: '',
								topic: '',
							})}
							aria-current={view === key ? 'page' : undefined}
						>
							{label}
						</Link>
					))}
			</nav>
			<div className="surface study-tools cluster" data-view={view}>
				{!planned && (
					<div className="study-search">
						<Search className="icon-default" />
						<Input
							platform
							type="search"
							aria-label="Tìm kiếm"
							placeholder={
								notes ? 'Tìm tài liệu' : mistakes ? 'Tìm câu sai' : 'Tìm bộ đề…'
							}
							value={term}
							onChange={(e) => {
								history.replace(url({ q: e.target.value }))
							}}
						/>
					</div>
				)}
				<Select
					label="Môn học"
					value={subject}
					options={subjects}
					all={planned ? undefined : 'Mọi môn'}
					change={(v) => {
						history.replace(url({ subject: v, topic: '' }))
					}}
				/>
				{!planned && !notes && (
					<Select
						label="Chuyên đề"
						value={current}
						options={topics}
						all="Mọi chuyên đề"
						change={(value) => history.replace(url({ topic: value }))}
					/>
				)}
				{student(user) && !mistakes && (
					<Button
						variant="platform"
						type="button"
						className="secondary"
						aria-pressed={saved}
						onClick={() => history.replace(url({ saved: saved ? '' : '1' }))}
					>
						<Bookmark
							className="icon-small"
							fill={saved ? 'currentColor' : 'none'}
						/>
						{planned ? 'Chỉ bộ đề đã lưu' : 'Đã lưu'}
					</Button>
				)}
			</div>
			{(term || current || (subject && !planned) || saved) && (
				<div className="page-heading">
					<small role="status">
						{notes
							? 'Tài liệu đã lọc'
							: mistakes
								? retry.length + ' câu sai'
								: shown.length + ' bộ đề'}
					</small>
					<Button
						variant="platform"
						className="secondary"
						type="button"
						onClick={() =>
							history.replace(url({ q: '', topic: '', subject: '', saved: '' }))
						}
					>
						Xóa bộ lọc
					</Button>
				</div>
			)}
			{view === 'sets' &&
				!saved &&
				!query &&
				!current &&
				guides.some(matches) && (
					<Link
						from="/"
						href={url({ view: 'notes' })}
						className="surface guide-entry"
					>
						<BookOpen className="icon-large" />
						<span>
							<strong>Tài liệu ôn tập</strong>
							<small>
								{guides.filter(matches).length} chuyên đề · Ví dụ, bài tập và
								PDF
							</small>
						</span>
						<ArrowRight className="icon-default" />
					</Link>
				)}
			{notes ? (
				<Notes
					key={user?.id}
					user={user}
					subject={subject}
					saved={saved}
					term={query}
					page={Math.max(
						0,
						Number.parseInt(params.get('page') || '0', 10) || 0,
					)}
				/>
			) : mistakes ? (
				<section className="surface stack">
					<h2>Sổ câu sai</h2>
					{!student(user) ? (
						!user ? (
							<Link from="/" href={login('/practice?view=mistakes')}>
								Đăng nhập để xem câu sai
							</Link>
						) : (
							<p>Dành cho sinh viên.</p>
						)
					) : retry.length ? (
						<>
							{retry.map((q) => (
								<div key={q.id}>
									<small>
										{subjects[q.subject]} · {q.topic}
									</small>
									{q.text}
								</div>
							))}
							<Button asChild variant="platform">
								<Link
									from="/"
									className="primary"
									href={'/practice/run/mistakes?' + retryParams}
								>
									Luyện lại {retry.length} câu
								</Link>
							</Button>
						</>
					) : (
						<p>
							{data.mistakes.length
								? 'Không có câu sai phù hợp.'
								: 'Bạn đã xử lý hết câu sai.'}
						</p>
					)}
				</section>
			) : !shown.length ? (
				<EmptyState
					icon={LibraryBig}
					action={
						!data.sets.length && user?.role === 'lecturer' ? (
							<Link from="/" href="/manage/contests?create=questions">
								Mở ngân hàng câu hỏi <ArrowRight className="icon-default" />
							</Link>
						) : !data.sets.length && !user ? (
							<Link to="/" hash="kham-pha">
								Thử giải câu mẫu <ArrowRight className="icon-default" />
							</Link>
						) : !data.sets.length ? (
							<Link from="/" href="/practice?view=notes">
								Xem tài liệu ôn tập <ArrowRight className="icon-default" />
							</Link>
						) : (
							<Link to="/practice">
								Xem tất cả bộ đề <ArrowRight className="icon-default" />
							</Link>
						)
					}
				>
					{saved
						? 'Chưa có bộ đề đã lưu phù hợp. Chọn biểu tượng dấu trang ở bộ đề bạn muốn học.'
						: data.sets.length
							? 'Không có bộ đề phù hợp.'
							: 'Thư viện chưa có bộ đề nào.'}
				</EmptyState>
			) : planned ? (
				<Roadmap sets={shown} user={user} subject={subject} saved={saved} />
			) : (
				<div className="stack study-list">
					{shown.map((s) => (
						<SetRow key={s.id} set={s} user={user} />
					))}
				</div>
			)}
		</div>
	)
}

function SetRow({ set: s, user }: { set: PracticeSummary; user: Viewer }) {
	const save = useCommand()
	const guide = guides.find((g) => g.setId === s.id)
	const { correct, total } = progress(s.questions)
	return (
		<article className="surface set-row">
			<div className="book-cover" data-subject={s.subject} aria-hidden="true">
				{s.subject === 'ALG' ? '[ A ]' : s.subject === 'CAL' ? '∫' : 'Aa'}
			</div>
			<div className="set-copy">
				<small>
					{subjects[s.subject]} · {s.topic}
				</small>
				<h2>
					<Link from="/" href={'/sets/' + s.id}>
						{s.name}
					</Link>
				</h2>
				<p>{s.goal}</p>
				<div className="cluster muted">
					<BookOpen className="icon-small" />
					{s.questions.length} câu <Clock className="icon-small" />
					{s.minutes} phút {s.source && <span>· {s.source}</span>}
				</div>
			</div>
			<div className="set-action stack">
				{guide && (
					<Link from="/" href={guidePath(guide)}>
						Đọc chuyên đề
					</Link>
				)}
				{student(user) && total > 0 && (
					<div>
						<small>
							Đúng {correct}/{total} câu tự chấm
						</small>
						<progress value={correct} max={total} aria-label="Tiến độ" />
					</div>
				)}
				<div className="cluster">
					<Button asChild variant="platform">
						<Link from="/" href={'/sets/' + s.id} className="secondary">
							Xem bộ đề <ArrowRight className="icon-small" />
						</Link>
					</Button>
					{student(user) && (
						<Button
							variant="platform"
							type="button"
							className="icon-button"
							disabled={save.isPending}
							aria-label={(s.saved ? 'Bỏ lưu ' : 'Lưu ') + s.name}
							aria-pressed={s.saved}
							onClick={() =>
								save.mutate({ url: '/sets/' + s.id, body: { saved: !s.saved } })
							}
						>
							<Bookmark
								className="icon-default"
								fill={s.saved ? 'currentColor' : 'none'}
							/>
						</Button>
					)}
				</div>
				{save.error && <p role="alert">{save.error.message}</p>}
			</div>
		</article>
	)
}

function Roadmap({
	sets,
	user,
	subject,
	saved,
}: {
	sets: PracticeSummary[]
	user: Viewer
	subject: string
	saved: boolean
}) {
	const { topics, total, correct, essays, next } = roadmap(sets)
	const resume =
		next && `/practice/run/${next.id}?resume=1${saved ? '&saved=1' : ''}`
	return (
		<div className="split path-layout">
			<section className="surface stack">
				<h2>{subjects[subject]}</h2>
				<p>
					{topics.length} chuyên đề · {sets.length} bộ đề
				</p>
				{total > 0 && (
					<div>
						<strong>
							{correct}/{total} câu tự chấm đã đúng
						</strong>
						<progress
							max={total}
							value={correct}
							aria-label="Tiến độ lộ trình"
						/>
					</div>
				)}
				{essays > 0 && (
					<p>{essays} câu tự luận tự đối chiếu lời giải, tính riêng.</p>
				)}
				{student(user) && !saved && (
					<p>Lưu bộ đề rồi chọn “Chỉ bộ đề đã lưu” để tạo lộ trình riêng.</p>
				)}
				{!user ? (
					<Button asChild variant="platform">
						<Link
							from="/"
							className="primary"
							href={login(location.pathname + location.search)}
						>
							Đăng nhập để theo dõi
						</Link>
					</Button>
				) : (
					student(user) &&
					(resume ? (
						<Button asChild variant="platform">
							<Link from="/" className="primary" href={resume}>
								{correct ? 'Học tiếp' : 'Bắt đầu học'}{' '}
								<ArrowRight className="icon-small" />
							</Link>
						</Button>
					) : (
						total > 0 && <strong>Đã đúng tất cả câu tự chấm.</strong>
					))
				)}
			</section>
			<ol className="path-topics">
				{topics.map(([topic, group], i) => (
					<li key={topic}>
						<span aria-hidden="true">{i + 1}</span>
						<h2>{topic}</h2>
						{group.map((s) => {
							const state = progress(s.questions)
							return (
								<Link
									from="/"
									className="path-set"
									key={s.id}
									href={'/sets/' + s.id}
								>
									<div>
										<strong>{s.name}</strong>
										<p>{s.goal}</p>
										<small>
											{state.total > 0 &&
												`Đúng ${state.correct}/${state.total} câu tự chấm · `}
											{s.minutes} phút
										</small>
									</div>
									{state.total > 0 && state.total === state.correct ? (
										<CircleCheck className="icon-nav" />
									) : (
										<ArrowRight className="icon-default" />
									)}
								</Link>
							)
						})}
					</li>
				))}
			</ol>
		</div>
	)
}

function Notes({
	subject,
	saved,
	term,
	page,
	user,
}: {
	subject: string
	saved: boolean
	term: string
	page: number
	user: Viewer
}) {
	const [search, setSearch] = useState(term)
	const bookmarks = useBookmarks(user)
	const papers = page || saved ? [] : matchPapers(subject, term)
	const visible = page
		? []
		: matchGuides(subject, term).filter((g) => !saved || bookmarks.has(g))
	useEffect(() => {
		const timer = setTimeout(() => setSearch(term), 300)
		return () => clearTimeout(timer)
	}, [term])
	const args = new URLSearchParams({
		kind: 'Kinh nghiệm',
		subject,
		search,
		feed: saved ? 'saved' : 'all',
		page: String(page),
	})
	const query = useLoad<FeedPost[]>('/posts?' + args, user)
	const { history } = useRouter()
	function move(next: number) {
		const params = new URLSearchParams(location.search)
		params.set('page', String(next))
		history.push('/practice?' + params)
	}
	return (
		<section className="stack">
			{papers.length > 0 && (
				<section className="surface exam-papers">
					<header className="page-heading">
						<h2>Đề thi Olympic Toán 2026</h2>
						<small>180 phút · 2 trang mỗi đề</small>
					</header>
					<div>
						{papers.map((p) => (
							<div key={p.path}>
								<StudyPDF
									label={p.title}
									title={'Olympic 2026 · ' + p.title}
									path={p.path}
									preview={p.path.replace(/\.pdf$/, '.webp')}
								/>
							</div>
						))}
					</div>
				</section>
			)}
			{visible.length > 0 && (
				<GuideShelf items={visible} bookmarks={bookmarks} user={user} />
			)}
			<header className="page-heading">
				<h2>Ghi chép từ cộng đồng</h2>
				{student(user) && (
					<Link to="/posts/new">
						<Plus className="icon-small" />
						Chia sẻ kinh nghiệm
					</Link>
				)}
			</header>
			<Load query={query}>
				{(items) => (
					<>
						{!items.length && (
							<p className="muted">
								{visible.length || papers.length
									? 'Chưa có ghi chép phù hợp.'
									: 'Chưa có tài liệu phù hợp.'}
							</p>
						)}
						{items.map((p) => (
							<article className="surface stack study-note" key={p.id}>
								<small>
									{subjects[p.subject]} ·{' '}
									<Link from="/" href={'/users/' + p.author.id}>
										{p.author.name}
									</Link>
								</small>
								<h3>
									<Link from="/" href={'/posts/' + p.id}>
										{p.title}
									</Link>
								</h3>
								<p>{p.body}</p>
								<div className="cluster">
									<Link from="/" href={'/posts/' + p.id}>
										Đọc bài <ArrowRight className="icon-small" />
									</Link>
									{p.set.id && (
										<Button asChild variant="platform">
											<Link
												from="/"
												className="secondary"
												href={`/sets/${p.set.id}?from=${p.id}`}
											>
												<BookOpen className="icon-small" />
												{p.set.name}
											</Link>
										</Button>
									)}
									{p.saved && (
										<Bookmark
											className="icon-small"
											aria-label="Đã lưu"
											fill="currentColor"
										/>
									)}
								</div>
							</article>
						))}
						<div className="cluster">
							{page > 0 && (
								<Button
									variant="platform"
									type="button"
									onClick={() => move(page - 1)}
								>
									<ArrowLeft className="icon-default" /> Trang trước
								</Button>
							)}
							{items.length === 20 && (
								<Button
									variant="platform"
									type="button"
									onClick={() => move(page + 1)}
								>
									Trang sau <ArrowRight className="icon-default" />
								</Button>
							)}
						</div>
					</>
				)}
			</Load>
		</section>
	)
}
