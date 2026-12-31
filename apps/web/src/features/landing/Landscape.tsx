import cloudsSmall from './photos/clouds-828.webp'
import cloudsLarge from './photos/clouds-1920.webp'
import alpineSmall from './photos/alpine-828.webp'
import alpineLarge from './photos/alpine-1920.webp'
import valleySmall from './photos/valley-828.webp'
import valleyLarge from './photos/valley-1920.webp'
import reflectionSmall from './photos/reflection-828.webp'
import reflectionLarge from './photos/reflection-1920.webp'
import boatsSmall from './photos/boats-828.webp'
import boatsLarge from './photos/boats-1920.webp'
import cabinSmall from './photos/cabin-828.webp'
import cabinLarge from './photos/cabin-1920.webp'
import ridgeSmall from './photos/ridge-828.webp'
import ridgeLarge from './photos/ridge-1920.webp'
import starsSmall from './photos/stars-828.webp'
import starsLarge from './photos/stars-1920.webp'

const scenes = {
	summit: [cloudsSmall, cloudsLarge],
	alpine: [alpineSmall, alpineLarge],
	valley: [valleySmall, valleyLarge],
	reflection: [reflectionSmall, reflectionLarge],
	boats: [boatsSmall, boatsLarge],
	cabin: [cabinSmall, cabinLarge],
	ridge: [ridgeSmall, ridgeLarge],
	stars: [starsSmall, starsLarge],
} as const

export function Landscape({ scene }: { scene: keyof typeof scenes }) {
	const [small, large] = scenes[scene]

	const hero = scene === 'summit'
	return (
		<picture className={hero ? 'summit-art' : 'landscape-photo'}>
			<source media="(max-width: 48rem)" srcSet={small} />
			<img
				src={large}
				alt=""
				loading={hero ? 'eager' : 'lazy'}
				fetchPriority={hero ? 'high' : 'auto'}
				decoding="async"
			/>
		</picture>
	)
}
