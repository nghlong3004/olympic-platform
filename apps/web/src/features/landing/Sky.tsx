import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Stylised zodiac outlines, ordered by calendar month starting in January.
const zodiac = [
	['Ma Kết', '5,19 29,25 51,29 89,10 72,35 49,46 27,43 5,19'],
	[
		'Bảo Bình',
		'6,32 20,20 34,24 43,11 53,13 46,21 34,24 51,29 70,25 84,39 94,37',
	],
	['Song Ngư', '7,10 20,12 28,23 39,37 55,42 72,29 81,19 94,25 89,35 72,29'],
	['Bạch Dương', '8,37 29,24 65,14 82,18 88,30'],
	['Kim Ngưu', '5,8 38,24 55,35 66,25 90,12 71,34 55,35 46,46'],
	[
		'Song Tử',
		'7,18 22,14 43,17 66,12 86,7 66,12 83,23 43,17 40,33 64,38 84,30 64,38 76,47 40,33 25,38 10,32',
	],
	['Cự Giải', '16,43 39,30 47,23 52,6 47,23 62,30 87,45'],
	[
		'Sư Tử',
		'8,38 31,16 54,22 71,20 63,10 74,4 88,12 92,20 81,26 73,40 36,35 8,38',
	],
	['Xử Nữ', '8,20 24,32 43,26 54,35 74,22 93,24 74,22 63,10 43,26 47,46'],
	['Thiên Bình', '10,44 22,24 50,8 77,23 22,24 50,8 77,23 88,41'],
	[
		'Bọ Cạp',
		'4,31 9,42 20,45 33,38 37,23 53,14 72,15 83,6 72,15 90,20 72,15 82,32',
	],
	[
		'Nhân Mã',
		'9,24 24,15 46,20 54,6 65,21 81,19 90,39 67,35 65,21 46,20 38,36 67,35 38,36 24,15',
	],
]

function Constellations() {
	const [month] = useState(() => new Date().getMonth())
	return (
		<div className="constellations">
			{zodiac.map((_, index) => {
				const [name, points] = zodiac[(index + month) % 12]
				return (
					<svg
						key={name}
						viewBox="0 0 100 52"
						style={{ animationDelay: `${Math.floor(index / 3) * 10 - 2}s` }}
					>
						<title>{name}</title>
						<polyline
							points={points}
							fill="none"
							stroke="currentColor"
							strokeOpacity=".5"
							strokeWidth=".55"
						/>
						{Array.from(new Set(points.split(' '))).map((point) => {
							const [cx, cy] = point.split(',')
							return (
								<circle
									key={point}
									cx={cx}
									cy={cy}
									r="1.2"
									fill="currentColor"
								/>
							)
						})}
					</svg>
				)
			})}
		</div>
	)
}

const nearBirds = [
	[8, 27, 1.1],
	[50, 9, 0.96],
	[88, 28, 0.8],
	[125, 14, 0.96],
]
const farBirds = [
	[7, 6, 0.9],
	[43, 27, 0.82],
	[92, 12, 1.1],
	[121, 31, 0.65],
	[74, 42, 0.72],
]

function Birds({ distant = false }: { distant?: boolean }) {
	return (
		<svg
			className={distant ? 'bird-flock distant' : 'bird-flock'}
			viewBox="0 0 160 60"
			fill="currentColor"
		>
			<title>Đàn chim trên núi</title>
			{(distant ? farBirds : nearBirds).map(([x, y, scale], i) => (
				<g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
					<g
						className="soaring-bird"
						style={{ animationDelay: `-${i * 1.7}s` }}
					>
						<path d="M9 8q4 -3 8 -1l4 1 -4 .5q-4 3 -8 1l-4 1Z" />
						<path
							className="wings"
							style={{ animationDelay: `-${i * 0.27}s` }}
							d="M12 9Q8 4 0 0Q9 0 14 6Q18 -1 28 0Q20 3 15 9Z"
						/>
					</g>
				</g>
			))}
		</svg>
	)
}

