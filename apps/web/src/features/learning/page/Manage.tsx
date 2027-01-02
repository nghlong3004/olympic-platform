import { FormCheckbox, Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectItem, FormSelect } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useQuestionBrowser } from '../lib/useQuestionBrowser'
import { useNavigate, Link, useLocation } from '@tanstack/react-router'
import {
	BookOpen,
	CalendarDays,
	ClipboardCheck,
	FilePlus2,
	Users,
	ArrowRight,
} from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type {
	ContestList,
	ExamSpec,
	LearningQuestion,
	PracticeSetDraft,
} from '@/generated/model'
import { findGuide, guidePath, type Guide } from '@/features/materials'
import { Load } from '../component/controls'
import { BankMore, BankStatus, BankSearch } from '../component/QuestionBrowser'
import { Questions } from '../component/Questions'
import {
	format,
	levels,
	subjects,
	useCommand,
	useLoad,
	useNow,
} from '../lib/shared'
import { Status } from './Calendar'

export function Manage() {
	const { searchStr } = useLocation()
	const params = new URLSearchParams(searchStr)
	const tab = params.get('create')
	const guide = findGuide(params.get('guide'))
	const creating = tab === 'set' || tab === 'questions' || tab === 'contest'
	return (
		<div className="stack">
			<header className="page-heading">
				<h1>
					{tab === 'questions'
						? 'Ngân hàng câu hỏi'
						: tab === 'set'
							? 'Tạo bộ đề'
							: tab === 'contest'
								? 'Tạo kỳ thi'
								: 'Khu giảng dạy'}
				</h1>
				{creating ? (
					<Link to="/manage/contests">Về tổng quan</Link>
				) : (
					<Button asChild variant="platform">
						<Link
							from="/"
							className="primary"
							href="/manage/contests?create=contest"
						>
							<FilePlus2 className="icon-default" />
							Tạo kỳ thi
						</Link>
					</Button>
				)}
			</header>
			{creating ? (
				<>
					{guide && tab !== 'contest' && (
						<Link from="/" href={guidePath(guide)}>
							Về chuyên đề · {guide.title}
						</Link>
					)}
					<Editor
						key={guide?.id}
						tab={tab}
						guide={guide}
						pending={params.get('pending') === '1'}
					/>
				</>
			) : (
				<Dashboard />
			)}
		</div>
	)
}

function Dashboard() {
	const query = useLoad<ContestList>('/manage/contests')
	return (
		<Load query={query}>
			{(list) => <Overview list={list} key={list.now} />}
		</Load>
	)
}

function Editor({
	pending,
	tab,
	guide,
}: {
	guide?: Guide
	pending: boolean
	tab: 'set' | 'questions' | 'contest'
}) {
	const navigate = useNavigate()
	if (tab === 'set') return <SetBuilder guide={guide} />
	if (tab === 'questions')
		return <Questions key={String(pending)} guide={guide} review={pending} />
	return <Builder done={() => navigate({ to: '/manage/contests' })} />
}

