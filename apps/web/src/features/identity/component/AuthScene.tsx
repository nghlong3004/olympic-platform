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
		<div className="auth-scene">
			<div aria-hidden="true" className="auth-terrain">
				{background}
			</div>
			<div className="auth-wrap">
				<aside className="auth-story">
					<p>Trường Đại học Mỏ – Địa chất</p>
					<strong>
						Chinh phục
						<br />
						<span>Olympic</span>
					</strong>
				</aside>
				<section className="auth-form panel">{children}</section>
			</div>
		</div>
	)
}
