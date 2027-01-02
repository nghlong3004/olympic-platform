import { Check } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import {
	type Control,
	type FieldPath,
	type FieldValues,
	useController,
} from 'react-hook-form'
import './checkbox.css'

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
	...props
}: CheckboxProps) {
	return (
		<CheckboxPrimitive.Root
			data-slot="checkbox"
			{...props}
			checked={checked}
			onCheckedChange={(state) => onCheckedChange(state === true)}
		>
			<CheckboxPrimitive.Indicator>
				<Check aria-hidden="true" />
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
