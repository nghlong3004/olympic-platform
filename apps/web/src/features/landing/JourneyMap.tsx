import {
	type MotionValue,
	motion,
	useReducedMotion,
	useScroll,
	useSpring,
	useTransform,
} from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Landmarks } from './Landmarks'

type Point = { x: number; y: number }

function Marker({
	point,
	cursor,
	compact,
}: {
	point: Point
	cursor: MotionValue<number>
	compact: boolean
}) {
	const marker = useRef<SVGGElement>(null)
	useLayoutEffect(() => {
		const element = marker.current
		if (!element) return
		function update(value: number) {
			const reached = String(value >= point.y)
			if (element && element.dataset.reached !== reached)
				element.dataset.reached = reached
		}
		update(cursor.get())
		return cursor.on('change', update)
	}, [cursor, point.y])
	return (
		<g
			ref={marker}
			transform={`translate(${point.x} ${point.y}) scale(${compact ? 0.82 : 1})`}
		>
			<circle r="28" fill="#ffbd54" className="trail-pulse" />
			<circle r="15" fill="#0b2b56" stroke="#ffda8b" strokeWidth="2" />
			<circle r="6" className="trail-center" fill="white" />
		</g>
	)
}

// Vertical tangents join the bends. Equally spaced control heights make y
// linear in t, so the leading light follows the same cubic as the stroke.
function drawRoute(points: Point[]) {
	const [start, ...rest] = points
	return rest.reduce((d, { x, y }, i) => {
		const previous = points[i]
		const step = (y - previous.y) / 3
		return `${d} C${previous.x} ${previous.y + step} ${x} ${y - step} ${x} ${y}`
	}, `M${start.x} ${start.y}`)
}

function lightPosition(points: Point[], y: number) {
	const next = points.findIndex((point) => point.y >= y)
	if (next < 1) return points[next < 0 ? points.length - 1 : 0].x
	const a = points[next - 1]
	const b = points[next]
	const t = (y - a.y) / (b.y - a.y)
	return a.x + (b.x - a.x) * t * t * (3 - 2 * t)
}

type Route = {
	scale: number
	markers: (Point & { id: string })[]
	bends: Point[]
	compact: boolean
	origin: number
}

function RouteLine({ markers, bends, compact, origin, scale }: Route) {
	const { scrollY } = useScroll()
	const reduced = useReducedMotion()
	const smooth = useSpring(scrollY, {
		stiffness: 540,
		damping: 45,
		restDelta: 0.1,
	})
	const end = markers[markers.length - 1].y
	const cursor = useTransform(
		reduced ? scrollY : smooth,
		[origin, origin + end],
		[0, end],
	)
	const x = useTransform(cursor, (y) => lightPosition(bends, y))
	const path = drawRoute(bends)
	return (
		<>
			<defs>
				<clipPath id="trail-progress">
					<motion.rect width="100%" height={cursor} />
				</clipPath>
				<radialGradient id="trail-glow">
					<stop stopColor="#ffdb78" />
					<stop offset="1" stopColor="#ff9d21" stopOpacity="0" />
				</radialGradient>
			</defs>
			<Landmarks markers={markers} scale={scale} />
			<path
				d={path}
				stroke="#fff"
				strokeOpacity=".58"
				strokeWidth="3"
				strokeDasharray="2 11"
			/>
			<g clipPath="url(#trail-progress)">
				<path d={path} stroke="#ffb444" strokeWidth="9" strokeOpacity=".14" />
				<path d={path} className="trail-stroke" strokeWidth="3.5" />
			</g>
			{!reduced && (
				<>
					<motion.circle cx={x} cy={cursor} r="25" fill="url(#trail-glow)" />
					<motion.circle cx={x} cy={cursor} r="5" fill="white" />
				</>
			)}
			{markers.map((point) => (
				<Marker key={point.id} {...{ point, compact, cursor }} />
			))}
		</>
	)
}

export function Trail() {
	const svg = useRef<SVGSVGElement>(null)
	const [route, setRoute] = useState<Route>()
	useLayoutEffect(() => {
		const layer = svg.current
		const parent = layer?.parentElement
		if (!layer || !parent) return
		const chapters = Array.from(
			parent.querySelectorAll<HTMLElement>('.trail-chapter'),
		)
		const layout = () => {
			const { top, width } = layer.getBoundingClientRect()
			const compact =
				getComputedStyle(layer).getPropertyValue('--compact').trim() === '1'
			const markers = chapters.map((chapter, index) => {
				const rect = chapter.getBoundingClientRect()
				const inset = compact ? 0.32 : 0.26
				return {
					id: chapter.id,
					x: width * (index % 2 === 0 ? 1 - inset : inset),
					y:
						rect.top -
						top +
						(compact
							? parseFloat(getComputedStyle(chapter).paddingTop) * 0.65
							: rect.height / 2),
				}
			})
			const bends = [{ x: width * 0.75, y: 0 }]
			if (!compact) bends.push({ x: width * 0.83, y: markers[0].y * 0.42 })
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
			setRoute({
				scale: compact
					? Math.min(0.76, width / 930)
					: Math.min(1.7, width / 1280),
				markers,
				bends,
				compact,
				origin:
					top + window.scrollY - window.innerHeight * (compact ? 0.33 : 0.56),
			})
		}
		layout()
		const observer = new ResizeObserver(layout)
		observer.observe(parent)
		for (const chapter of chapters) observer.observe(chapter)
		window.addEventListener('resize', layout)
		return () => {
			observer.disconnect()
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
			{route && <RouteLine {...route} />}
		</svg>
	)
}
