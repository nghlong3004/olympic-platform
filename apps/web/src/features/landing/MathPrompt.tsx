import { useEffect, useRef } from 'react'

export function MathPrompt({ formula }: { formula: string }) {
	const target = useRef<HTMLDivElement>(null)
	useEffect(() => {
		const el = target.current
		if (!el) return
		let active = true
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return
				observer.disconnect()
				void Promise.all([
					import('katex'),
					import('katex/dist/katex-swap.min.css'),
				])
					.then(([{ default: katex }]) => {
						if (active)
							katex.render(formula, el, {
								displayMode: true,
								throwOnError: false,
							})
					})
					.catch(() => {
						if (active) el.textContent = formula
					})
			},
			{ rootMargin: '200px' },
		)
		observer.observe(el)
		return () => {
			active = false
			observer.disconnect()
		}
	}, [formula])
	return <div className="warmup-formula" ref={target} />
}
