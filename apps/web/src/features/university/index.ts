import { lazy } from 'react'
export { default as news } from './data/humg.json'
export { Spotlight, Publication, UniversityDigest } from './component/Spotlight'
export const UniversityNews = lazy(async () => ({
	default: (await import('./page/UniversityNews')).UniversityNews,
}))
export {
	OlympiadSchedule,
	OlympiadCard,
	OlympiadBanner,
} from './component/OlympiadSchedule'
export { milestones } from './data/olympiad'
