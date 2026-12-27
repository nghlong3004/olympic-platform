import { useEffect, useSyncExternalStore } from 'react'
import { auth } from '../api/auth'

export function useSession() {
	return useSyncExternalStore(auth.subscribe, auth.currentUser)
}

export function useSessionStartup() {
	useEffect(auth.start, [])
}

export const refreshSession = auth.refresh
