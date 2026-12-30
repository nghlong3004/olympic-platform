import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type {
	ContestList,
	ExamSpec,
	LearningQuestion,
	PracticeSetDraft,
	QuestionList,
} from '@/generated/model'
import { Load } from '../component/controls'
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
	const [tab, choose] = useState(() => {
		const action = new URLSearchParams(location.search).get('create')
		return action === 'questions'
			? 'Ngân hàng câu hỏi'
			: action === 'set'
				? 'Tạo bộ đề'
				: action === 'contest'
					? 'Tạo kỳ thi'
					: 'Kỳ thi'
	})
	const contests = useLoad<ContestList>('/manage/contests')
	const questions = useLoad<QuestionList>('/questions')
	return (
		<div className="stack">
			<h1>Quản lý đề và cuộc thi</h1>
			<a href="/manage/appeals">Khiếu nại được chuyển đến</a>
			<div className="cluster">
				{['Kỳ thi', 'Ngân hàng câu hỏi', 'Tạo bộ đề', 'Tạo kỳ thi'].map((t) => (
					<button
						key={t}
						type="button"
						className={tab === t ? 'primary' : 'secondary'}
						onClick={() => choose(t)}
					>
						{t}
					</button>
				))}
			</div>
			{tab === 'Kỳ thi' ? (
				<Load query={contests}>
					{(list) => <Overview key={list.now} list={list} />}
				</Load>
			) : (
				<Load query={questions}>
					{({ questions }) =>
						tab === 'Tạo bộ đề' ? (
							<SetBuilder questions={questions} />
						) : tab === 'Tạo kỳ thi' ? (
							<Builder
								questions={questions.filter((q) => !q.pending)}
								done={() => choose('Kỳ thi')}
							/>
						) : (
							<Questions questions={questions} />
						)
					}
				</Load>
			)}
		</div>
	)
}
function Overview({ list }: { list: ContestList }) {
	const now = useNow(list.now)
	const command = useCommand()
	if (!list.contests.length) return <p>Chưa có kỳ thi.</p>
	return list.contests.map((c) => (
		<article key={c.id} className="surface stack">
			<div className="cluster">
				<Status contest={c} now={now} />
				{subjects[c.spec.subject]}
			</div>
			<h2>{c.spec.name}</h2>
			<p>
				{format(c.spec.open)} · {c.count} đăng ký · {c.pending} bài chờ chấm
			</p>
			{c.draft ? (
				<button
					type="button"
					className="primary"
					disabled={command.isPending}
					onClick={() =>
						command.mutate({ url: `/manage/contests/${c.id}/open` })
					}
				>
					Mở đăng ký
				</button>
			) : (
				<a className="secondary" href={`/manage/contests/${c.id}/grade`}>
					Chấm và công bố
				</a>
			)}
		</article>
	))
}
function Builder({
	questions,
	done,
}: {
	questions: LearningQuestion[]
	done: () => void
}) {
	const [step, move] = useState(1)
	const [points, update] = useState<Record<string, number>>({})
	const { register, watch, handleSubmit } = useForm<ExamSpec>({
		defaultValues: {
			subject: 'ALG',
			school: '',
			minutes: 30,
			level: 'Trường',
			rules: 'Mỗi thí sinh thi một lượt. Xếp hạng theo tổng điểm.',
		},
	})
	const command = useCommand()
	const spec = watch()
	const list = questions.filter((q) => q.subject === spec.subject)
	const selected = list.filter((q) => points[q.id] !== undefined)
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
		<form className="surface stack" onSubmit={submit}>
			<h2>
				Bước {step}/3 ·{' '}
				{['Thông tin kỳ thi', 'Chọn câu hỏi', 'Xem trước'][step - 1]}
			</h2>
			{step === 1 ? (
				<>
					<label>
						Tên kỳ thi
						<input required maxLength={200} {...register('name')} />
					</label>
					<div className="cluster">
						<label>
							Môn
							<select {...register('subject')}>
								{Object.entries(subjects).map(([id, n]) => (
									<option key={id} value={id}>
										{n}
									</option>
								))}
							</select>
						</label>
						<label>
							Đơn vị tổ chức
							<input required maxLength={200} {...register('organizer')} />
						</label>
						<label>
							Cấp tổ chức
							<select {...register('level')}>
								{levels.map((s) => (
									<option key={s}>{s}</option>
								))}
							</select>
						</label>
						<label>
							Mã trường được thi
							<input
								placeholder="Để trống cho mọi trường"
								{...register('school')}
							/>
						</label>
					</div>
					<label>
						Thể lệ
						<textarea required maxLength={5000} {...register('rules')} />
					</label>
					<strong>Giờ Việt Nam (UTC+7)</strong>
					<div className="cluster">
						<label>
							Hạn đăng ký
							<input required type="datetime-local" {...register('deadline')} />
						</label>
						<label>
							Giờ mở
							<input required type="datetime-local" {...register('open')} />
						</label>
						<label>
							Giờ đóng
							<input required type="datetime-local" {...register('close')} />
						</label>
						<label>
							Thời lượng (phút)
							<input
								type="number"
								min={1}
								max={10080}
								required
								{...register('minutes', { valueAsNumber: true })}
							/>
						</label>
					</div>
					<label>
						<input type="checkbox" {...register('rated')} /> Có tính Rating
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
					{!list.length && <p>Hãy thêm câu hỏi cùng môn vào ngân hàng.</p>}
					{(step === 2 ? list : selected).map((q) => (
						<div className="stack" key={q.id}>
							{step === 2 ? (
								<label>
									<input
										type="checkbox"
										checked={points[q.id] !== undefined}
										onChange={(e) => {
											const next = { ...points }
											if (e.target.checked) next[q.id] = 1
											else delete next[q.id]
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
							{step === 2 && points[q.id] !== undefined && (
								<label>
									Điểm
									<input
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
					<strong>
						{paper.length} câu · Tổng {Math.round(total * 100) / 100} điểm
					</strong>
				</>
			)}
			{error && <p role="alert">{error}</p>}
			<div className="cluster">
				{step > 1 && (
					<button
						type="button"
						disabled={command.isPending}
						className="secondary"
						onClick={() => {
							move(step - 1)
							warn('')
						}}
					>
						Quay lại
					</button>
				)}
				{step < 3 ? (
					<button type="submit" className="primary">
						Tiếp tục
					</button>
				) : (
					<>
						<button
							type="button"
							className="secondary"
							disabled={command.isPending}
							onClick={() => create(true)}
						>
							Lưu nháp
						</button>
						<button
							type="button"
							className="primary"
							disabled={command.isPending}
							onClick={() => create(false)}
						>
							Mở đăng ký
						</button>
					</>
				)}
			</div>
		</form>
	)
}
function SetBuilder({ questions }: { questions: LearningQuestion[] }) {
	const command = useCommand()
	const { register, handleSubmit, watch } = useForm<PracticeSetDraft>({
		defaultValues: { subject: 'ALG', minutes: 10 },
	})
	const subject = watch('subject')
	const [ids, select] = useState<string[]>([])
	const list = questions.filter(
		(q) => q.subject === subject && !q.pending && !q.reserved,
	)
	const selected = ids.filter((id) => list.some((q) => q.id === id))
	return (
		<form
			className="surface stack"
			onSubmit={handleSubmit((data) => {
				if (confirm('Công khai bộ đề và lời giải sau khi luyện tập?'))
					command.mutate(
						{ url: '/sets', body: { ...data, questions: selected } },
						{ onSuccess: (result) => location.assign(`/sets/${result.id}`) },
					)
			})}
		>
			<h2>Tạo bộ đề ôn luyện</h2>
			<label>
				Tên bộ đề
				<input required maxLength={200} {...register('name')} />
			</label>
			<div className="cluster">
				<label>
					Môn
					<select {...register('subject')}>
						{Object.entries(subjects).map(([key, v]) => (
							<option value={key} key={key}>
								{v}
							</option>
						))}
					</select>
				</label>
				<label>
					Chuyên đề
					<input required maxLength={100} {...register('topic')} />
				</label>
				<label>
					Thời lượng thi thử (phút)
					<input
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
				<textarea required maxLength={1000} {...register('goal')} />
			</label>
			<h3>Đã chọn {selected.length} câu</h3>
			<p className="muted">
				Chỉ hiển thị câu đã duyệt và không thuộc kỳ thi chưa công bố.
			</p>
			{!list.length && (
				<p>Chưa có câu phù hợp. Hãy thêm câu trong ngân hàng.</p>
			)}
			{list.map((q) => (
				<label key={q.id}>
					<input
						type="checkbox"
						checked={selected.includes(q.id)}
						onChange={(e) =>
							select(
								e.target.checked
									? [...ids, q.id]
									: ids.filter((id) => id !== q.id),
							)
						}
					/>{' '}
					{q.text}
				</label>
			))}
			<button
				className="primary"
				type="submit"
				disabled={!selected.length || command.isPending}
			>
				Công khai bộ đề
			</button>
		</form>
	)
}
