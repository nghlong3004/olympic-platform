import { useQuery } from '@tanstack/react-query'
import { auth } from '../api/auth'
export function useProviders() {
	return useQuery({
		queryKey: ['auth-providers'],
		queryFn: auth.providers,
		staleTime: 300000,
		gcTime: 300000,
	})
}
