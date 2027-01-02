import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
	"inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-sm font-action leading-action whitespace-nowrap transition-[color,background-color,border-color,transform] outline-none focus-visible:outline-(length:--oh-focus-width) focus-visible:outline-ring focus-visible:outline-offset-(length:--oh-focus-offset) disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-(--oh-opacity-disabled) aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0",
	{
		variants: {
			variant: {
				default:
					'bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground hover:no-underline disabled:bg-accent disabled:text-muted-foreground motion-safe:active:not-disabled:scale-[0.98]',
				destructive:
					'bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground hover:no-underline motion-safe:active:not-disabled:scale-[0.98]',
				outline:
					'border border-border bg-surface text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground hover:no-underline',
				secondary:
					'border border-border bg-transparent [a&]:bg-surface text-foreground hover:bg-accent hover:no-underline aria-pressed:bg-accent aria-pressed:text-brand aria-pressed:border-brand motion-safe:active:not-disabled:scale-[0.98]',
				ghost:
					'bg-transparent text-brand hover:text-brand-hover disabled:text-muted-foreground',
				icon: 'bg-transparent text-muted-foreground hover:bg-accent hover:text-brand-hover',
				link: 'text-brand underline-offset-4 hover:text-brand-hover hover:underline',
				unstyled: '',
			},
			size: {
				default: 'w-fit max-w-full min-h-(--oh-control-height) px-4 py-2.5',
				lg: 'w-full min-h-(--oh-control-large) px-4 py-2.5',
				plain: 'min-h-(--oh-control-height) p-0',
				sm: 'min-h-(--oh-control-height) gap-1.5 px-3 py-2 text-small',
				xs: "min-h-8 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
				icon: 'size-(--oh-control-height) p-0',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
)

function Button({
	className,
	variant = 'default',
	size = 'default',
	asChild = false,
	...props
}: React.ComponentProps<'button'> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean
	}) {
	const Comp = asChild ? Slot.Root : 'button'

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			className={
				variant === 'unstyled'
					? className
					: cn(buttonVariants({ variant, size, className }))
			}
			{...props}
		/>
	)
}

export { Button }
