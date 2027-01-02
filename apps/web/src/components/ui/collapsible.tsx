import { ChevronDown } from 'lucide-react'
import { Collapsible as CollapsiblePrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import './disclosure.css'

export function Collapsible(
	props: ComponentProps<typeof CollapsiblePrimitive.Root>,
) {
	return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

export function CollapsibleTrigger({
	children,
	indicator = true,
	...props
}: ComponentProps<typeof CollapsiblePrimitive.Trigger> & {
	indicator?: boolean
}) {
	return (
		<CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props}>
			{children}
			{indicator && (
				<ChevronDown aria-hidden="true" className="disclosure-chevron" />
			)}
		</CollapsiblePrimitive.Trigger>
	)
}

export function CollapsibleContent(
	props: ComponentProps<typeof CollapsiblePrimitive.Content>,
) {
	return (
		<CollapsiblePrimitive.Content data-slot="collapsible-content" {...props} />
	)
}
