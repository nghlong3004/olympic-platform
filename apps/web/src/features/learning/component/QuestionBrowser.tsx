import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { useQuestionBrowser } from '../lib/useQuestionBrowser'
type Browser = ReturnType<typeof useQuestionBrowser>
export function BankSearch({ bank }: { bank: Browser }) {
	return (
		<Input
			platform
			type="search"
			aria-label="Tìm câu hỏi"
			maxLength={300}
			placeholder="Tìm câu hỏi, chuyên đề"
			value={bank.term}
			onChange={(e) => bank.search(e.target.value)}
			onKeyDown={(e) => {
				if (e.key === 'Enter') e.preventDefault()
			}}
		/>
	)
}
export function BankStatus({ bank }: { bank: Browser }) {
	if (bank.loading) return <Skeleton shape="rows" />
	if (bank.query.isError)
		return (
			<div role="alert">
				Chưa tải được câu hỏi.{' '}
				<Button
					variant="platform"
					type="button"
					className="secondary"
					onClick={() => bank.query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	if (!bank.questions.length)
		return <p className="muted">Không có câu hỏi phù hợp.</p>
	return null
}
export function BankMore({ bank }: { bank: Browser }) {
	if (bank.loading || !bank.query.hasNextPage) return null
	return (
		<Button
			variant="platform"
			className="secondary"
			type="button"
			disabled={bank.query.isFetching}
			onClick={() => bank.query.fetchNextPage()}
		>
			Xem thêm{' '}
			{Math.min(
				bank.query.data?.pages[0].size ?? 20,
				bank.total - bank.questions.length,
			)}{' '}
			câu
		</Button>
	)
}
