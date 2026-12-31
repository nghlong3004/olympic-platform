import { useLayoutEffect, useRef } from 'react'

type Point = { x: number; y: number }

// Match the slope at each bend so the trail continues across the hero boundary.
function drawRoute(points: Point[]) {
	const [start, ...rest] = points
	return rest.reduce((d, { x, y }, i) => {
		const previous = points[i]
		const step = (y - previous.y) / 3
		return `${d} C${previous.x} ${previous.y + step} ${x} ${y - step} ${x} ${y}`
	}, `M${start.x} ${start.y}`)
}

export function Trail() {
	const svg = useRef<SVGSVGElement>(null)
	useLayoutEffect(() => {
		const layer = svg.current
		const parent = layer?.parentElement
		const art = parent?.querySelector<HTMLElement>('.summit-art')
		const progress = layer?.querySelector('rect')
		if (!layer || !parent || !art || !progress) return
		const paths = layer.querySelectorAll('path')
		let origin = 0
		let frame = 0
		// Only the clip changes while scrolling. Recalculate geometry on resize.
		const draw = () => {
			frame = 0
			progress.setAttribute(
				'height',
				String(Math.max(0, window.scrollY - origin)),
			)
		}
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(draw)
		}
		const chapters = Array.from(
			parent.querySelectorAll<HTMLElement>('.trail-chapter'),
		)
		const layout = () => {
			// Map the summit.svg viewBox (-720 0 2880 600) to page coordinates.
			const { top, left, width } = layer.getBoundingClientRect()
			const mountain = art.getBoundingClientRect()
			const project = (x: number, y: number) => ({
				x: mountain.left - left + ((x + 720) * mountain.width) / 2880,
				y: mountain.top - top + (y * mountain.height) / 600,
			})
			const compact =
				getComputedStyle(layer).getPropertyValue('--compact').trim() === '1'
			const ridge = project(965, 242)
			parent.style.setProperty('--ridge-x', `${ridge.x}px`)
			parent.style.setProperty('--ridge-y', `${ridge.y}px`)
			parent.style.setProperty(
				'--ridge-size',
				`${(mountain.width * 786) / 2880}px`,
			)
			const markers = chapters.map((chapter, index) => {
				const rect = chapter.getBoundingClientRect()
				const inset = compact ? 0.32 : 0.26
				return {
					x: width * (index % 2 === 0 ? 1 - inset : inset),
					y:
						rect.top -
						top +
						(compact
							? parseFloat(getComputedStyle(chapter).paddingTop) * 0.65
							: rect.height / 2),
				}
			})
			const foot = mountain.bottom - top
			const bends = [
				project(1113, 142),
				project(1068, 292),
				project(955, 436),
				project(987, 510),
			]
			if (!compact)
				bends.push({
					x: width * 0.83,
					y: foot + (markers[0].y - foot) * 0.42,
				})
			for (const [i, point] of markers.entries()) {
				if (compact && i > 0) {
					const previous = markers[i - 1]
					const x = i % 2 ? width - 12 : 12
					bends.push({ x, y: previous.y + 100 }, { x, y: point.y - 165 })
				}
				if (!compact && i > 0) {
					const edge = i % 2 ? 0.19 : 0.81
					bends.push({ x: width * edge, y: point.y - 135 })
				}
				bends.push(point)
			}
			const path = drawRoute(bends)
			for (const stroke of paths) stroke.setAttribute('d', path)
			origin =
				top + window.scrollY - window.innerHeight * (compact ? 0.33 : 0.56)
			draw()
		}
		layout()
		const observer = new ResizeObserver(layout)
		observer.observe(parent)
		observer.observe(art)
		for (const chapter of chapters) observer.observe(chapter)
		window.addEventListener('resize', layout)
		window.addEventListener('scroll', onScroll, { passive: true })
		return () => {
			observer.disconnect()
			cancelAnimationFrame(frame)
			window.removeEventListener('scroll', onScroll)
			window.removeEventListener('resize', layout)
		}
	}, [])
	return (
		<svg
			ref={svg}
			className="trail-line"
			aria-hidden="true"
			fill="none"
			strokeLinecap="round"
		>
			<title>Đường đi qua từng chặng</title>
			<defs>
				<clipPath id="trail-progress">
					<rect width="100%" height="0" />
				</clipPath>
			</defs>
			<path stroke="#fff" strokeOpacity=".45" strokeWidth="1.75" />
			<path
				className="trail-stroke"
				strokeWidth="2.25"
				clipPath="url(#trail-progress)"
			/>
		</svg>
	)
}
