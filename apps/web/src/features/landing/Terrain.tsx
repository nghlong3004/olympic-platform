import type { PointerEvent } from 'react'

// Project irregular elevation contours onto an oblique plane once at module load.
const contours = Array.from({ length: 33 }, (_, level) => {
	const t = level / 32
	const radius = 294 * (1 - 0.94 * t)
	const points = Array.from({ length: 128 }, (_, index) => {
		const a = (index * Math.PI) / 64
		const r =
			radius *
			(1 +
				0.12 * Math.cos(3 * a + t * 5) +
				0.07 * Math.sin(6 * a - t * 3) +
				0.035 * Math.sin(11 * a + t * 6))
		const x = 351 + 48 * t - 38 * Math.sin(t * 6) + r * Math.cos(a)
		const y = 350 - 230 * t + 0.39 * r * Math.sin(a)
		return [Math.round(x), Math.round(y)]
	})
	return { level, d: `M${points.join(' ')}Z` }
})

function followPointer(event: PointerEvent<SVGSVGElement>) {
	if (event.pointerType !== 'mouse') return
	const box = event.currentTarget.getBoundingClientRect()
	event.currentTarget.style.setProperty(
		'--x',
		String((event.clientX - box.left) / box.width - 0.5),
	)
	event.currentTarget.style.setProperty(
		'--y',
		String((event.clientY - box.top) / box.height - 0.5),
	)
}

export function Terrain() {
	return (
		<svg
			aria-hidden="true"
			className="terrain"
			viewBox="0 0 740 540"
			onPointerMove={followPointer}
			onPointerLeave={({ currentTarget }) => {
				currentTarget.style.removeProperty('--x')
				currentTarget.style.removeProperty('--y')
			}}
		>
			<defs>
				<linearGradient id="ridge" x2="1" y2=".28">
					<stop stopColor="var(--oh-hero-art-top-face)" />
					<stop offset=".45" stopColor="var(--oh-blue)" />
					<stop offset="1" stopColor="var(--oh-navy)" />
				</linearGradient>
				<linearGradient id="sunrise" x2="0" y2="1">
					<stop stopColor="var(--oh-orange)" />
					<stop offset="1" stopColor="var(--oh-peach)" />
				</linearGradient>
				<g id="quartz">
					<path
						fill="var(--oh-blue)"
						d="M0 -38 20 -10 12 23 0 34 -18 12 -16 -14Z"
					/>
					<path fill="var(--oh-ice)" d="M0 -38 4 -9 -16 -14Z" />
					<path
						fill="var(--oh-hero-art-top-face)"
						d="M0 -38 20 -10 4 -9 0 34 -16 -14 4 -9Z"
					/>
					<path fill="var(--oh-navy)" d="M0 34 20 -10 12 23Z" />
				</g>
			</defs>
			<g className="terrain-sky">
				<circle cx="529" cy="217" r="117" fill="url(#sunrise)" />
				<g stroke="var(--oh-brand)" strokeOpacity=".25" fill="none">
					<circle cx="529" cy="217" r="138" strokeDasharray="3 7" />
					<ellipse
						cx="365"
						cy="350"
						rx="348"
						ry="151"
						transform="rotate(-9 365 350)"
					/>
					<path d="M107 175h24m-12-12v24M578 448h24m-12-12v24M295 54h16m-8-8v16" />
				</g>
			</g>
			<g className="terrain-land">
				<g className="terrain-rise">
					{contours.map(({ level, d }) => (
						<path
							key={level}
							d={d}
							fill="url(#ridge)"
							stroke="var(--oh-ice)"
							strokeOpacity={level % 4 === 0 ? 0.85 : 0.42}
							strokeWidth="1.4"
						/>
					))}
					<path
						className="terrain-route"
						d="M214 410 C375 427 487 377 367 360 S163 299 301 280 S466 246 374 214 S325 160 382 147 Q424 140 409 120"
						fill="none"
						stroke="var(--oh-peach)"
						strokeWidth="5"
						strokeLinecap="round"
						pathLength="1"
					/>
					<g fill="var(--oh-orange)" stroke="var(--oh-ice)" strokeWidth="4">
						<circle cx="214" cy="410" r="9" />
						<circle cx="301" cy="280" r="8" />
						<circle cx="374" cy="214" r="7" />
					</g>
					<path
						stroke="var(--oh-landing-ink)"
						strokeWidth="4"
						d="M409 120V36"
					/>
					<path
						fill="var(--oh-orange)"
						d="M411 36q21 -9 42 0t39 0l-11 17 11 18q-18 9-39 0t-42 0Z"
					/>
				</g>
			</g>
			<g className="terrain-gems">
				<g className="terrain-drift">
					<use
						href="#quartz"
						transform="translate(189 159) rotate(-17) scale(1.24)"
					/>
					<use
						href="#quartz"
						transform="translate(678 248) rotate(23) scale(.78)"
					/>
					<use
						href="#quartz"
						transform="translate(70 448) rotate(14) scale(.6)"
					/>
				</g>
			</g>
		</svg>
	)
}
