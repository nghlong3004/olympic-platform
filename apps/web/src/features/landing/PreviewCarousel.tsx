import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
type Props = {
	title: string
	nextLabel: string
	slides: { id: string; content: ReactNode }[]
	picker?: (reset: () => void) => ReactNode
}
export function PreviewCarousel({ title, nextLabel, slides, picker }: Props) {
	const [position, setPosition] = useState(0)
	const touch = useRef<{ x: number; y: number } | null>(null)
	const count = slides.length
	const index = position % count
	function move(n: number) {
		setPosition((index + n + count) % count)
	}
	return (
		<section className="preview-carousel" aria-label={title}>
			<div className="controls">
				{picker ? picker(() => setPosition(0)) : <span>{title}</span>}
				{count > 1 && (
					<div>
						<Button
							variant="platform"
							type="button"
							aria-label="Nội dung trước"
							onClick={() => move(-1)}
						>
							<ChevronLeft />
						</Button>
						<Button
							variant="platform"
							type="button"
							aria-label={nextLabel}
							onClick={() => move(1)}
						>
							<ChevronRight />
						</Button>
					</div>
				)}
			</div>
			<section
				aria-live="polite"
				className="slide"
				aria-label={`${index + 1}/${count}`}
				key={slides[index].id}
				onTouchStart={(e) => {
					touch.current =
						e.touches.length === 1
							? { x: e.touches[0].clientX, y: e.touches[0].clientY }
							: null
				}}
				onTouchEnd={(e) => {
					const start = touch.current
					touch.current = null
					if (!start) return
					const dx = e.changedTouches[0].clientX - start.x,
						dy = e.changedTouches[0].clientY - start.y
					if (Math.abs(dx) > 44 && Math.abs(dx) > 1.5 * Math.abs(dy))
						move(dx < 0 ? 1 : -1)
				}}
			>
				{slides[index].content}
			</section>
		</section>
	)
}
