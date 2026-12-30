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
		<div className="surface empty-state">
			<Icon aria-hidden="true" className="icon-large" />
			<p>{children}</p>
			{action}
		</div>
	)
}
