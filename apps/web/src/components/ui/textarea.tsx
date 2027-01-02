import type * as React from 'react'
import { cn } from '@/lib/utils'

function Textarea({
	className,
	...props
}: React.ComponentProps<'textarea'>) {
	return (
		<textarea
			data-slot="textarea"
			className={cn(
				'w-full max-w-full min-h-(--oh-textarea-height) resize-y rounded-control border border-field-border bg-surface px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground/85 transition-[color,border-color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-(--oh-opacity-disabled)',
				'focus-visible:border-brand focus-visible:outline-(length:--oh-focus-width) focus-visible:outline-ring focus-visible:outline-offset-px',
				'aria-invalid:border-destructive',
				className,
			)}
			{...props}
		/>
	)
}

export { Textarea }
