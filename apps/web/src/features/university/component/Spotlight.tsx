import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Laurel } from '@/components/ui/marks'
import news from '../data/humg.json'
import '../university.css'

type Story = (typeof news)[number]
export function Publication({ item }: { item: Story }) {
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
	const item = news[0]
	return (
		<section className="humg-spotlight surface">
			<div>
				<small className="cluster">
					<Laurel className="icon-large" aria-hidden="true" />
					Tin từ nhà trường
				</small>
				<h2>{item.title}</h2>
				<p>{item.summary}</p>
				<div className="cluster">
					<Publication item={item} />
					<Link to="/humg">
						Tất cả tin HUMG <ArrowRight className="icon-small" />
					</Link>
				</div>
			</div>
			<Laurel className="humg-emblem" aria-hidden="true" />
		</section>
	)
}

export function UniversityDigest() {
	return (
		<div className="humg-feed">
			<Spotlight />
			{news.slice(1, 3).map((item) => (
				<article key={item.id}>
					<h3>{item.title}</h3>
					<Publication item={item} />
				</article>
			))}
		</div>
	)
}
