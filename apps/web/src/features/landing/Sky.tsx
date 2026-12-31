import { useLayoutEffect, useRef, useState } from 'react'

function flightPath(w: number, h: number, variant: number) {
	const y = h * 0.55
	const r = Math.min(h * 0.32, w * 0.1)
	const x = w * 0.63
	const start = `M-45 ${h * 0.75}`
	const end = `${w + Math.max(120, w * 0.3)} ${h * 0.18}`
	if (variant === 0)
		return `${start} C${w * 0.2} ${h * 0.9} ${x - r} ${y} ${x} ${y} c${2 * r} 0 ${2 * r} ${-r * 1.25} 0 ${-r * 1.25} s${-r * 2} ${r * 1.25} 0 ${r * 1.25} Q${w * 0.9} ${y} ${end}`
	if (variant === 1)
		return `${start} Q${w * 0.3} ${-h * 0.3} ${w * 0.6} ${y} T${end}`
	return `${start} C${w * 0.23} ${y} ${x} ${h * 0.04} ${end}`
}

function Plane({ far = false }: { far?: boolean }) {
	const sky = useRef<HTMLDivElement>(null)
	const [size, setSize] = useState({ width: 0, height: 0 })
	const [variant, setVariant] = useState(far ? 2 : 0)
	useLayoutEffect(() => {
		if (!sky.current) return
		const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect))
		observer.observe(sky.current)
		return () => observer.disconnect()
	}, [])
	// Resolve a complete path before takeoff. Both the jet and the fading
	// strokes advance over its arc length on the same animation timeline.
	const path = flightPath(size.width, size.height, variant)
	return (
		<div ref={sky} className={far ? 'plane-sky far-flight' : 'plane-sky'}>
			{size.width > 0 && (
				<>
					<svg width="100%" height="100%">
						<title>Vệt khói máy bay</title>
						{[0.15, 0.075].map((length) => (
							<path
								key={length}
								d={path}
								pathLength="1"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.35"
								strokeLinecap="round"
								strokeOpacity=".23"
								strokeDasharray={`${length} 1`}
								className="contrail"
								style={
									{
										'--start': `${length}px`,
										'--end': `${length - 1}px`,
									} as React.CSSProperties
								}
							/>
						))}
					</svg>
					<span
						className="night-plane"
						style={{ offsetPath: `path('${path}')` }}
						onAnimationIteration={(event) => {
							// The wing light has a separate, faster animation that bubbles.
							if (
								event.target !== event.currentTarget ||
								event.animationName !== 'pilot'
							)
								return
							setVariant((variant + 1 + Math.floor(Math.random() * 2)) % 3)
						}}
					>
						<span className="wing-light" />
					</span>
				</>
			)}
		</div>
	)
}

// The sky stays behind both landscapes, so flights survive the section boundary.
export function Sky() {
	return (
		<div className="landing-sky" aria-hidden="true">
			<div className="sky-twilight" />
			<div className="sky-dawn" />
			<div className="night-sky">
				<span className="sky-star" />
				<span className="sky-star" />
			</div>
			<div className="sky-flight">
				<div className="cloud cloud-high" />
				<div className="cloud cloud-low" />
				<Plane />
				<Plane far />
			</div>
		</div>
	)
}
