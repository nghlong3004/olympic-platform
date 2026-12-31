import type { ReactNode } from 'react'
import summit from '@/assets/summit.svg'
import './auth.css'

export function AuthScene({ children }: { children: ReactNode }) {
	return (
		<div className="auth-scene">
			<div aria-hidden="true" className="auth-terrain">
				<span className="auth-glow" />
				<img alt="" width="2880" height="600" src={summit} />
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
