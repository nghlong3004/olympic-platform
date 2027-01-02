import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { useQuestionBrowser } from '../lib/useQuestionBrowser'
import { useState, Suspense } from 'react'
import { ChevronDown, Copy, FileInput, Plus, Search, Inbox } from 'lucide-react'
import type { Guide } from '@/features/materials'
import { DocumentDialog } from '@/features/documents'
import { Skeleton } from '@/components/ui/skeleton'
import type { LearningQuestion, QuestionDraft } from '@/generated/model'
import { Select } from './controls'
import { BankMore, BankStatus, BankSearch } from './QuestionBrowser'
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
export function Questions({
	guide,
	review = false,
}: {
	guide?: Guide
	review?: boolean
}) {
	const [editing, edit] = useState<Draft>()
	const [batch, stage] = useState<Batch>()
	const [reader, open] = useState(false)
	const [recent, pin] = useState<string[]>([])
	const [subject, filter] = useState(guide?.subject ?? '')
	const topic = subject === guide?.subject ? guide.topic : undefined
	const [pending, toggle] = useState(review)
	const bank = useQuestionBrowser({
		subject,
		pending,
		recent,
		enabled: !editing && !batch,
	})
	const { search, questions: list } = bank
	function created(id: string) {
		pin((ids) => [id, ...ids.slice(0, pageSize - 1)])
		toggle(false)
		search('')
		filter(guide?.subject ?? '')
	}
	function fromText(value: string) {
		const { heading, items } = parseQuestions(value)
		if (!items.length || items.length > 200) {
			return 'Chọn từ 1 đến 200 câu cho mỗi lần nhập.'
		}
		open(false)
		stage({ items, heading, index: 0, subject: subject || 'ALG', topic })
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
				<Button
					variant="platform"
					type="button"
					className="primary"
					onClick={() =>
						edit({
							source: { subject: subject || 'ALG', topic },
							title: 'Câu hỏi mới',
						})
					}
				>
					<Plus className="icon-default" />
					Tạo câu hỏi
				</Button>
				<Button
					variant="platform"
					type="button"
					className="secondary"
					onClick={() => open(true)}
				>
					<FileInput className="icon-default" />
					Nhập từ PDF hoặc ảnh
				</Button>
				<Button
					variant="platform"
					type="button"
					className="secondary"
					onClick={() => {
						toggle(!pending)

						search('')
						filter('')
					}}
				>
					<Inbox className="icon-default" />
					{pending ? 'Về kho' : `Chờ duyệt (${bank.pending ?? '…'})`}
				</Button>
			</div>
			{reader && (
				<Suspense fallback={<Skeleton />}>
					<DocumentDialog onInsert={fromText} onClose={() => open(false)} />
				</Suspense>
			)}
			<div className="cluster bank-filter">
				<div className="study-search">
					<Search className="icon-default" />
					<BankSearch bank={bank} />
				</div>
				<Select
					label="Môn"
					value={subject}
					change={(v) => {
						filter(v)
					}}
					all="Mọi môn"
					options={subjects}
				/>
			</div>
			<BankStatus bank={bank} />
			{list.length > 0 && (
				<p className="muted">
					{bank.total} câu hỏi {pending ? 'chờ duyệt' : 'trong kho'}
				</p>
			)}
			{list.map((q) => (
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
			<BankMore bank={bank} />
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
				<Collapsible>
					<CollapsibleTrigger indicator={false}>
						<ChevronDown className="icon-default" />
						<span>{q.text}</span>
					</CollapsibleTrigger>
					<CollapsibleContent forceMount>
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
					</CollapsibleContent>
				</Collapsible>
			</div>
			{!q.pending ? (
				<Button
					variant="platform"
					type="button"
					className="secondary"
					onClick={copy}
				>
					<Copy className="icon-small" />
					Tạo bản sao
				</Button>
			) : declining ? (
				<ReviewDecision
					action="decline"
					id={q.id}
					cancel={() => decline(false)}
				/>
			) : (
				<div className="cluster">
					<Button
						variant="platform"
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
					</Button>
					<Button
						variant="platform"
						type="button"
						className="danger"
						disabled={command.isPending}
						onClick={() => decline(true)}
					>
						Từ chối
					</Button>
				</div>
			)}
		</article>
	)
}
