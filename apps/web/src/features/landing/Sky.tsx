import { useEffect, useRef } from 'react'

// Fixed positions keep the stars still across theme changes and resizes.
const stars = [
	[3.8, 12.5],
	[9.4, 4.2],
	[14.2, 20.8],
	[19.7, 8.1],
	[23.6, 12.4],
	[28.1, 24.3],
	[31.4, 2.7],
	[34.9, 15.5],
	[41.3, 9.2],
	[43.9, 11.6],
	[47.7, 5.2],
	[49.1, 28.8],
	[54.7, 18.2],
	[59.3, 7.5],
	[61.7, 24.7],
	[66.2, 3.1],
	[68.8, 15.4],
	[72.1, 18.7],
	[76.8, 9.1],
	[81.3, 26.5],
	[84.5, 6.2],
	[88.2, 14.4],
	[92.6, 22.7],
	[97.2, 4.3],
] as const

export function Sky() {
	const sky = useRef<HTMLDivElement>(null)
	useEffect(() => {
		const element = sky.current
		if (!element || !('IntersectionObserver' in window)) return
		const observer = new IntersectionObserver(([entry]) => {
			element.toggleAttribute('data-away', !entry.isIntersecting)
		})
		observer.observe(element)
		return () => observer.disconnect()
	}, [])
	return (
		<div ref={sky} className="landing-sky" aria-hidden="true">
			<div className="sky-dawn" />
			<div className="night-sky">
				{stars.map(([x, y]) => (
					<span
						key={x}
						className="sky-star"
						style={{
							left: `${x}%`,
							top: `${y}%`,
							animationDuration: `${(3 + (x % 4)).toFixed(1)}s`,
							animationDelay: `${-y}s`,
						}}
					/>
				))}
			</div>
			<div className="sky-clouds">
				<div className="cloud cloud-high" />
				<div className="cloud cloud-low" />
			</div>
		</div>
	)
}
