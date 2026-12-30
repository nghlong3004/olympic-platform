import { lazy } from 'react'
import './landing.css'

export const LandingPage = lazy(() =>
	import('./LandingPage').then((m) => ({ default: m.LandingPage })),
)
