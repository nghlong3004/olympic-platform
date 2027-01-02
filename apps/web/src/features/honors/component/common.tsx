import { Button } from '@/components/ui/button'
import { Select, SelectItem } from '@/components/ui/select'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { User } from '@/features/identity'
import { recentList } from '@/lib/query'
import { api } from '@/lib/api'
import { subjects } from '../lib/format'
export type Props = { path: string; user: User | null }
export function Resource<T>({
	url,
	user,
	children,
}: {
	url: string
	user: User | null
	children: (data: T) => ReactNode
}) {
	const query = useQuery({
		queryKey: ['honors', url, user?.id, user?.role],
		...(url === '/honors' ? recentList : {}),
		queryFn: () => api.get<T>(url),
		retry: false,
	})
	if (query.isError)
		return (
			<section className="surface stack">
				<p role="alert">{query.error.message}</p>
				<div className="cluster">
					<Button
						variant="ghost" size="plain"
						type="button"
						onClick={() => query.refetch()}
					>
						Thử lại
					</Button>
					<Link to="/">Trang chủ</Link>
				</div>
			</section>
		)
	if (query.isPending) return <Skeleton shape="rows" />
	return children(query.data)
}
export function Choice({
	label,
	values,
	value,
	onChange,
	all = false,
}: {
	label: string
	values: string[]
	value: string
	onChange: (next: string) => void
	all?: boolean
}) {
	return (
		<label>
			{label}
			<Select value={value} onValueChange={(value) => onChange(value)}>
				{all && <SelectItem value="">Tất cả</SelectItem>}
				{values.map((v) => (
					<SelectItem key={v} value={v}>
						{subjects[v] ?? v}
					</SelectItem>
				))}
			</Select>
		</label>
	)
}
