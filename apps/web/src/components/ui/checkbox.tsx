import { Check } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import {
	type Control,
	type FieldPath,
	type FieldValues,
	useController,
} from 'react-hook-form'
import { cn } from '@/lib/utils'

type CheckboxProps = Omit<
	ComponentProps<typeof CheckboxPrimitive.Root>,
	'checked' | 'onCheckedChange'
> & {
	checked: boolean
	onCheckedChange: (checked: boolean) => void
}

export function Checkbox({
	checked,
	onCheckedChange,
	className,
	...props
}: CheckboxProps) {
	return (
		<CheckboxPrimitive.Root
			data-slot="checkbox"
			{...props}
			className={cn(
				'relative inline-flex flex-none items-center justify-center align-middle me-1 size-(--oh-check-size) min-w-0 min-h-0 rounded-[4px] border border-field-border bg-surface text-primary-foreground data-[state=checked]:border-primary data-[state=checked]:bg-primary',
				className,
			)}
			checked={checked}
			onCheckedChange={(state) => onCheckedChange(state === true)}
		>
			<CheckboxPrimitive.Indicator>
				<Check aria-hidden="true" className="block size-[0.75em]" />
			</CheckboxPrimitive.Indicator>
		</CheckboxPrimitive.Root>
	)
}

export function FormCheckbox<T extends FieldValues>({
	control,
	name,
}: {
	control: Control<T>
	name: FieldPath<T>
}) {
	const { field } = useController({ control, name })
	return (
		<Checkbox
			checked={Boolean(field.value)}
			onCheckedChange={field.onChange}
			onBlur={field.onBlur}
			ref={field.ref}
		/>
	)
}
