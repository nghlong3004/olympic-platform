import { useAppearance } from '@/hooks/useAppearance'

const photos = import.meta.glob<string>('./photos/*.webp', {
	eager: true,
	import: 'default',
})

const scenes = {
	summit: ['clouds', 'clouds-night'],
	alpine: ['alpine', 'alpine-night'],
	valley: ['valley', 'valley-night'],
	reflection: ['reflection', 'reflection-night'],
	boats: ['boats', 'boats-night'],
	cabin: ['cabin', 'cabin-night'],
	ridge: ['ridge', 'ridge-night'],
	stars: ['peak-day', 'stars'],
} as const

export function Landscape({ scene }: { scene: keyof typeof scenes }) {
	const dark = useAppearance((state) => state.dark)
	const name = scenes[scene][dark ? 1 : 0]
	const hero = scene === 'summit'
	return (
		<picture className={hero ? 'summit-art' : 'landscape-photo'}>
			<source
				media="(max-width: 48rem)"
				srcSet={photos[`./photos/${name}-828.webp`]}
			/>
			<img
				src={photos[`./photos/${name}-1920.webp`]}
				alt=""
				loading={hero ? 'eager' : 'lazy'}
				fetchPriority={hero ? 'high' : 'auto'}
				decoding="async"
			/>
		</picture>
	)
}
