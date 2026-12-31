import { useLayoutEffect, useRef } from 'react'
import summit from '@/assets/summit.svg'

export function Summit() {
	const art = useRef<HTMLDivElement>(null)
	useLayoutEffect(() => {
		const mountain = art.current
		const landing = mountain?.closest<HTMLElement>('.landing')
		const hero = mountain?.closest<HTMLElement>('.landing-hero')
		if (!mountain || !landing || !hero) return
		const positionDawn = () => {
			// Anchor the glow to (965, 242) in the summit.svg viewBox (-720 0 2880 600).
			const { left, top, width, height } = mountain.getBoundingClientRect()
			const origin = landing.getBoundingClientRect()
			const x = left - origin.left + ((965 + 720) * width) / 2880
			const y = top - origin.top + (242 * height) / 600
			landing.style.setProperty('--ridge-x', `${x}px`)
			landing.style.setProperty('--ridge-y', `${y}px`)
			landing.style.setProperty('--ridge-size', `${(width * 786) / 2880}px`)
		}
		positionDawn()
		const observer = new ResizeObserver(positionDawn)
		observer.observe(mountain)
		observer.observe(hero)
		return () => observer.disconnect()
	}, [])

	return (
		<div className="landing-summit" aria-hidden="true">
			<div className="summit-art" ref={art}>
				<div className="cloud summit-cloud" />
				<img
					className="summit-terrain"
					src={summit}
					alt=""
					width="2880"
					height="600"
				/>
			</div>
		</div>
	)
}

export function Valley() {
	return (
		<div className="landing-valley" aria-hidden="true">
			<div className="valley-range" />
			<div className="valley-pines" />
		</div>
	)
}
