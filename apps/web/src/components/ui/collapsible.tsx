import { ChevronDown } from 'lucide-react'
import { Collapsible as CollapsiblePrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Collapsible(
	props: ComponentProps<typeof CollapsiblePrimitive.Root>,
) {
	return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

export function CollapsibleTrigger({
	children,
	className,
	indicator = true,
	...props
}: ComponentProps<typeof CollapsiblePrimitive.Trigger> & {
	indicator?: boolean
}) {
	return (
		<CollapsiblePrimitive.Trigger
			data-slot="collapsible-trigger"
			className={cn('group min-h-(--oh-control-height) text-start', className)}
			{...props}
		>
			{children}
			{indicator && (
				<ChevronDown
					aria-hidden="true"
					className="disclosure-chevron size-[1em] flex-none transition-transform group-data-[state=open]:rotate-180"
				/>
			)}
		</CollapsiblePrimitive.Trigger>
	)
}

export function CollapsibleContent({
	className,
	...props
}: ComponentProps<typeof CollapsiblePrimitive.Content>) {
	return (
		<CollapsiblePrimitive.Content
			data-slot="collapsible-content"
			className={cn('data-[state=closed]:hidden', className)}
			{...props}
		/>
	)
}
