import { create } from 'zustand'

export const useAppearance = create<{ dark: boolean; toggle: () => void }>(
	(set) => ({
		dark:
			(localStorage.getItem('olympic-theme') ??
				(window.matchMedia?.('(prefers-color-scheme: dark)').matches
					? 'dark'
					: 'light')) === 'dark',
		toggle: () => set((state) => ({ dark: !state.dark })),
	}),
)
