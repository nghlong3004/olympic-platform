import { memo, useLayoutEffect, useRef, useState } from 'react'
import { Campus, Gate, Monument, Towers } from './Campus'
import { Harbor, Crossing } from './Harbor'
import { stops, trackJourney } from './camera'
import './journey.css'

const Coast = memo(function Coast() {
	return (
		<div className="landing-valley" aria-hidden="true">
			<div className="journey-view">
				<div data-plane="sunset" />
				<div data-plane="harbor">
					<Harbor />
				</div>
				<div data-plane="bridge">
					<Crossing />
				</div>
				<div data-plane="foothills" />
				<div data-plane="mist" />
				<div data-plane="towers">
					<Towers />
				</div>
				<div data-plane="campus">
					<Campus />
				</div>
				<div data-plane="plaza">
					<Monument />
				</div>
				<div data-plane="gate">
					<Gate />
				</div>
			</div>
		</div>
	)
})

export function Journey() {
	const nav = useRef<HTMLElement>(null)
	const [active, setActive] = useState(0)
	useLayoutEffect(() => {
		const root = nav.current?.parentElement
		if (!root) return
		const elements = stops.map(([id]) => document.getElementById(id))
		if (elements.every((el): el is HTMLElement => el !== null))
			return trackJourney(root, elements, setActive)
	}, [])
	return (
		<>
			<Coast />
			<nav ref={nav} className="journey-nav" aria-label="Các chặng khám phá">
				{stops.map(([id, name], index) => (
					<a
						key={id}
						href={`#${id}`}
						aria-label={`Đến chặng ${name}`}
						aria-current={active === index ? 'location' : undefined}
						onClick={(event) => {
							if (
								event.ctrlKey ||
								event.metaKey ||
								event.shiftKey ||
								event.altKey
							)
								return
							const target = document.getElementById(id)
							if (!target) return
							event.preventDefault()
							target.focus({ preventScroll: true })
							if (index === 0) window.scrollTo({ top: 0 })
							else target.scrollIntoView()
						}}
					>
						<span>{name}</span>
					</a>
				))}
			</nav>
		</>
	)
}
