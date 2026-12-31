// Adapted from @react-bits/Carousel-TS-TW by David Haz. See /licenses/react-bits.md.
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

const wrap = (value: number, count: number) => ((value % count) + count) % count
const nearest = (offset: number, count: number) =>
	count <= 2 ? offset : wrap(offset + count / 2, count) - count / 2

type Props = {
	title: string
	nextLabel: string
	slides: {
		id: string
		label?: string
		content: ReactNode | ((active: boolean) => ReactNode)
	}[]
	initialIndex?: number
	delay?: number
	picker?: (reset: () => void) => ReactNode
}

export function PreviewCarousel({
	title,
	nextLabel,
	slides,
	picker,
	delay = 6500,
	initialIndex = 0,
}: Props) {
	const root = useRef<HTMLElement>(null)
	const toggle = useRef<HTMLButtonElement>(null)
	const touch = useRef<{ x: number; y: number } | null>(null)
	const [position, setPosition] = useState(initialIndex)
	const [visible, setVisible] = useState(false)
	const [paused, setPaused] = useState(false)
	const [reduced, setReduced] = useState(false)
	const count = slides.length
	const current = wrap(position, count)

	useEffect(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
		const update = () => setReduced(motion.matches)
		update()
		motion.addEventListener('change', update)
		return () => motion.removeEventListener('change', update)
	}, [])

	// A stationary pointer often lands on a slide while scrolling. Only deliberate
	// interactions pause the tour. Offscreen carousels have no active timers.
	useEffect(() => {
		const element = root.current
		if (!element || count < 2) return
		let inView = false
		const sync = () => setVisible(inView && !document.hidden)
		const observer = new IntersectionObserver(
			([entry]) => {
				inView = entry.intersectionRatio >= 0.35
				sync()
			},
			{ threshold: 0.35 },
		)
		observer.observe(element)
		document.addEventListener('visibilitychange', sync)
		return () => {
			observer.disconnect()
			document.removeEventListener('visibilitychange', sync)
		}
	}, [count])

	const running = visible && !paused && !reduced && count > 1
	useEffect(() => {
		if (!running) return
		const timer = window.setTimeout(
			() => setPosition(wrap(current + 1, count)),
			delay,
		)
		return () => window.clearTimeout(timer)
	}, [running, current, count, delay])

	function goTo(index: number) {
		setPaused(true)
		setPosition(wrap(index, count))
	}

	return (
		<section
			className="preview-carousel"
			ref={root}
			aria-label={title}
			onFocusCapture={(event) => {
				if (!toggle.current?.contains(event.target)) setPaused(true)
			}}
		>
			<div className="preview-bar">
				<strong>{title}</strong>
				{count > 1 && (
					<div>
						{!reduced && (
							<button
								type="button"
								ref={toggle}
								aria-label={
									paused ? 'Tiếp tục tự chuyển' : 'Tạm dừng tự chuyển'
								}
								onClick={() => setPaused(!paused)}
							>
								{paused ? <Play /> : <Pause />}
							</button>
						)}
						<button
							type="button"
							aria-label="Nội dung trước"
							onClick={() => goTo(current - 1)}
						>
							<ChevronLeft />
						</button>
						<span>
							{current + 1}/{count}
						</span>
						<button
							type="button"
							aria-label={nextLabel}
							onClick={() => goTo(current + 1)}
						>
							<ChevronRight />
						</button>
					</div>
				)}
			</div>
			{count > 1 && (
				<div className="preview-steps">
					{slides.map(({ id, label }, i) => {
						const active = current === i
						const line = (
							<span key={id} className="preview-step" aria-hidden="true">
								{active && (
									<span
										key={running ? 'running' : 'still'}
										className={running ? 'is-running' : undefined}
										style={
											running ? { animationDuration: delay + 'ms' } : undefined
										}
									/>
								)}
							</span>
						)
						return label ? (
							<button
								key={id}
								type="button"
								aria-pressed={active}
								onClick={() => goTo(i)}
							>
								{line}
								{label}
							</button>
						) : (
							line
						)
					})}
				</div>
			)}
			{picker?.(() => goTo(0))}
			<div
				className="preview-track"
				aria-live={paused || reduced ? 'polite' : 'off'}
				onClickCapture={() => setPaused(true)}
				onTouchStart={(event) => {
					const point = event.touches[0]
					touch.current =
						event.touches.length === 1
							? { x: point.clientX, y: point.clientY }
							: null
				}}
				onTouchEnd={(event) => {
					const start = touch.current
					touch.current = null
					if (!start) return
					const dx = event.changedTouches[0].clientX - start.x
					const dy = event.changedTouches[0].clientY - start.y
					if (Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy))
						goTo(current + (dx < 0 ? 1 : -1))
				}}
			>
				{slides.map(({ id, content }, i) => {
					const offset = nearest(i - current, count)
					return (
						<div
							className="preview-slide"
							key={id}
							inert={i !== current}
							aria-hidden={i !== current}
							style={{
								transform: `translate3d(${Math.sign(offset) * 104}%,0,0)`,
							}}
						>
							{typeof content === 'function' ? content(i === current) : content}
						</div>
					)
				})}
			</div>
		</section>
	)
}