function Overview({ list }: { list: ContestList }) {
	const now = useNow(list.now)
	const command = useCommand()
	const [filter, choose] = useState('')
	const [term, search] = useState('')
	const contests = list.contests.filter(
		(c) =>
			(!filter ||
				(filter === 'pending'
					? c.pending > 0
					: filter === 'draft'
						? c.draft
						: filter === 'open'
							? !c.draft && !c.published && Date.parse(c.spec.close) > now
							: c.published)) &&
			c.spec.name
				.toLocaleLowerCase('vi')
				.includes(term.trim().toLocaleLowerCase('vi')),
	)
	return (
		<>
			<div className="teach-summary">
				<Button
					variant="platform"
					type="button"
					className="surface"
					aria-pressed={filter === '' && term === ''}
					onClick={() => {
						choose('')
						search('')
					}}
				>
					<strong>{list.contests.length}</strong>
					<span>Kỳ thi phụ trách</span>
				</Button>
				<Button
					variant="platform"
					type="button"
					className="surface"
					aria-pressed={filter === 'pending'}
					onClick={() => {
						choose(filter === 'pending' ? '' : 'pending')
						search('')
					}}
				>
					<strong>{list.contests.reduce((n, c) => n + c.pending, 0)}</strong>
					<span>Bài chờ chấm</span>
				</Button>
				<Link
					from="/"
					className="surface"
					href="/manage/contests?create=questions&pending=1"
				>
					<strong>{list.pendingQuestions ?? '–'}</strong>
					<span>Câu chờ duyệt</span>
				</Link>
			</div>
			<Link
				from="/"
				href="/practice?view=notes"
				className="surface guide-entry"
			>
				<BookOpen className="icon-large" />
				<span>
					<strong>Chuẩn bị bài cho lớp</strong>
					<small>Chọn chuyên đề, tải phiếu tự luyện hoặc soạn bộ đề.</small>
				</span>
				<ArrowRight className="icon-default" />
			</Link>
			<div className="page-heading">
				<h2>Kỳ thi của tôi</h2>
				<div className="teaching-filters">
					<Input
						platform
						className="teach-search"
						type="search"
						aria-label="Tìm kỳ thi"
						placeholder="Tìm tên kỳ thi"
						value={term}
						onChange={(e) => search(e.target.value)}
					/>
					<Select
						aria-label="Lọc kỳ thi"
						value={filter}
						onValueChange={(value) => choose(value)}
					>
						<SelectItem value="">Mọi trạng thái</SelectItem>
						<SelectItem value="draft">Bản nháp</SelectItem>
						<SelectItem value="open">Chưa kết thúc</SelectItem>
						<SelectItem value="pending">Cần chấm</SelectItem>
						<SelectItem value="published">Đã công bố</SelectItem>
					</Select>
				</div>
			</div>
			{!contests.length && (
				<EmptyState
					icon={CalendarDays}
					action={
						list.contests.length ? (
							<Button
								variant="platform"
								type="button"
								onClick={() => {
									search('')
									choose('')
								}}
							>
								Xóa bộ lọc
							</Button>
						) : (
							<Link from="/" href="/manage/contests?create=questions">
								Mở ngân hàng câu hỏi
								<ArrowRight className="icon-small" />
							</Link>
						)
					}
				>
					{list.contests.length
						? 'Không tìm thấy kỳ thi phù hợp.'
						: 'Chưa có kỳ thi. Chuẩn bị câu hỏi để tạo kỳ thi đầu tiên.'}
				</EmptyState>
			)}
			{command.error && <p role="alert">{command.error.message}</p>}
			{contests.map((c) => (
				<article key={c.id} className="surface stack teach-list">
					<div className="cluster">
						<Status contest={c} now={now} />
						<span>{subjects[c.spec.subject]}</span>
					</div>
					<h2>{c.spec.name}</h2>
					<div className="page-heading">
						<div className="cluster">
							<span className="meta-item">
								<CalendarDays className="icon-default" />
								{format(c.spec.open)}
							</span>
							<span className="meta-item">
								<Users className="icon-default" />
								{c.count} đăng ký
							</span>
							<span className="meta-item">
								<ClipboardCheck className="icon-default" />
								{c.pending} bài chờ chấm
							</span>
						</div>
						{c.draft ? (
							<Button
								variant="platform"
								type="button"
								className="secondary"
								disabled={command.isPending}
								onClick={() => {
									if (confirm('Mở đăng ký cho kỳ thi này?'))
										command.mutate({ url: `/manage/contests/${c.id}/open` })
								}}
							>
								Mở đăng ký
							</Button>
						) : (
							<Button asChild variant="platform">
								<Link
									from="/"
									className="secondary"
									href={`/manage/contests/${c.id}/grade`}
								>
									{c.published ? 'Xem kết quả' : 'Chấm và công bố'}
									<ArrowRight className="icon-small" />
								</Link>
							</Button>
						)}
					</div>
				</article>
			))}
		</>
	)
}
function Builder({ done }: { done: () => void }) {
	const [chosen, choose] = useState<LearningQuestion[]>([])
	const [step, move] = useState(1)
	const [points, update] = useState<Record<string, number>>({})
	const { control, register, watch, handleSubmit } = useForm<ExamSpec>({
		defaultValues: {
			subject: 'ALG',
			school: '',
			minutes: 30,
			level: 'Trường',
			rated: false,
			rules: 'Mỗi thí sinh thi một lượt. Xếp hạng theo tổng điểm.',
		},
	})
	const command = useCommand()
	const spec = watch()
	const bank = useQuestionBrowser({
		subject: spec.subject,
		available: true,
		enabled: step === 2,
	})
	const list = bank.questions
	const selected = chosen.filter((q) => q.subject === spec.subject)
	const seen = selected.filter((q) => q.previouslySeen).length
	const paper = selected.map((q) => ({ id: q.id, points: points[q.id] }))
	const total = paper.reduce((n, p) => n + p.points, 0)
	const [error, warn] = useState('')
	const date = (v: string) => `${v}:00+07:00`
	const times = {
		open: date(spec.open),
		close: date(spec.close),
		deadline: date(spec.deadline),
	}
	const submit = handleSubmit(() => {
		warn('')
		if (step === 1) {
			if (
				Date.parse(times.deadline) > Date.parse(times.open) ||
				Date.parse(times.close) - Date.parse(times.open) < 60000 * spec.minutes
			) {
				warn(
					'Hạn đăng ký phải trước hoặc trùng giờ mở. Khung thi phải đủ thời lượng.',
				)
				return
			}
			move(2)
		} else if (step === 2) {
			if (!paper.length || paper.some((q) => q.points <= 0)) {
				warn('Chọn ít nhất một câu và nhập điểm dương.')
				return
			}
			move(3)
		}
	})
	function create(draft: boolean) {
		command.mutate(
			{
				url: '/manage/contests',
				body: { spec: { ...spec, ...times }, paper, draft },
			},
			{ onSuccess: done },
		)
	}
	return (
		<form className="surface stack teach-form" onSubmit={submit}>
			<h2>
				Bước {step}/3 ·{' '}
				{['Thông tin kỳ thi', 'Chọn câu hỏi', 'Xem trước'][step - 1]}
			</h2>
			{step === 1 ? (
				<>
					<label>
						Tên kỳ thi
						<Input platform required maxLength={200} {...register('name')} />
					</label>
					<div className="cluster">
						<label>
							Môn
							<FormSelect control={control} name="subject">
								{Object.entries(subjects).map(([id, n]) => (
									<SelectItem key={id} value={id}>
										{n}
									</SelectItem>
								))}
							</FormSelect>
						</label>
						<label>
							Đơn vị tổ chức
							<Input
								platform
								required
								maxLength={200}
								{...register('organizer')}
							/>
						</label>
						<label>
							Cấp tổ chức
							<FormSelect control={control} name="level">
								{levels.map((s) => (
									<SelectItem key={s}>{s}</SelectItem>
								))}
							</FormSelect>
						</label>
						<label>
							Mã trường được thi
							<Input
								platform
								placeholder="Để trống cho mọi trường"
								{...register('school')}
							/>
						</label>
					</div>
					<label>
						Thể lệ
						<Textarea
							platform
							required
							maxLength={5000}
							{...register('rules')}
						/>
					</label>
					<strong>Giờ Việt Nam (UTC+7)</strong>
					<div className="cluster">
						<label>
							Hạn đăng ký
							<Input
								platform
								required
								type="datetime-local"
								{...register('deadline')}
							/>
						</label>
						<label>
							Giờ mở
							<Input
								platform
								required
								type="datetime-local"
								{...register('open')}
							/>
						</label>
						<label>
							Giờ đóng
							<Input
								platform
								required
								type="datetime-local"
								{...register('close')}
							/>
						</label>
						<label>
							Thời lượng (phút)
							<Input
								platform
								type="number"
								min={1}
								max={10080}
								required
								{...register('minutes', { valueAsNumber: true })}
							/>
						</label>
					</div>
					<label>
						<FormCheckbox control={control} name="rated" /> Có tính Rating
					</label>
				</>
			) : (
				<>
					{step === 3 && (
						<>
							<h3>
								{spec.name} · {subjects[spec.subject]}
							</h3>
							<p>
								{spec.organizer} · {spec.level} · {spec.school || 'Mọi trường'}{' '}
								· {spec.rated ? 'Có tính Rating' : 'Không xếp hạng'}
							</p>
							<p>{spec.rules}</p>
							<p>
								Hạn đăng ký {format(times.deadline)} · {format(times.open)} –{' '}
								{format(times.close)} · {spec.minutes} phút
							</p>
						</>
					)}
					{step === 2 && (
						<>
							<BankSearch bank={bank} />
							<BankStatus bank={bank} />
						</>
					)}
					{seen > 0 && spec.rated && (
						<p className="surface" role="status">
							{seen} câu đã chọn có thể đã được sinh viên biết trước qua ôn
							luyện, đề đã công bố hoặc đóng góp. Nên dùng câu mới cho kỳ thi
							tính Rating.
						</p>
					)}
					{(step === 2 ? list : selected).map((q) => (
						<div className="stack" key={q.id}>
							{step === 2 ? (
								<label>
									<Checkbox
										checked={points[q.id] !== undefined}
										onCheckedChange={(checked) => {
											const next = { ...points }
											if (checked) {
												next[q.id] = 1
												choose((old) => [...old, q])
											} else {
												delete next[q.id]
												choose((old) => old.filter((item) => item.id !== q.id))
											}
											update(next)
										}}
									/>{' '}
									{q.text}
								</label>
							) : (
								<strong>
									{q.text} · {points[q.id]} điểm
								</strong>
							)}
							{q.previouslySeen && (
								<small>Đã dùng hoặc do sinh viên đóng góp</small>
							)}
							{step === 2 && points[q.id] !== undefined && (
								<label>
									Điểm
									<Input
										platform
										type="number"
										step=".01"
										min=".01"
										max={10000}
										required
										value={points[q.id] || ''}
										onChange={(e) =>
											update({ ...points, [q.id]: Number(e.target.value) })
										}
									/>
								</label>
							)}
							{step === 3 &&
								q.options.map((o) => (
									<p key={o.code}>
										{o.code}. {o.text}
									</p>
								))}
						</div>
					))}
					{step === 2 && <BankMore bank={bank} />}
					<strong>
						{paper.length} câu · Tổng {Math.round(total * 100) / 100} điểm
					</strong>
				</>
			)}
			{(error || command.error) && (
				<p role="alert">{error || command.error?.message}</p>
			)}
			<div className="cluster">
				{step > 1 && (
					<Button
						variant="platform"
						type="button"
						disabled={command.isPending}
						className="secondary"
						onClick={() => {
							move(step - 1)
							warn('')
						}}
					>
						Quay lại
					</Button>
				)}
				{step < 3 ? (
					<Button variant="platform" type="submit" className="primary">
						Tiếp tục
					</Button>
				) : (
					<>
						<Button
							variant="platform"
							type="button"
							className="secondary"
							disabled={command.isPending}
							onClick={() => create(true)}
						>
							Lưu nháp
						</Button>
						<Button
							variant="platform"
							type="button"
							className="primary"
							disabled={command.isPending}
							onClick={() => create(false)}
						>
							Mở đăng ký
						</Button>
					</>
				)}
			</div>
		</form>
	)
}
function SetBuilder({ guide }: { guide?: Guide }) {
	const navigate = useNavigate()
	const command = useCommand()
	const { control, register, handleSubmit, watch } = useForm<PracticeSetDraft>({
		defaultValues: {
			subject: guide?.subject ?? 'ALG',
			minutes: 10,
			topic: guide?.topic,
			goal: guide?.goal,
			name: guide?.title,
		},
	})
	const subject = watch('subject')
	const [chosen, select] = useState<LearningQuestion[]>([])
	const bank = useQuestionBrowser({ subject, available: true })
	const selected = chosen.filter((q) => q.subject === subject).map((q) => q.id)
	return (
		<form
			className="surface stack teach-form"
			onSubmit={handleSubmit((data) => {
				if (confirm('Công khai bộ đề và lời giải sau khi luyện tập?'))
					command.mutate(
						{ url: '/sets', body: { ...data, questions: selected } },
						{
							onSuccess: (result) =>
								guide && data.subject === guide.subject
									? navigate({ href: guidePath(guide, result.id) })
									: navigate({ to: '/sets/$id', params: { id: result.id } }),
						},
					)
			})}
		>
			{command.error && <p role="alert">{command.error.message}</p>}
			<h2>Thông tin bộ đề ôn luyện</h2>
			<label>
				Tên bộ đề
				<Input platform required maxLength={200} {...register('name')} />
			</label>
			<div className="cluster">
				<label>
					Môn
					<FormSelect control={control} name="subject">
						{Object.entries(subjects).map(([key, v]) => (
							<SelectItem value={key} key={key}>
								{v}
							</SelectItem>
						))}
					</FormSelect>
				</label>
				<label>
					Chuyên đề
					<Input platform required maxLength={100} {...register('topic')} />
				</label>
				<label>
					Thời lượng thi thử (phút)
					<Input
						platform
						type="number"
						required
						min={1}
						max={10080}
						{...register('minutes', { valueAsNumber: true })}
					/>
				</label>
			</div>
			<label>
				Mục tiêu
				<Textarea platform required maxLength={1000} {...register('goal')} />
			</label>
			<h3>Đã chọn {selected.length} câu</h3>
			<p className="muted">
				Chỉ hiển thị câu đã duyệt và không thuộc kỳ thi chưa công bố.
			</p>
			<BankSearch bank={bank} />
			<BankStatus bank={bank} />
			{bank.questions.map((q) => (
				<label key={q.id}>
					<Checkbox
						checked={selected.includes(q.id)}
						onCheckedChange={(checked) =>
							select(
								checked
									? [...chosen, q]
									: chosen.filter((item) => item.id !== q.id),
							)
						}
					/>{' '}
					{q.text}
				</label>
			))}
			<BankMore bank={bank} />
			<Button
				variant="platform"
				className="primary"
				type="submit"
				disabled={!selected.length || command.isPending}
			>
				Công khai bộ đề
			</Button>
		</form>
	)
}
