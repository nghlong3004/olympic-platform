import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useEffect, useState, useRef } from 'react'
import {
	ChevronLeft,
	ChevronRight,
	RotateCw,
	ZoomIn,
	ZoomOut,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import type { Source } from '../lib/source'

type PreviewProps = {
	source: Source
	page: number
	move: (page: number) => void
	angle: number
	rotate: () => void
}
export function Preview({ source, page, move, angle, rotate }: PreviewProps) {
	const [zoom, changeZoom] = useState(100)
	const [draft, write] = useState(String(page))
	const [width, measure] = useState(0)
	const viewer = useRef<HTMLElement>(null)
	const [retry, request] = useState(0)
	const pdf = source.kind === 'pdf'
	const clamp = (target: number) => Math.min(source.count, Math.max(1, target))
	function jump() {
		const target = /^\d+$/.test(draft) ? clamp(Number(draft)) : page
		write(String(target))
		move(target)
	}
	useEffect(() => {
		const current = viewer.current
		if (!current) return
		const observer = new ResizeObserver(([entry]) => {
			measure(Math.round(entry.contentRect.width))
		})
		observer.observe(current)
		return () => observer.disconnect()
	}, [])
	useEffect(() => {
		write(String(page))
		viewer.current?.scrollTo(0, 0)
	}, [page])
	return (
		<section className="reader-preview" aria-label="Xem tài liệu">
			<div className="reader-tools">
				{pdf && (
					<div className="reader-controls">
						<Button
							variant="platform"
							className="icon-button"
							type="button"
							aria-label="Trang trước"
							disabled={page === 1}
							onClick={() => move(page - 1)}
						>
							<ChevronLeft />
						</Button>
						<Input
							platform
							type="text"
							inputMode="numeric"
							aria-label="Số trang"
							className="reader-page"
							maxLength={3}
							value={draft}
							onChange={(e) => write(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault()
									jump()
								}
								if (e.key === 'Escape') {
									e.preventDefault()
									write(String(page))
								}
							}}
							onBlur={jump}
						/>
						<span>/ {source.count}</span>
						<Button
							variant="platform"
							className="icon-button"
							type="button"
							aria-label="Trang sau"
							disabled={page === source.count}
							onClick={() => move(page + 1)}
						>
							<ChevronRight />
						</Button>
					</div>
				)}
				<div className="reader-controls">
					<Button
						variant="platform"
						className="icon-button"
						type="button"
						aria-label="Thu nhỏ"
						disabled={zoom <= 50}
						onClick={() => changeZoom(zoom - 25)}
					>
						<ZoomOut />
					</Button>
					<Button
						variant="platform"
						type="button"
						aria-label="Vừa chiều rộng"
						title="Vừa chiều rộng"
						onClick={() => changeZoom(100)}
					>
						{zoom}%
					</Button>
					<Button
						variant="platform"
						className="icon-button"
						type="button"
						aria-label="Phóng to"
						disabled={zoom >= 250}
						onClick={() => changeZoom(zoom + 25)}
					>
						<ZoomIn />
					</Button>
					<Button
						variant="platform"
						className="icon-button"
						type="button"
						aria-label="Xoay phải 90 độ"
						onClick={rotate}
					>
						<RotateCw />
					</Button>
				</div>
			</div>
			<section
				ref={viewer}
				className="reader-window"
				aria-keyshortcuts={
					pdf && zoom <= 100 ? 'ArrowLeft ArrowRight' : undefined
				}
				// biome-ignore lint/a11y/noNoninteractiveTabindex: this scroll area also accepts page navigation with the arrow keys.
				tabIndex={0}
				aria-label="Trang đang xem"
				onKeyDown={(e) => {
					if (
						e.altKey ||
						e.ctrlKey ||
						e.metaKey ||
						e.shiftKey ||
						!pdf ||
						zoom > 100
					)
						return
					if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
					e.preventDefault()
					move(clamp(page + (e.key === 'ArrowRight' ? 1 : -1)))
				}}
			>
				<PageCanvas
					key={retry}
					source={source}
					page={page}
					angle={angle}
					width={width}
					zoom={zoom}
					retry={() => request((v) => v + 1)}
				/>
			</section>
		</section>
	)
}

type PageCanvasProps = Pick<PreviewProps, 'source' | 'page' | 'angle'> & {
	width: number
	zoom: number
	retry: () => void
}
function PageCanvas({
	source,
	page,
	angle,
	width,
	zoom,
	retry,
}: PageCanvasProps) {
	const paper = useRef<HTMLDivElement>(null)
	const [status, setStatus] = useState<'painting' | 'ready' | 'error'>(
		'painting',
	)
	const pdf = source.kind === 'pdf'
	useEffect(() => {
		const holder = paper.current
		if (!holder || !width) return
		const task = new AbortController()
		setStatus('painting')
		const target = Math.round(
			((width * zoom) / 100) * Math.min(2, globalThis.devicePixelRatio || 1),
		)
		let canvas: HTMLCanvasElement | undefined
		source.paint(page, angle, target, task.signal).then(
			(frame) => {
				if (task.signal.aborted) {
					frame.width = 0
					return
				}
				canvas = frame
				frame.setAttribute('role', 'img')
				frame.setAttribute(
					'aria-label',
					pdf ? `Trang ${page} trong ${source.count}` : 'Xem ảnh',
				)
				holder.replaceChildren(frame)
				setStatus('ready')
			},
			() => {
				if (!task.signal.aborted) setStatus('error')
			},
		)
		return () => {
			task.abort()
			if (canvas) {
				canvas.remove()
				canvas.width = 0
				canvas.height = 0
			}
		}
	}, [source, page, angle, width, zoom, pdf])
	return (
		<>
			{status === 'painting' && <Skeleton shape="preview" />}
			{status === 'error' && (
				<div className="stack reader-warning" role="alert">
					Không hiển thị được trang này.
					<Button
						variant="platform"
						type="button"
						className="secondary"
						onClick={retry}
					>
						Thử lại
					</Button>
				</div>
			)}
			<div ref={paper} className="reader-paper" style={{ width: `${zoom}%` }} />
		</>
	)
}
