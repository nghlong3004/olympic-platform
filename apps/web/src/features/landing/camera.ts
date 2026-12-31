export const stops = [
	['dau-trang', 'Đỉnh núi'],
	['practice', 'Ôn luyện'],
	['contests', 'Kỳ thi'],
	['honors-ranking', 'Xếp hạng'],
	['home', 'Cộng đồng'],
	['honors', 'Vinh danh'],
	['hoi-dap', 'Hỏi đáp'],
	['dang-ky', 'Đăng ký'],
] as const

// Poses are measured from the centre of the illustration, in scene
// percentages. One column per stop, starting just behind the summit.
type Pose = [x: number, y: number, scale: number, opacity: number]
type Sequence<T> = T[] & { length: typeof stops.length }
const frames: Record<string, Sequence<Pose>> = {
	mist: [
		[0, 46, 1, 0],
		[0, -14, 1.2, 0],
		[0, 0, 1, 0],
		[0, 0, 1, 0],
		[0, 0, 1, 0],
		[0, 0, 1, 0],
		[0, 0, 1, 0],
		[0, 0, 1, 0],
	],
	sunset: [
		[0, 0, 1, 0],
		[0, 0, 1, 0],
		[0, 0, 1, 0.08],
		[0, 0, 1, 0.26],
		[0, 0, 1, 0.51],
		[0, 0, 1, 0.82],
		[0, 0, 1, 0.94],
		[0, 0, 1, 1],
	],
	harbor: [
		[0, -8, 1, 1],
		[0, 0, 1, 1],
		[9, 1, 1.24, 1],
		[-14, 9, 1.43, 1],
		[2, 13, 1.48, 1],
		[-10, 14, 1.55, 1],
		[13, 15, 1.6, 1],
		[-21, 15, 1.64, 1],
	],
	bridge: [
		[0, -18, 0.65, 0],
		[0, -10, 1, 1],
		[10, -24, 1.5, 1],
		[-11, 16, 1.82, 1],
		[0, 52, 2, 0],
		[0, 52, 2, 0],
		[0, 52, 2, 0],
		[0, 52, 2, 0],
	],
	foothills: [
		[0, 0, 1, 1],
		[0, 2, 1, 1],
		[0, 34, 1.45, 0],
		[0, 34, 1.45, 0],
		[0, 34, 1.45, 0],
		[0, 34, 1.45, 0],
		[0, 34, 1.45, 0],
		[0, 34, 1.45, 0],
	],
	towers: [
		[10, 72, 0.5, 0],
		[10, 65, 0.55, 0],
		[10, 57, 0.75, 0],
		[0, 0, 1, 1],
		[-6, 11, 1.15, 0.88],
		[0, 16, 1.25, 0.8],
		[2, 19, 1.4, 0.76],
		[-10, 21, 1.56, 0.72],
	],
	campus: [
		[0, 66, 0.65, 0],
		[0, 66, 0.65, 0],
		[0, 66, 0.65, 0],
		[0, 56, 0.69, 0],
		[-6, 0, 1.13, 1],
		[14, 1, 1.3, 1],
		[-5, 8, 1.07, 1],
		[41, 8, 1.17, 1],
	],
	plaza: [
		[0, 72, 0.5, 0],
		[0, 72, 0.5, 0],
		[0, 72, 0.5, 0],
		[0, 72, 0.5, 0],
		[4, 7, 0.4, 1],
		[0, -2, 1, 1],
		[70, 10, 1.7, 0],
		[70, 10, 1.7, 0],
	],
	gate: [
		[0, 78, 0.8, 0],
		[0, 78, 0.8, 0],
		[0, 78, 0.8, 0],
		[0, 78, 0.8, 0],
		[0, 78, 0.8, 0],
		[0, 74, 0.8, 0],
		[-22, 0, 1, 1],
		[23, 0, 1.14, 1],
	],
}
const portraitX: Record<string, Sequence<number>> = {
	bridge: [0, 0, 4, 0, 0, 0, 0, 0],
	towers: [0, 0, 0, -17, -6, 0, 2, -10],
	campus: [0, 0, 0, 0, 17, 12, 17, 18],
	plaza: [0, 0, 0, 0, 6, -20, 70, 70],
	gate: [0, 0, 0, 0, 0, 0, 0, 0],
}

export function trackJourney(
	root: HTMLElement,
	sections: HTMLElement[],
	select: (index: number) => void,
) {
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
	const portrait = window.matchMedia(
		'(max-width: 47.999rem), (max-aspect-ratio: 1/1), (max-height: 26.999rem)',
	)
	const view = root.querySelector<HTMLElement>('.journey-view')
	if (!view) return
	let viewHeight = 0
	const planes = Array.from(
		root.querySelectorAll<HTMLElement>('[data-plane]'),
		(element) => {
			const key = element.dataset.plane ?? ''
			return { element, poses: frames[key], compact: portraitX[key] }
		},
	)
	let anchors: number[] = []
	let pending = 0
	let current = -1
	const paint = () => {
		pending = 0
		const y = Math.max(0, window.scrollY)
		const end = anchors.findIndex((anchor) => anchor > y)
		const i = end < 0 ? anchors.length - 2 : Math.max(0, end - 1)
		const fraction = Math.min(
			1,
			Math.max(0, (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i])),
		)
		const active = fraction >= 0.5 ? i + 1 : i
		if (active !== current) {
			current = active
			select(active)
		}
		// On small screens the illustration travels with each chapter until
		// it reaches the top. Move to the next opening under the opaque copy.
		if (portrait.matches) {
			const next = anchors.find(
				(top, index) => index > 0 && top > y - viewHeight * 0.82,
			)
			view.style.translate = `0 ${Math.max(0, (next ?? y) - y)}px`
		} else {
			view.style.translate = ''
		}
		const t = reduced.matches
			? Math.round(fraction)
			: fraction * fraction * (3 - 2 * fraction)
		const lerp = (a: number, b: number) => a + (b - a) * t
		for (const { element, poses, compact } of planes) {
			const [x, y0, s, a] = poses[i]
			const [x1, y1, s1, a1] = poses[i + 1]
			const left =
				portrait.matches && compact
					? lerp(compact[i], compact[i + 1])
					: lerp(x, x1)
			const vapor =
				element.dataset.plane === 'mist' && i === 0 && !reduced.matches
			element.style.opacity = String(
				vapor ? Math.sin(t * Math.PI) * 0.92 : lerp(a, a1),
			)
			if (a || a1 || vapor)
				element.style.transform = `translate3d(${left}%,${lerp(y0, y1)}%,0) scale(${lerp(s, s1)})`
		}
	}
	const schedule = () => {
		if (!pending) pending = requestAnimationFrame(paint)
	}
	const measure = () => {
		viewHeight = view.offsetHeight
		anchors = sections.map((stop, i) =>
			i === 0 ? 0 : stop.getBoundingClientRect().top + window.scrollY,
		)
		schedule()
	}
	const observer = new ResizeObserver(measure)
	observer.observe(view)
	for (const stop of sections) observer.observe(stop)
	measure()
	window.addEventListener('scroll', schedule, { passive: true })
	window.addEventListener('resize', measure)
	reduced.addEventListener('change', schedule)
	return () => {
		cancelAnimationFrame(pending)
		observer.disconnect()
		reduced.removeEventListener('change', schedule)
		window.removeEventListener('resize', measure)
		window.removeEventListener('scroll', schedule)
	}
}
