import { useQuery } from '@tanstack/react-query'
import type { PublicProfile } from '@/generated/model'
import { api } from '@/lib/api'

import { presets } from './avatar-presets'

export function Avatar({ value = '', name }: { value?: string; name: string }) {
	const src = /^photo:[a-f0-9-]{36}$/.test(value)
		? '/api/v1/avatars/' + value.slice(6)
		: value.startsWith('data:image/jpeg;base64,')
			? value
			: null
	return (
		<span
			className="portrait inline-grid place-items-center rounded-full flex-none overflow-hidden size-8 bg-accent text-brand font-heading"
			aria-hidden="true"
		>
			{src ? (
				<img src={src} loading="lazy" alt="" className="size-full object-cover" />
			) : Object.hasOwn(presets, value) ? (
				presets[value as keyof typeof presets]
			) : (
				Array.from(name.trim())[0]?.toUpperCase()
			)}
		</span>
	)
}
export function MyAvatar({
	user,
}: {
	user: { id: string; displayName: string }
}) {
	const path = '/profiles/' + user.id
	const profile = useQuery({
		queryKey: ['community', user.id, path],
		queryFn: () => api.get<PublicProfile>(path),
		staleTime: 60000,
	})
	return <Avatar value={profile.data?.person?.avatar} name={user.displayName} />
}
