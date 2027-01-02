import type { ReactNode } from 'react'
import './auth.css'

export function AuthScene({
	children,
	background,
}: {
	children: ReactNode
	background: ReactNode
}) {
	return (
		<div className="auth-scene relative grid isolate overflow-clip">
			<div
				aria-hidden="true"
				className="auth-terrain pointer-events-none absolute inset-0 -z-10"
			>
				{background}
			</div>
			<div className="auth-wrap mx-auto grid items-center">
				<aside className="auth-story self-start">
					<p className="mb-4 text-small font-action uppercase tracking-[0.1em] text-ocean-accent">
						Trường Đại học Mỏ – Địa chất
					</p>
					<strong className="block leading-[1.07]">
						Chinh phục
						<br />
						<span>Olympic</span>
					</strong>
				</aside>
				<section className="auth-form panel min-w-0 self-center bg-surface border-border">
					{children}
				</section>
			</div>
		</div>
	)
}
