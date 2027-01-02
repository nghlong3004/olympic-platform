import { Button } from '@/components/ui/button'
import { Select as UISelect, SelectItem } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { LearningQuestion } from '@/generated/model'
import { validNumber } from '../lib/shared'
export function Load<T>({
	query,
	shape = 'rows',
	waitForRefresh = false,
	children,
}: {
	query: UseQueryResult<T>
	waitForRefresh?: boolean
	shape?: 'panel' | 'rows'
	children: (v: T) => ReactNode
}) {
	// A runner snapshots the first list it receives. Wait for an invalidated
	// list to refresh before mounting it, then keep the active exercise intact.
	if (
		query.isPending ||
		(waitForRefresh && query.isFetching && !query.isFetchedAfterMount)
	)
		return <Skeleton shape={shape} />
	if (query.isError)
		return (
			<div className="surface stack" role="alert">
				{query.error.message}
				<Button
					variant="platform"
					type="button"
					className="secondary"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	return children(query.data)
}
export function Select({
	label,
	options,
	value,
	change,
	all,
}: {
	label: string
	options: Record<string, string> | string[]
	value: string
	change: (v: string) => void
	all?: string
}) {
	const list = Array.isArray(options)
		? options.map((v) => [v, v])
		: Object.entries(options)
	return (
		<UISelect
			aria-label={label}
			value={value}
			onValueChange={(value) => change(value)}
		>
			{all && <SelectItem value="">{all}</SelectItem>}
			{list.map(([v, text]) => (
				<SelectItem key={v} value={v}>
					{text}
				</SelectItem>
			))}
		</UISelect>
	)
}
export function Answer({
	q,
	value,
	change,
	disabled = false,
}: {
	q: LearningQuestion
	value: string
	change: (s: string) => void
	disabled?: boolean
}) {
	return (
		<section className="stack">
			<h2 className="study-text">{q.text}</h2>
			{q.kind === 'choice' ? (
				<div className="study-options">
					{q.options.map((o) => (
						<label key={o.code}>
							<input
								disabled={disabled}
								type="radio"
								checked={value === o.code}
								name={q.id}
								onChange={() => change(o.code)}
							/>
							<strong>{o.code}.</strong> {o.text}
						</label>
					))}
				</div>
			) : q.kind === 'number' ? (
				<label>
					Đáp án số
					<Input
						platform
						disabled={disabled}
						inputMode="decimal"
						maxLength={100}
						placeholder="Ví dụ 2,5"
						value={value}
						onChange={(e) => change(e.target.value)}
					/>
					{value && !validNumber(value) && (
						<span role="alert">Hãy nhập số hữu hạn.</span>
					)}
				</label>
			) : (
				<label>
					Trình bày lời giải
					<Textarea
						platform
						disabled={disabled}
						maxLength={5000}
						rows={8}
						value={value}
						onChange={(e) => change(e.target.value)}
					/>
					{value.length}/5.000 ký tự
				</label>
			)}
		</section>
	)
}