export function PerchedBird() {
	const [flying, setFlying] = useState(false)
	useEffect(() => {
		if (!flying) return
		const timer = window.setTimeout(() => setFlying(false), 6000)
		return () => window.clearTimeout(timer)
	}, [flying])
	return (
		<button
			type="button"
			className="perch"
			aria-label="Cho chim trên cột cờ bay đi"
			aria-disabled={flying}
			onClick={() => setFlying(true)}
		>
			<svg
				className="perched-bird"
				viewBox="-26 -26 52 28"
				fill="#123461"
				aria-hidden="true"
			>
				<title>Chim xanh trên đỉnh núi</title>
				<path d="M-5 0v-6M2 0v-6" stroke="#123461" strokeWidth="2" />
				<path d="m-25 -3 13 -8Q-8 -15 0 -15Q2 -24 10 -21Q16 -18 12 -10Q10 2 -9 -4L-12 -7Z" />
				<path
					className="bird-wing"
					fill="#5185ae"
					d="M3 -13Q-9 -17 -15 -6Q-2 -6 3 -13"
				/>
				<path fill="#ffaf38" d="m13 -17 7 3 -8 1Z" />
				<circle cx="9" cy="-17" r="1.6" fill="white" />
			</svg>
		</button>
	)
}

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
	const sky = useRef<SVGSVGElement>(null)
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
		<svg ref={sky} className={far ? 'plane-sky far-flight' : 'plane-sky'}>
			<title>Máy bay lượn qua bầu trời đêm</title>
			{size.width > 0 && (
				<>
					{[0.15, 0.12, 0.09, 0.06, 0.03].map((length) => (
						<path
							key={length}
							d={path}
							pathLength="1"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.35"
							strokeLinecap="round"
							strokeOpacity=".14"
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
					<g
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
						<g
							transform={`scale(${(size.width < 768 ? 0.34 : 0.42) * (far ? 0.76 : 1)})`}
						>
							<path
								fill="#8fa9cc"
								d="M-9 -3 -27 -24 -21 -24 12 -4ZM-32 -2 -46 -9 -40 -10 -21 -3Z"
							/>
							<path
								fill="#e7f3ff"
								d="M-45 -5H27Q33 -5 37 -2L44 1Q42 6 26 6H-18Q-36 5 -45 -5Z"
							/>
							<path
								fill="#adc6e0"
								d="M-40 0Q-24 4 42 2Q39 6 23 6H-18Q-30 5 -40 0Z"
							/>
							<path fill="#ff793b" d="M-44 -4 -49 -20H-43L-27 -4Z" />
							<path fill="#123866" d="M29 -4H33L38 -1H30Z" />
							<path
								stroke="#244269"
								strokeWidth="2"
								strokeDasharray="2 3"
								d="M-24 -1H26"
							/>
							<path fill="#d8e6f8" d="M13 2 -20 25 -28 24 -8 2Z" />
							<path fill="#7c9dc0" d="M-28 24 -7 3 0 3 -23 24Z" />
							<path fill="#adc5df" d="M-4 11Q-7 7 -1 6H10V13H0Z" />
							<ellipse cx="10" cy="9.5" rx="2" ry="3.5" fill="#213e69" />
							<circle
								className="wing-light"
								cx="-24"
								cy="24"
								r="2.5"
								fill="#ff7642"
							/>
						</g>
					</g>
				</>
			)}
		</svg>
	)
}

export function Sky() {
	return (
		<>
			<div className="sky-twilight" />
			<div className="night-sky">
				<Constellations />
				{[
					[4, 5],
					[12, 10],
					[20, 3],
					[29, 9],
					[39, 5],
					[49, 12],
					[60, 6],
					[70, 3],
					[87, 12],
					[97, 5],
					[9, 15],
					[24, 7],
					[33, 62],
					[47, 28],
					[57, 14],
					[69, 39],
					[81, 8],
					[91, 31],
					[14, 45],
					[44, 48],
					[75, 19],
					[95, 52],
				].map(([left, top], i) => (
					<span
						className="sky-star"
						key={left}
						style={{
							left: `${left}%`,
							top: `${top}%`,
							animationDelay: `-${i * 0.83}s`,
						}}
					/>
				))}
			</div>
			<div className="sky-flight">
				<Birds />
				<Birds distant />
				<Plane />
				<Plane far />
			</div>
		</>
	)
}
