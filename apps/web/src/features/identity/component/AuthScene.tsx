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
					<strong>
						Olympic
						<br />
						sinh viên
					</strong>
					<p>Trường Đại học Mỏ – Địa chất</p>
					<svg viewBox="0 0 360 90" aria-hidden="true" fill="none">
						<path
							d="M1 57C46 97 159 87 170 46C181 6 130 12 142 41C156 77 249 44 303 21"
							stroke="currentColor"
							strokeWidth="2"
							strokeDasharray="5 8"
							strokeLinecap="round"
						/>
						<path d="M284 14 359 1 306 32Z" fill="var(--oh-landing-stroke)" />
						<path d="M306 32 359 1 313 51Z" fill="var(--oh-hero-reward-text)" />
						<path d="M314 30 359 1 336 45Z" fill="var(--oh-orange)" />
						<path d="M314 30 313 51 321 35Z" fill="var(--oh-landing-stroke)" />
					</svg>
				</aside>
				<section className="auth-form panel">{children}</section>
			</div>
		</div>
	)
}
