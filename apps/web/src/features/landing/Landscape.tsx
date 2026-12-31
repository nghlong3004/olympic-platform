type Scene =
	'clouds' | 'valley' | 'reflection' | 'boats' | 'cabin' | 'ridge' | 'stars'

export function Landscape({ scene }: { scene: Scene }) {
	const small = new URL(`./photos/${scene}-828.webp`, import.meta.url).href
	const large = new URL(`./photos/${scene}-1920.webp`, import.meta.url).href

	return (
		<picture
			className={
				scene === 'clouds'
					? 'landscape-photo landing-valley'
					: 'landscape-photo'
			}
		>
			<source media="(max-width: 48rem)" srcSet={small} />
			<img src={large} alt="" loading="lazy" decoding="async" />
		</picture>
	)
}
