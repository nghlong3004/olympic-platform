import type * as React from 'react'
import { cn } from '@/lib/utils'

function Input({
	className,
	type,
	fieldSize = 'default',
	...props
}: React.ComponentProps<'input'> & { fieldSize?: 'default' | 'lg' }) {
	return (
		<input
			type={type}
			data-slot="input"
			className={cn(
				'w-full min-w-0 max-w-full rounded-control border border-field-border bg-surface text-base text-foreground placeholder:text-muted-foreground/85 transition-[color,border-color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-(--oh-opacity-disabled)',
				fieldSize === 'lg'
					? 'min-h-(--oh-control-large) px-3.5 py-2.5'
					: 'min-h-(--oh-control-height) px-3 py-2.5',
				'focus-visible:border-brand focus-visible:outline-(length:--oh-focus-width) focus-visible:outline-ring focus-visible:outline-offset-px',
				'aria-invalid:border-destructive',
				className,
			)}
			{...props}
		/>
	)
}

export { Input }
