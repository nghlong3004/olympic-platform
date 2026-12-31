import { useLocation, useRouter } from '@tanstack/react-router'

export function useFilters() {
	const { pathname, searchStr } = useLocation()
	const { history } = useRouter()
	const params = new URLSearchParams(searchStr)
	const value = (name: string, fallback = '') => params.get(name) ?? fallback
	const reset = () => history.replace(pathname)
	const set = (name: string) => (next: string) => {
		if (name !== 'page') params.delete('page')
		if (name === 'metric' && next !== 'Rating') params.delete('subject')
		if (next) params.set(name, next)
		else params.delete(name)
		if (params.size) history.replace(pathname + '?' + params.toString())
		else reset()
	}
	return { value, set, reset }
}
