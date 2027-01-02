import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import {
	type ComponentProps,
	type ReactNode,
	useCallback,
	useRef,
	useState,
} from 'react'
import {
	type Control,
	type FieldPath,
	type FieldValues,
	type UseControllerProps,
	useController,
} from 'react-hook-form'
import { cn } from '@/lib/utils'

// Radix reserves the empty string for displaying the placeholder.
const itemPrefix = 'option:'
const itemValue = (value: string) => itemPrefix + value

type SelectProps = Omit<
	ComponentProps<typeof SelectPrimitive.Trigger>,
	'defaultValue' | 'value' | 'onChange'
> & {
	value?: string | number
	defaultValue?: string
	onValueChange?: (value: string) => void
}

export function Select({
	children,
	className,
	disabled,
	defaultValue = '',
	name,
	value,
	onValueChange,
	ref,
	...props
}: SelectProps) {
	const [dialog, setDialog] = useState<HTMLElement | null>(null)
	const [selection, setSelection] = useState(defaultValue)
	const trigger = useRef<HTMLButtonElement>(null)
	const setTrigger = useCallback(
		(element: HTMLButtonElement | null) => {
			trigger.current = element
			if (typeof ref === 'function') return ref(element)
			if (ref) ref.current = element
		},
		[ref],
	)
	const currentValue = String(value ?? selection)

	return (
		<SelectPrimitive.Root
			value={itemValue(currentValue)}
			onOpenChange={(open) => {
				if (open)
					setDialog(
						trigger.current?.closest(
							'dialog[open], [data-slot="dialog-content"]',
						) ?? null,
					)
			}}
			onValueChange={(item) => {
				const next = item.slice(itemPrefix.length)
				if (value === undefined) setSelection(next)
				onValueChange?.(next)
			}}
			disabled={disabled}
		>
			<SelectPrimitive.Trigger
				{...props}
				ref={setTrigger}
				data-slot="select-trigger"
				className={cn(
					'justify-between max-w-full min-w-0 min-h-(--oh-control-height) gap-2 text-start text-foreground bg-surface border border-field-border rounded-control px-3 py-2.5 text-base [&>span]:overflow-hidden [&>span]:text-ellipsis [&>span]:whitespace-nowrap aria-invalid:border-destructive focus-visible:border-brand focus-visible:outline-offset-px',
					className,
				)}
			>
				<SelectPrimitive.Value />
				<SelectPrimitive.Icon asChild>
					<ChevronDown
						aria-hidden="true"
						className="select-icon size-[1em] flex-none"
					/>
				</SelectPrimitive.Icon>
			</SelectPrimitive.Trigger>
			{name && <input type="hidden" name={name} value={currentValue} />}
			<SelectPrimitive.Portal container={dialog ?? undefined}>
				<SelectPrimitive.Content
					position="popper"
					sideOffset={4}
					className="select-content z-70 min-w-(--radix-select-trigger-width) max-w-(--radix-select-content-available-width) max-h-(--radix-select-content-available-height) overflow-hidden text-foreground bg-surface border border-field-border rounded-control p-1 text-base"
				>
					<SelectPrimitive.ScrollUpButton className="select-scroll flex items-center justify-center gap-2 min-h-(--oh-control-height)">
						<ChevronUp
							aria-hidden="true"
							className="select-icon size-[1em] flex-none"
						/>
					</SelectPrimitive.ScrollUpButton>
					<SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
					<SelectPrimitive.ScrollDownButton className="select-scroll flex items-center justify-center gap-2 min-h-(--oh-control-height)">
						<ChevronDown
							aria-hidden="true"
							className="select-icon size-[1em] flex-none"
						/>
					</SelectPrimitive.ScrollDownButton>
				</SelectPrimitive.Content>
			</SelectPrimitive.Portal>
		</SelectPrimitive.Root>
	)
}

export function SelectItem({
	value,
	children,
}: {
	value?: string | number
	children: ReactNode
}) {
	const text =
		typeof children === 'string' || typeof children === 'number' ? children : ''
	return (
		<SelectPrimitive.Item
			value={itemValue(String(value ?? text))}
			className="select-item flex items-center justify-between gap-2 min-h-(--oh-control-height) rounded-control px-3 outline-none data-[highlighted]:bg-accent data-[highlighted]:text-brand"
		>
			<SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
			<SelectPrimitive.ItemIndicator>
				<Check
					aria-hidden="true"
					className="select-icon size-[1em] flex-none"
				/>
			</SelectPrimitive.ItemIndicator>
		</SelectPrimitive.Item>
	)
}

export function FormSelect<T extends FieldValues, N extends FieldPath<T>>({
	control,
	name,
	rules,
	onValueChange,
	...props
}: Omit<SelectProps, 'value' | 'onValueChange' | 'ref' | 'onBlur'> & {
	control: Control<T>
	name: N
	rules?: UseControllerProps<T, N>['rules']
	onValueChange?: (value: string) => void
}) {
	const { field, fieldState } = useController({ control, name, rules })
	return (
		<Select
			{...props}
			ref={field.ref}
			value={field.value ?? ''}
			onBlur={field.onBlur}
			aria-invalid={fieldState.invalid || undefined}
			onValueChange={(value) => {
				field.onChange(value)
				onValueChange?.(value)
			}}
		/>
	)
}
