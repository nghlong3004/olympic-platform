import { lazy } from 'react'

export const LearningPage = lazy(async () => ({
	default: (await import('./page/LearningPage')).LearningPage,
}))
export const DailyChallenge = lazy(async () => ({
	default: (await import('./component/DailyChallenge')).DailyChallenge,
}))
