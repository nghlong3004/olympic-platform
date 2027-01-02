import { Accordion as AccordionPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Accordion(
	props: ComponentProps<typeof AccordionPrimitive.Root>,
) {
	return <AccordionPrimitive.Root data-slot="accordion" {...props} />
}

export function AccordionItem(
	props: ComponentProps<typeof AccordionPrimitive.Item>,
) {
	return <AccordionPrimitive.Item data-slot="accordion-item" {...props} />
}

export function AccordionTrigger({
	className,
	...props
}: ComponentProps<typeof AccordionPrimitive.Trigger>) {
	return (
		<AccordionPrimitive.Header className="accordion-heading m-0 font-[inherit]">
			<AccordionPrimitive.Trigger
				data-slot="accordion-trigger"
				className={cn('min-h-(--oh-control-height) text-start', className)}
				{...props}
			/>
		</AccordionPrimitive.Header>
	)
}

export function AccordionContent(
	props: ComponentProps<typeof AccordionPrimitive.Content>,
) {
	return <AccordionPrimitive.Content data-slot="accordion-content" {...props} />
}
