// shadcn/ui Sonner (New York), using the platform's theme store and design tokens.
import {
	CircleCheckIcon,
	InfoIcon,
	Loader2Icon,
	OctagonXIcon,
	TriangleAlertIcon,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { useAppearance } from '@/hooks/useAppearance'
import './sonner.css'

export function Toaster(props: ToasterProps) {
	const dark = useAppearance((state) => state.dark)
	return (
		<Sonner
			theme={dark ? 'dark' : 'light'}
			className="toaster group"
			icons={{
				success: <CircleCheckIcon className="icon-default" />,
				info: <InfoIcon className="icon-default" />,
				warning: <TriangleAlertIcon className="icon-default" />,
				error: <OctagonXIcon className="icon-default" />,
				loading: (
					<Loader2Icon className="icon-default motion-safe:animate-spin" />
				),
			}}
			style={
				{
					'--normal-bg': 'var(--oh-surface)',
					'--normal-text': 'var(--oh-text)',
					'--normal-border': 'var(--oh-line)',
					'--border-radius': 'var(--oh-radius-inset)',
				} as CSSProperties
			}
			{...props}
		/>
	)
}
