interface GoogleIdentity {
	initialize(options: {
		client_id: string
		nonce: string
		auto_select: false
		callback: (response: { credential: string }) => void
	}): void
	renderButton(
		target: HTMLElement,
		options: {
			type: 'standard'
			locale: 'vi'
			text: 'signin_with' | 'signin' | 'signup_with'
			size: 'large'
			theme: 'outline' | 'filled_black'
			shape: 'pill'
			width: number
		},
	): void
}

declare global {
	interface Window {
		google?: { accounts?: { id?: GoogleIdentity } }
	}
}

export class GoogleLoadError extends Error {}

let loading: Promise<GoogleIdentity> | undefined

// Load only on a configured login page or on explicit account-link intent.
export function loadGoogleIdentity() {
	const ready = window.google?.accounts?.id
	if (ready) return Promise.resolve(ready)
	if (loading) return loading
	loading = new Promise<GoogleIdentity>((resolve, reject) => {
		const script = document.createElement('script')
		const fail = () => {
			window.clearTimeout(timeout)
			script.remove()
			loading = undefined
			reject(
				new GoogleLoadError(
					'Không thể kết nối với Google. Hãy kiểm tra mạng hoặc dùng email và mật khẩu.',
				),
			)
		}
		const timeout = window.setTimeout(fail, 12000)
		script.async = true
		script.src = 'https://accounts.google.com/gsi/client?hl=vi'
		script.onload = () => {
			const sdk = window.google?.accounts?.id
			if (!sdk) return fail()
			window.clearTimeout(timeout)
			resolve(sdk)
		}
		script.onerror = fail
		document.head.append(script)
	})
	return loading
}
