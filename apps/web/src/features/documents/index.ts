import { lazy } from 'react'

export const DocumentPage = lazy(async () => ({
	default: (await import('./component/Workbench')).DocumentPage,
}))
export const DocumentDialog = lazy(async () => ({
	default: (await import('./component/DocumentDialog')).DocumentDialog,
}))
