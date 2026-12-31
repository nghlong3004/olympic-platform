import { useEffect, useEffectEvent, useRef } from 'react'
import { useAppearance } from '@/hooks/useAppearance'
import { auth, messageFor } from '../api/auth'
import { GoogleLoadError, loadGoogleIdentity } from '../api/google'

// GIS can render a temporary label above its iframe. Reveal the official
// control once the frame occupies the slot, preserving a fallback if it stalls.
function waitForFrame(slot: HTMLElement) {
	const frame = slot.querySelector('iframe')
	if (!frame) return
	slot.dataset.rendering = ''
	const reveal = () => {
		observer.disconnect()
		window.clearTimeout(timeout)
		delete slot.dataset.rendering
	}
	const observer = new IntersectionObserver(
		([entry]) => {
			if (entry.intersectionRatio >= 0.7 && entry.boundingClientRect.height > 0)
				reveal()
		},
		{ root: slot, threshold: 0.7 },
	)
	observer.observe(frame)
	const timeout = window.setTimeout(reveal, 3500)
	return reveal
}

// Each mount owns a single challenge. A resize or theme change only redraws the button.
export function useGoogleButton(
	clientId: string,
	signup: boolean,
	complete: (token: string) => Promise<void>,
	report: (error: string) => void,
) {
	const target = useRef<HTMLDivElement>(null)
	const onToken = useEffectEvent(complete)
	const onError = useEffectEvent(report)
	useEffect(() => {
		const node = target.current
		if (!node) return
		let active = true
		let observer: ResizeObserver | undefined
		let stopWaiting: (() => void) | undefined
		let unsubscribe: (() => void) | undefined
		async function mount(element: HTMLDivElement) {
			try {
				const sdk = await loadGoogleIdentity()
				if (!active) return
				const { nonce } = await auth.googleChallenge()
				if (!active) return
				// A single-use challenge can only complete once, even if the SDK
				// fires two callbacks before React commits the busy state.
				let submitted = false
				sdk.initialize({
					client_id: clientId,
					nonce,
					auto_select: false,
					callback: ({ credential }) => {
						if (!active || submitted) return
						submitted = true
						void onToken(credential)
					},
				})
				let previous = ''
				const draw = () => {
					const width = Math.min(400, Math.floor(element.clientWidth))
					const theme = useAppearance.getState().dark
						? 'filled_black'
						: 'outline'
					const key = theme + width
					if (!active || width < 1 || key === previous) return
					previous = key
					stopWaiting?.()
					element.replaceChildren()
					sdk.renderButton(element, {
						width,
						type: 'standard',
						locale: 'vi',
						theme,
						shape: 'pill',
						text:
							width < 248 ? 'signin' : signup ? 'signup_with' : 'signin_with',
						size: 'large',
					})
					stopWaiting = waitForFrame(element)
				}
				draw()
				observer = new ResizeObserver(draw)
				observer.observe(element)
				unsubscribe = useAppearance.subscribe(draw)
			} catch (e) {
				if (active)
					onError(e instanceof GoogleLoadError ? e.message : messageFor(e))
			}
		}
		void mount(node)
		return () => {
			active = false
			observer?.disconnect()
			unsubscribe?.()
			stopWaiting?.()
			node.replaceChildren()
		}
	}, [clientId, signup])
	return target
}
