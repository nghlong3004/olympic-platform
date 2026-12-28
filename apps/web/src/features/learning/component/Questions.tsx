import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { LearningQuestion, QuestionDraft } from '@/generated/model'
import { Select } from '../component/controls'
import { kinds, subjects, useCommand } from '../lib/shared'

export function Questions({ questions }: { questions: LearningQuestion[] }) {
	const [editing, edit] = useState<LearningQuestion | null | undefined>()
	const [term, search] = useState('')
	const [subject, filter] = useState('')
	const [pending, toggle] = useState(false)
	const command = useCommand()
	const list = questions.filter(
		(q) =>
			q.pending === pending &&
			(!subject || q.subject === subject) &&
			`${q.text} ${q.topic}`.toLowerCase().includes(term.toLowerCase()),
	)
	return (
		<section className="stack">
			<div className="cluster">
				<button type="button" className="primary" onClick={() => edit(null)}>
					Tạo câu hỏi
				</button>
				<button
					type="button"
					className="secondary"
					onClick={() => toggle(!pending)}
				>
					{pending
						? 'Về kho'
						: `Chờ duyệt (${questions.filter((q) => q.pending).length})`}
				</button>
			</div>
			{editing !== undefined && (
				<QuestionForm
					key={editing?.id ?? 'new'}
					source={editing ?? undefined}
					done={() => edit(undefined)}
				/>
			)}
			<div className="cluster">
				<input
					type="search"
					aria-label="Tìm câu hỏi"
					placeholder="Tìm câu hỏi, chuyên đề"
					value={term}
					onChange={(e) => search(e.target.value)}
				/>
				<Select
					label="Môn"
					value={subject}
					change={filter}
					all="Mọi môn"
					options={subjects}
				/>
			</div>
			{!list.length && <p>Không có câu hỏi phù hợp.</p>}
			{list.map((q) => (
				<div key={q.id} className="surface stack">
					<small>
						{subjects[q.subject]} · {q.topic} · {kinds[q.kind]}
					</small>
					<details>
						<summary>{q.text}</summary>
						{q.options.map((o) => (
							<p key={o.code}>
								{o.code}. {o.text}
							</p>
						))}
						<p>
							Đáp án {q.answer || q.rubric}{' '}
							{q.kind === 'number' && ` ± ${q.tolerance}`}
						</p>
						<p>{q.solution}</p>
					</details>
					{pending ? (
						<div className="cluster">
							<button
								type="button"
								className="primary"
								disabled={command.isPending}
								onClick={() =>
									command.mutate({
										url: `/questions/${q.id}/review`,
										body: { approve: true, reason: '' },
									})
								}
							>
								Duyệt
							</button>
							<button
								className="danger"
								type="button"
								disabled={command.isPending}
								onClick={() => {
									const reason = prompt('Lý do từ chối')
									if (reason?.trim())
										command.mutate({
											url: `/questions/${q.id}/review`,
											body: { approve: false, reason },
										})
								}}
							>
								Từ chối
							</button>
						</div>
					) : (
						<button
							className="secondary"
							type="button"
							onClick={() => {
								edit(q)
								window.scrollTo(0, 0)
							}}
						>
							Tạo bản sao
						</button>
					)}
				</div>
			))}
		</section>
	)
}
export function QuestionForm({
	done,
	source,
	contribution,
}: {
	done: () => void
	source?: LearningQuestion
	contribution?: boolean
}) {
	const command = useCommand()
	const [count, setCount] = useState(source?.options.length || 4)
	const { register, watch, handleSubmit, setValue } = useForm<QuestionDraft>({
		defaultValues: {
			subject: source?.subject ?? 'ALG',
			topic: source?.topic ?? '',
			kind: source?.kind ?? 'choice',
			answer: source?.answer ?? 'A',
			text: source?.text ?? '',
			hint: source?.hint ?? '',
			solution: source?.solution ?? '',
			options: source?.options ?? [],
			tolerance: source?.tolerance ?? 0,
			rubric: source?.rubric ?? '',
		},
	})
	const kind = watch('kind')
	const codes = 'ABCDEF'.slice(0, count).split('')
	const submit = handleSubmit((v) => {
		const options =
			kind === 'choice'
				? codes.map((code, i) => ({ code, text: v.options[i].text.trim() }))
				: []
		if (
			new Set(options.map((o) => o.text.toLowerCase())).size !== options.length
		) {
			alert('Các lựa chọn phải khác nhau.')
			return
		}
		command.mutate(
			{ url: '/questions', body: { ...v, options } },
			{ onSuccess: done },
		)
	})
	return (
		<form className="surface stack" onSubmit={submit}>
			<h2>
				{contribution
					? 'Đóng góp câu hỏi'
					: source
						? 'Tạo bản sao'
						: 'Câu hỏi mới'}
			</h2>
			{contribution && (
				<p>Giảng viên sẽ xem xét câu hỏi của bạn. Câu được duyệt nhận 30 XP.</p>
			)}
			<div className="cluster">
				<label>
					Môn
					<select {...register('subject')}>
						{Object.entries(subjects).map(([key, v]) => (
							<option key={key} value={key}>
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
					Dạng câu
					<select
						{...register('kind', {
							onChange: (e) =>
								setValue('answer', e.target.value === 'choice' ? 'A' : ''),
						})}
					>
						{Object.entries(kinds).map(([key, v]) => (
							<option key={key} value={key}>
								{v}
							</option>
						))}
					</select>
				</label>
			</div>
			<label>
				Nội dung
				<textarea required maxLength={5000} {...register('text')} />
			</label>
			{kind === 'choice' ? (
				<>
					<label>
						Số lựa chọn
						<select
							value={count}
							onChange={(e) => {
								setCount(Number(e.target.value))
								setValue('answer', 'A')
							}}
						>
							{[2, 3, 4, 5, 6].map((n) => (
								<option key={n}>{n}</option>
							))}
						</select>
					</label>
					{codes.map((code, i) => (
						<label key={code} className="cluster">
							{code}
							<input
								required
								maxLength={1000}
								{...register(`options.${i}.text`)}
							/>
							<input
								type="radio"
								value={code}
								required
								{...register('answer')}
							/>{' '}
							Đáp án đúng
						</label>
					))}
				</>
			) : kind === 'number' ? (
				<div className="cluster">
					<label>
						Đáp án số
						<input required {...register('answer')} />
					</label>
					<label>
						Sai số
						<input
							type="number"
							min={0}
							step="any"
							required
							{...register('tolerance', { valueAsNumber: true })}
						/>
					</label>
				</div>
			) : (
				<label>
					Hướng dẫn chấm
					<textarea required maxLength={5000} {...register('rubric')} />
				</label>
			)}
			<label>
				Gợi ý<input maxLength={1000} {...register('hint')} />
			</label>
			<label>
				Lời giải
				<textarea required maxLength={5000} {...register('solution')} />
			</label>
			<div className="cluster">
				<button type="submit" className="primary" disabled={command.isPending}>
					{contribution ? 'Gửi duyệt' : 'Lưu câu hỏi'}
				</button>
				<button type="button" className="secondary" onClick={done}>
					Hủy
				</button>
			</div>
		</form>
	)
}
