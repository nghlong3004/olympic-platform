// Adapted from @react-bits/GlareHover-TS-TW by David Haz. See /licenses/react-bits.md.
import { useEffect, useRef } from 'react'

const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const bump = (t: number, half: number) => {
	const distance = Math.abs(t - 0.5)
	return distance >= half ? 0 : smootherstep(1 - distance / half)
}

const streak = Array.from({ length: 33 }, (_, index) => {
	const t = index / 32
	const profile = bump(t, 0.156) + 0.32 * bump(t, 0.5)
	return `rgb(255 255 255 / ${(profile * 0.2).toFixed(3)}) ${(t * 100).toFixed(1)}%`
})
const background = `linear-gradient(90deg, ${streak.join(', ')})`

// Keep the link as the only interactive element. Measure on interaction only.
export function GlareHover() {
	const ref = useRef<HTMLSpanElement>(null)
	useEffect(() => {
		const band = ref.current
		const root = band?.parentElement
		if (!band || !root) return
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
		const sweep = (event?: PointerEvent) => {
			if (reduced.matches) return
			const { left, top, width, height } = root.getBoundingClientRect()
			const angle = 70
			const radians = (angle * Math.PI) / 180
			const ux = Math.sin(radians)
			const uy = -Math.cos(radians)
			const diagonal = Math.hypot(width, height)
			const size = diagonal * 0.42
			const reach =
				(Math.abs(width * ux) + Math.abs(height * uy) + size) / 2 + 2
			const dx = event ? event.clientX - (left + width / 2) : 0
			const dy = event ? event.clientY - (top + height / 2) : 0
			const end = dx * ux + dy * uy > 0 ? -reach : reach
			const transform = (x: number) =>
				`translate(-50%, -50%) rotate(${angle - 90}deg) translateX(${x}px)`
			band.style.width = `${size}px`
			band.style.height = `${diagonal + size}px`
			band.animate(
				{ transform: [transform(-end), transform(end)], opacity: [1, 1] },
				{
					duration: event?.pointerType === 'touch' ? 260 : 480,
					easing: 'ease-in-out',
				},
			)
		}
		const focus = () => {
			if (root.matches(':focus-visible')) sweep()
		}
		// Touch screens dispatch pointerenter on contact.
		root.addEventListener('pointerenter', sweep)
		root.addEventListener('focus', focus)
		return () => {
			root.removeEventListener('pointerenter', sweep)
			root.removeEventListener('focus', focus)
		}
	}, [])
	return (
		<span
			ref={ref}
			aria-hidden="true"
			className="glare-band"
			style={{ background }}
		/>
	)
}
