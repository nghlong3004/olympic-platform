import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
	return <DialogPrimitive.Root {...props} />
}
export function DialogTrigger(
	props: ComponentProps<typeof DialogPrimitive.Trigger>,
) {
	return <DialogPrimitive.Trigger {...props} />
}
export function DialogClose(
	props: ComponentProps<typeof DialogPrimitive.Close>,
) {
	return <DialogPrimitive.Close {...props} />
}
export function DialogTitle(
	props: ComponentProps<typeof DialogPrimitive.Title>,
) {
	return <DialogPrimitive.Title {...props} />
}

export function DialogContent({
	className,
	...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
	return (
		<DialogPrimitive.Portal>
			<DialogPrimitive.Overlay className="dialog-overlay fixed inset-0 z-60 bg-backdrop backdrop-blur-[5px]" />
			<DialogPrimitive.Content
				data-slot="dialog-content"
				className={cn(
					'fixed top-1/2 left-1/2 z-61 max-h-[min(90dvh,100%)] -translate-x-1/2 -translate-y-1/2 overflow-auto',
					className,
				)}
				{...props}
			/>
		</DialogPrimitive.Portal>
	)
}
