import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import './dialog.css'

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

export function DialogContent(
	props: ComponentProps<typeof DialogPrimitive.Content>,
) {
	return (
		<DialogPrimitive.Portal>
			<DialogPrimitive.Overlay className="dialog-overlay" />
			<DialogPrimitive.Content data-slot="dialog-content" {...props} />
		</DialogPrimitive.Portal>
	)
}
