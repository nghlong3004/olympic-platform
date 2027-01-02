import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Newspaper } from 'lucide-react'
import { type UniversityNewsItem, useUniversityNews } from '../data/news'
import '../university.css'

export function Publication({ item }: { item: UniversityNewsItem }) {
	return (
		<a href={item.url} target="_blank" rel="noopener noreferrer">
			HUMG ·{' '}
			<time dateTime={item.date}>
				{item.date.split('-').reverse().join('/')}
			</time>
			<ArrowUpRight className="icon-small" aria-hidden="true" />
		</a>
	)
}

export function Spotlight() {
	const query = useUniversityNews()
	if (query.isPending) return <Skeleton shape="panel" />
	if (query.isError) {
		return (
			<section className="humg-spotlight surface" role="alert">
				<div>
					<small>Tin từ nhà trường</small>
					<p>Chưa tải được tin từ HUMG.</p>
					<div className="cluster">
						<Button
							variant="ghost"
							size="plain"
							type="button"
							onClick={() => void query.refetch()}
						>
							Thử lại
						</Button>
						<Link to="/humg">
							Tất cả tin HUMG <ArrowRight className="icon-small" />
						</Link>
					</div>
				</div>
			</section>
		)
	}
	const item = query.data[0]
	if (!item) {
		return <EmptyState icon={Newspaper}>Chưa có tin từ HUMG.</EmptyState>
	}
	return (
		<section className="humg-spotlight surface col-span-full grid grid-cols-1 items-center gap-4">
			{item.id === '9290' && (
				<img
					className="w-full rounded-inset"
					src="/humg/HUMG-2026-be-mac.webp"
					alt="Lễ bế mạc Olympic Toán năm 2026"
					loading="lazy"
				/>
			)}
			<div className="grid gap-2">
				<small className="font-action text-muted-foreground">
					Tin từ nhà trường
				</small>
				<h2 className="text-section">{item.title}</h2>
				<p className="leading-reading">{item.summary}</p>
				<div className="cluster gap-y-0 gap-x-5 leading-reading">
					<Publication item={item} />
					<Link to="/humg">
						Tất cả tin HUMG <ArrowRight className="icon-small" />
					</Link>
				</div>
			</div>
		</section>
	)
}

export function UniversityDigest() {
	const query = useUniversityNews()
	if (query.isPending) return <Skeleton shape="rows" />
	if (query.isError) {
		return (
			<div className="humg-feed">
				<Spotlight />
			</div>
		)
	}
	if (!query.data.length) {
		return (
			<div className="humg-feed">
				<EmptyState icon={Newspaper}>Chưa có tin từ HUMG.</EmptyState>
			</div>
		)
	}
	return (
		<div className="humg-feed">
			<Spotlight />
			{query.data.slice(1, 3).map((item) => (
				<article
					key={item.id}
					className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border py-3 max-sm:grid-cols-1 max-sm:gap-0"
				>
					<h3 className="text-subheading font-action">{item.title}</h3>
					<Publication item={item} />
				</article>
			))}
		</div>
	)
}
