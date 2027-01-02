import { lazy } from 'react'
export {
	fetchUniversityNews,
	universityNewsQueryKey,
	useUniversityNews,
	type UniversityNewsItem,
} from './data/news'
export {
	fetchOlympiadSchedule,
	olympiadQueryKey,
	useOlympiadSchedule,
	type OlympiadScheduleData,
} from './data/olympiad'
export { Spotlight, Publication, UniversityDigest } from './component/Spotlight'
export const UniversityNews = lazy(async () => ({
	default: (await import('./page/UniversityNews')).UniversityNews,
}))
export {
	OlympiadSchedule,
	OlympiadCard,
	OlympiadBanner,
} from './component/OlympiadSchedule'
