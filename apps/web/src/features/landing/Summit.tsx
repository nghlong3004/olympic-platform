import summit from '@/assets/summit.svg'

export function Summit() {
	return (
		<div className="landing-summit" aria-hidden="true">
			<div className="summit-art">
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
