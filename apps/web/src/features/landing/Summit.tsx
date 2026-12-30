import {
	motion,
	useInView,
	useReducedMotion,
	useScroll,
	useTransform,
} from 'motion/react'
import { useRef } from 'react'
import { PerchedBird, Sky } from './Sky'
import summit from './summit.svg'

export function Summit() {
	const scene = useRef<HTMLDivElement>(null)
	const seen = useInView(scene, { amount: 0.12, once: true })
	const reduced = useReducedMotion()
	const { scrollY } = useScroll()
	const y = useTransform(scrollY, [0, 900], [0, -80])
	const sunX = useTransform(scrollY, [0, 900], [0, 105])
	const x = useTransform(scrollY, [0, 900], [0, 125])
	return (
		<div ref={scene} className="landing-summit" data-arrived={seen || reduced}>
			<div aria-hidden="true">
				<Sky />
			</div>
			<div className="summit-art">
				<svg aria-hidden="true" viewBox="-720 0 2880 600" fill="none">
					<title>Đường lên đỉnh núi</title>
					<motion.g style={reduced ? undefined : { y, x: sunX }}>
						<defs>
							<linearGradient id="sunset-disc" x2="0" y2="1">
								<stop stopColor="#fff2a1" />
								<stop offset=".52" stopColor="#ffb44c" />
								<stop offset="1" stopColor="#ff6732" />
							</linearGradient>
						</defs>
						<g className="summit-sun">
							<circle cx="992" cy="258" r="142" fill="url(#sunset-disc)" />
						</g>
						<motion.g
							className="summit-clouds"
							style={reduced ? undefined : { x }}
							fill="#fff"
						>
							<path d="M815 205q18 -13 43 -11 18 -32 53 -17 15 -8 25 2 17 -2 28 14l81 12Z" />
							<path d="M1210 130q33 -12 47 -8 13 -29 38 -21 33 -59 86 -16 25 -6 42 21q41 -5 80 26Z" />
							<path d="M1274 146h124l-51 5Z M840 221h127l-83 4Z" />
						</motion.g>
					</motion.g>
					<image
						className="summit-terrain"
						href={summit}
						x="-720"
						width="2880"
						height="600"
					/>
					<g>
						<g className="summit-trace">
							<path
								d="M1113 148C1080 210 1130 240 1050 285S955 345 1024 362S1090 407 965 426S885 503 987 510S1080 555 1080 600"
								stroke="#fff"
								strokeWidth="3.5"
								strokeLinecap="round"
								strokeDasharray="6 11"
							/>
							<g fill="#ff711d" stroke="#fff" strokeWidth="4">
								<circle cx="987" cy="510" r="10" />
								<circle cx="965" cy="426" r="9" />
								<circle cx="1024" cy="362" r="8" />
							</g>
						</g>
						<g className="summit-flag">
							<path
								stroke="currentColor"
								strokeWidth="5"
								strokeLinecap="round"
								d="M1113 156V42"
							/>
							<circle cx="1113" cy="40" r="5" fill="currentColor" />

							<g className="pennant">
								<path
									fill="#d94710"
									d="M1154 67q31 7 65 -6l-18 25 19 18q-32 12 -66 -1Z"
								/>
								<path fill="#a6371b" d="m1154 103 25 -10 -25 -14Z" />
								<path
									fill="#ff671c"
									d="M1115 47q31 13 64 4v42q-32 10 -64 -4Z"
								/>
							</g>
						</g>
					</g>
				</svg>
				<PerchedBird />
			</div>
		</div>
	)
}

// Keep the full-screen mountain and star textures at a stable raster size.
export function Valley() {
	return (
		<div className="landing-valley" aria-hidden="true">
			<div className="valley-sun" />
			<Sky />
			<div className="valley-range" />
			<div className="valley-pines" />
		</div>
	)
}
