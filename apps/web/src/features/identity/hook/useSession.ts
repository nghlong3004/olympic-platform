import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useEffect, useSyncExternalStore } from 'react'
import { auth, messageFor } from '../api/auth'

export function useSession() {
	return useSyncExternalStore(auth.subscribe, auth.currentUser)
}

export function useSessionStartup() {
	useEffect(auth.start, [])
}

export const refreshSession = auth.refresh

// An explicit sign-out ends the current task. Do not send the next person
// back to a different account's deep link.
export function useLogout() {
	const navigate = useNavigate()
	return useMutation({
		mutationFn: auth.logout,
		onSuccess: () => {
			toast.success('Đã đăng xuất.')
			void navigate({ to: '/login', replace: true })
		},
		onError: (error) => toast.error(messageFor(error)),
	})
}
