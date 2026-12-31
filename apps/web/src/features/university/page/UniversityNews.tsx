import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ListRestart, Newspaper } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { Laurel } from '@/components/ui/marks'
import { Publication } from '../component/Spotlight'
import items from '../data/humg.json'

const years = [...new Set(items.map((item) => item.date.slice(0, 4)))]
const subjects = [...new Set(items.map((item) => item.subject))]
export function UniversityNews() {
	const navigate = useNavigate({ from: '/humg' })
	const search = useLocation({ select: (loc) => loc.searchStr })
	const params = new URLSearchParams(search)
	const year = params.get('year') ?? ''
	const subject = params.get('subject') ?? ''
	const filtered = items.filter(
		(item) =>
			(!year || item.date.startsWith(year)) &&
			(!subject || item.subject === subject),
	)
	function select(name: string, value: string) {
		if (value) params.set(name, value)
		else params.delete(name)
		void navigate({
			href: '/humg' + (params.size ? '?' + params : ''),
			resetScroll: false,
		})
	}
	return (
		<div className="humg-news stack">
			<Link to="/honors">
				<ArrowLeft className="icon-default" /> Về Vinh danh
			</Link>
			<header className="humg-spotlight surface">
				<div>
					<h1>Tin Olympic HUMG</h1>
					<p>
						Tổng hợp từ Trường Đại học Mỏ – Địa chất. Chọn ngày đăng để đọc bài
						gốc trên cổng thông tin của trường.
					</p>
				</div>
				<Laurel className="humg-emblem" aria-hidden="true" />
			</header>
			<div className="cluster humg-filters">
				<label>
					Môn Olympic
					<select
						value={subject}
						onChange={(e) => select('subject', e.target.value)}
					>
						<option value="">Tất cả các môn</option>
						{subjects.map((value) => (
							<option key={value}>{value}</option>
						))}
					</select>
				</label>
				<label>
					Năm đăng
					<select value={year} onChange={(e) => select('year', e.target.value)}>
						<option value="">Tất cả các năm</option>
						{years.map((value) => (
							<option key={value}>{value}</option>
						))}
					</select>
				</label>
				<button
					type="button"
					className="secondary"
					disabled={!year && !subject}
					onClick={() => void navigate({ to: '/humg', resetScroll: false })}
				>
					<ListRestart className="icon-default" /> Xóa bộ lọc
				</button>
				<small className="muted" role="status">
					{filtered.length} bản tin
				</small>
			</div>
			{filtered.length ? (
				<div className="humg-archive">
					{filtered.map((item) => (
						<article className="surface" key={item.id}>
							<small>{item.subject}</small>
							<h2>{item.title}</h2>
							<p>{item.summary}</p>
							<Publication item={item} />
						</article>
					))}
				</div>
			) : (
				<EmptyState icon={Newspaper}>Không có bản tin phù hợp.</EmptyState>
			)}
		</div>
	)
}
