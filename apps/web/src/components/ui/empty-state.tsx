import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({
	icon: Icon,
	children,
	action,
}: {
	icon: LucideIcon
	children: ReactNode
	action?: ReactNode
}) {
	return (
		<div className="surface empty-state grid justify-items-center text-center content-center gap-3 py-8 [&>svg]:text-brand">
			<Icon aria-hidden="true" className="icon-large" />
			<p>{children}</p>
			{action}
		</div>
	)
}
