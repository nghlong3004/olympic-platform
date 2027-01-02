import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { FormSelect, SelectItem, Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useBlocker } from '@tanstack/react-router'
import './questions.css'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { QuestionDraft } from '@/generated/model'
import { kinds, subjects, useCommand, validNumber } from '../lib/shared'

type Props = {
	done: (saved?: QuestionDraft, id?: string) => void
	source?: Partial<QuestionDraft>
	contribution?: boolean
	title?: string
	batch?: { heading: string; index: number; total: number; skip: () => void }
}

export function QuestionForm({
	done,
	source,
	contribution,
	title,
	batch,
}: Props) {
	const command = useCommand()
	const [count, setCount] = useState(source?.options?.length || 4)
	const {
		control,
		register,
		watch,
		handleSubmit,
		setValue,
		setError,
		formState: { errors, isDirty },
	} = useForm<QuestionDraft>({
		defaultValues: {
			subject: source?.subject ?? 'ALG',
			topic: source?.topic ?? '',
			kind: source?.kind ?? 'choice',
			text: source?.text ?? '',
			hint: source?.hint ?? '',
			answer: source?.answer ?? '',
			solution: source?.solution ?? '',
			options: source?.options ?? [],
			tolerance: source?.tolerance ?? 0,
			rubric: source?.rubric ?? '',
		},
	})
	const dirty = isDirty || count !== (source?.options?.length || 4)
	useBlocker({
		disabled: !dirty && !batch && !command.isPending,
		shouldBlockFn: () =>
			command.isPending ||
			!confirm(
				batch
					? 'Rời ngân hàng và bỏ những câu chưa lưu?'
					: 'Rời trang và bỏ các thay đổi ở câu hỏi này?',
			),
	})
	const kind = watch('kind')
	const codes = 'ABCDEF'.slice(0, count).split('')
	const submit = handleSubmit((v) => {
		if (command.isPending) return
		function reject(message: string) {
			setError('root', { message })
		}
		const options =
			kind === 'choice'
				? codes.map((code, i) => ({ code, text: v.options[i].text.trim() }))
				: []
		if (
			!v.topic.trim() ||
			!v.solution.trim() ||
			!v.text.trim() ||
			v.text.length > 5000
		)
			return reject(
				'Cần chuyên đề, lời giải và nội dung câu hỏi tối đa 5.000 ký tự.',
			)
		if (kind === 'choice') {
			if (options.some((o) => !o.text || o.text.length > 1000))
				return reject('Mỗi lựa chọn cần có nội dung, tối đa 1.000 ký tự.')
			if (
				new Set(options.map((o) => o.text.toLocaleLowerCase('vi'))).size !==
				options.length
			)
				return reject('Các lựa chọn phải khác nhau.')
			if (!codes.includes(v.answer))
				return reject('Chọn một đáp án đúng trước khi lưu.')
		}
		if (kind === 'number' && !validNumber(v.answer))
			return reject('Nhập đáp án số hợp lệ.')
		if (kind === 'essay' && !v.rubric.trim())
			return reject('Nhập hướng dẫn chấm bài tự luận.')
		const draft: QuestionDraft = {
			...v,
			options,
			topic: v.topic.trim(),
			text: v.text.trim(),
			solution: v.solution.trim(),
			hint: v.hint.trim(),
			tolerance: kind === 'number' ? v.tolerance : 0,
			rubric: kind === 'essay' ? v.rubric.trim() : '',
			answer: kind === 'essay' ? '' : v.answer.trim(),
		}
		command.mutate(
			{ url: '/questions', body: draft },
			{ onSuccess: ({ id }) => done(draft, id) },
		)
	})
	return (
		<form className="surface question-editor" onSubmit={submit}>
			<fieldset className="stack" disabled={command.isPending}>
				{batch && (
					<>
						<div className="cluster">
							<strong>
								Nháp {batch.index}/{batch.total}
							</strong>
							{batch.total > 1 && (
								<Button
									variant="platform"
									type="button"
									className="secondary"
									onClick={() => {
										if (!dirty || confirm('Bỏ câu này cùng phần vừa sửa?'))
											batch.skip()
									}}
								>
									Bỏ qua câu này
								</Button>
							)}
						</div>
						{batch.heading && (
							<Collapsible className="import-notes">
								<CollapsibleTrigger>
									Phần mở đầu của tài liệu
								</CollapsibleTrigger>
								<CollapsibleContent forceMount>
									<p>{batch.heading}</p>
								</CollapsibleContent>
							</Collapsible>
						)}
						<p>
							Đối chiếu nội dung với bản gốc, chọn dạng câu và điền đáp án trước
							khi lưu. Mỗi lần lưu chỉ thêm một câu vào kho.
						</p>
					</>
				)}

				<h2>{contribution ? 'Đóng góp câu hỏi' : (title ?? 'Câu hỏi mới')}</h2>
				{contribution && (
					<p>
						Giảng viên sẽ xem xét câu hỏi của bạn. Câu được duyệt nhận 30 XP.
					</p>
				)}
				<div className="question-fields">
					<label>
						Môn
						<FormSelect control={control} name="subject">
							{Object.entries(subjects).map(([key, v]) => (
								<SelectItem key={key} value={key}>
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
						Dạng câu
						<FormSelect
							control={control}
							name="kind"
							onValueChange={() => setValue('answer', '')}
						>
							{Object.entries(kinds).map(([key, v]) => (
								<SelectItem key={key} value={key}>
									{v}
								</SelectItem>
							))}
						</FormSelect>
					</label>
				</div>
				<label>
					Nội dung
					<Textarea platform required maxLength={5000} {...register('text')} />
				</label>
				{kind === 'choice' ? (
					<>
						<div className="cluster">
							<label>
								Số lựa chọn
								<Select
									value={count}
									onValueChange={(value) => {
										setCount(Number(value))
										setValue('answer', '')
									}}
								>
									{[2, 3, 4, 5, 6].map((n) => (
										<SelectItem key={n}>{n}</SelectItem>
									))}
								</Select>
							</label>
							<small>Đánh dấu một đáp án đúng.</small>
						</div>
						<fieldset className="question-options">
							<legend>Lựa chọn</legend>
							{codes.map((code, i) => (
								<div key={code} className="question-option">
									<label>
										{code}
										<Input
											platform
											aria-label={`Lựa chọn ${code}`}
											required
											maxLength={1000}
											{...register(`options.${i}.text`)}
										/>
									</label>
									<label>
										<input
											aria-label={`Đáp án đúng ${code}`}
											type="radio"
											value={code}
											required
											{...register('answer')}
										/>
										Đúng
									</label>
								</div>
							))}
						</fieldset>
					</>
				) : kind === 'number' ? (
					<div className="question-fields">
						<label>
							Đáp án số
							<Input
								platform
								required
								maxLength={100}
								inputMode="decimal"
								{...register('answer')}
							/>
						</label>
						<label>
							Sai số
							<Input
								platform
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
						<Textarea
							platform
							required
							maxLength={5000}
							{...register('rubric')}
						/>
					</label>
				)}
				<label>
					Gợi ý<Input platform maxLength={1000} {...register('hint')} />
				</label>
				<label>
					Lời giải
					<Textarea
						platform
						required
						maxLength={5000}
						{...register('solution')}
					/>
				</label>
				{errors.root?.message && (
					<p role="alert" className="error">
						{errors.root.message}
					</p>
				)}
				<div className="cluster">
					<Button
						variant="platform"
						type="submit"
						className="primary"
						disabled={command.isPending}
					>
						{contribution ? 'Gửi duyệt' : 'Lưu câu hỏi'}
					</Button>
					<Button
						variant="platform"
						type="button"
						className="secondary"
						disabled={command.isPending}
						onClick={() => {
							if (batch) {
								if (
									confirm(
										'Dừng nhập và bỏ các bản nháp chưa lưu? Các câu đã lưu vẫn còn trong kho.',
									)
								)
									done()
							} else if (!dirty || confirm('Bỏ các thay đổi ở câu hỏi này?'))
								done()
						}}
					>
						{batch ? 'Dừng nhập' : 'Hủy'}
					</Button>
				</div>
			</fieldset>
		</form>
	)
}
