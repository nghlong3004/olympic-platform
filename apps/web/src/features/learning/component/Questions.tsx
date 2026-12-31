import { useState, Suspense } from 'react'
import { ChevronDown, Copy, FileInput, Plus, Search, Inbox } from 'lucide-react'
import { DocumentDialog } from '@/features/documents'
import { Skeleton } from '@/components/ui/skeleton'
import type { LearningQuestion, QuestionDraft } from '@/generated/model'
import { Select } from './controls'
import { QuestionForm } from './QuestionForm'
import { ReviewDecision } from './ReviewDecision'
import { kinds, subjects, useCommand } from '../lib/shared'
import { parseQuestions, type QuestionText } from '../lib/parseQuestions'

type Draft = { source?: Partial<QuestionDraft>; title: string }
type Batch = {
	items: QuestionText[]
	heading: string
	index: number
	subject?: string
	topic?: string
}
const pageSize = 20
export function Questions({ questions }: { questions: LearningQuestion[] }) {
	const [editing, edit] = useState<Draft>()
	const [batch, stage] = useState<Batch>()
	const [reader, open] = useState(false)
	const [recent, pin] = useState<string[]>([])
	const [term, search] = useState('')
	const [subject, filter] = useState('')
	const [pending, toggle] = useState(false)
	const [limit, more] = useState(pageSize)
	const query = term.trim().toLocaleLowerCase('vi')
	const filtered = questions.filter(
		(q) =>
			q.pending === pending &&
			(!subject || q.subject === subject) &&
			(!query ||
				`${q.text} ${q.topic}`.toLocaleLowerCase('vi').includes(query)),
	)
	const byID = new Map(filtered.map((q) => [q.id, q]))
	const pinned = recent.flatMap((id) => {
		const q = byID.get(id)
		if (!q) return []
		byID.delete(id)
		return [q]
	})
	const list = [...pinned, ...byID.values()]
	function created(id: string) {
		pin((ids) => [id, ...ids.slice(0, pageSize - 1)])
		toggle(false)
		search('')
		filter('')
		more(pageSize)
	}
	function fromText(value: string) {
		const { heading, items } = parseQuestions(value)
		if (!items.length || items.length > 200) {
			return 'Chọn từ 1 đến 200 câu cho mỗi lần nhập.'
		}
		open(false)
		stage({ items, heading, index: 0, subject: subject || 'ALG' })
		window.scrollTo(0, 0)
	}
	if (batch)
		return (
			<Imported
				key={batch.index}
				batch={batch}
				stage={stage}
				created={created}
			/>
		)
	if (editing)
		return (
			<QuestionForm
				{...editing}
				done={(_, id) => {
					if (id) created(id)
					edit(undefined)
					window.scrollTo(0, 0)
				}}
			/>
		)
	return (
		<section className="stack question-bank">
			<div className="cluster bank-actions">
				<button
					type="button"
					className="primary"
					onClick={() =>
						edit({
							source: { subject: subject || 'ALG' },
							title: 'Câu hỏi mới',
						})
					}
				>
					<Plus className="icon-default" />
					Tạo câu hỏi
				</button>
				<button type="button" className="secondary" onClick={() => open(true)}>
					<FileInput className="icon-default" />
					Nhập từ PDF hoặc ảnh
				</button>
				<button
					type="button"
					className="secondary"
					onClick={() => {
						toggle(!pending)
						more(pageSize)
						search('')
						filter('')
					}}
				>
					<Inbox className="icon-default" />
					{pending
						? 'Về kho'
						: `Chờ duyệt (${questions.filter((q) => q.pending).length})`}
				</button>
			</div>
			{reader && (
				<Suspense fallback={<Skeleton />}>
					<DocumentDialog onInsert={fromText} onClose={() => open(false)} />
				</Suspense>
			)}
			<div className="cluster bank-filter">
				<div className="study-search">
					<Search className="icon-default" />
					<input
						type="search"
						aria-label="Tìm câu hỏi"
						placeholder="Tìm câu hỏi, chuyên đề"
						value={term}
						onChange={(e) => {
							search(e.target.value)
							more(pageSize)
						}}
					/>
				</div>
				<Select
					label="Môn"
					value={subject}
					change={(v) => {
						filter(v)
						more(pageSize)
					}}
					all="Mọi môn"
					options={subjects}
				/>
			</div>
			{list.length ? (
				<p className="muted">
					{list.length} câu hỏi {pending ? 'chờ duyệt' : 'trong kho'}
				</p>
			) : (
				<p className="surface">
					{pending && !query && !subject
						? 'Không có câu hỏi chờ duyệt.'
						: 'Không có câu hỏi phù hợp.'}
				</p>
			)}
			{list.slice(0, limit).map((q) => (
				<QuestionCard
					key={q.id}
					q={q}
					recent={recent.includes(q.id)}
					copy={() => {
						edit({ source: q, title: 'Tạo bản sao' })
						window.scrollTo(0, 0)
					}}
				/>
			))}
			{list.length > limit && (
				<button
					type="button"
					className="secondary"
					onClick={() => more(limit + pageSize)}
				>
					Xem thêm {Math.min(pageSize, list.length - limit)} câu
				</button>
			)}
		</section>
	)
}

function Imported({
	batch,
	stage,
	created,
}: {
	batch: Batch
	created: (id: string) => void
	stage: (next?: Batch) => void
}) {
	const { items, index, subject, topic } = batch
	const { text, choices } = items[index]
	const source = {
		text,
		subject,
		topic,
		kind: choices.length ? 'choice' : 'essay',
		options: choices.map((text, i) => ({ code: 'ABCDEF'[i], text })),
		answer: '',
	}
	function next(saved?: QuestionDraft) {
		if (index + 1 === items.length) stage()
		else
			stage({
				...batch,
				index: index + 1,
				subject: saved?.subject ?? subject,
				topic: saved?.topic ?? topic,
			})
		window.scrollTo(0, 0)
	}
	return (
		<QuestionForm
			source={source}
			title="Kiểm tra câu hỏi"
			batch={{
				heading: batch.heading,
				index: index + 1,
				total: items.length,
				skip: () => next(),
			}}
			done={(saved, id) => {
				if (id) created(id)
				if (saved) next(saved)
				else stage()
			}}
		/>
	)
}

function QuestionCard({
	q,
	copy,
	recent,
}: {
	q: LearningQuestion
	recent: boolean
	copy: () => void
}) {
	const command = useCommand()
	const [declining, decline] = useState(false)
	return (
		<article className="surface question-card">
			<div>
				<small>
					{recent && <span className="badge">Vừa thêm</span>}
					{subjects[q.subject]} · {q.topic} · {kinds[q.kind]}{' '}
					{q.reserved
						? ' · Đang dùng trong đề thi'
						: q.previouslySeen
							? ' · Đã dùng hoặc do sinh viên đóng góp'
							: ''}
				</small>
				<details>
					<summary>
						<ChevronDown className="icon-default" />
						<span>{q.text}</span>
					</summary>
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
			</div>
			{!q.pending ? (
				<button type="button" className="secondary" onClick={copy}>
					<Copy className="icon-small" />
					Tạo bản sao
				</button>
			) : declining ? (
				<ReviewDecision
					action="decline"
					id={q.id}
					cancel={() => decline(false)}
				/>
			) : (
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
						type="button"
						className="danger"
						disabled={command.isPending}
						onClick={() => decline(true)}
					>
						Từ chối
					</button>
				</div>
			)}
		</article>
	)
}
