import { Select, SelectItem } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ListRestart, Newspaper } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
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
			<header>
				<h1>Tin Olympic HUMG</h1>
				<p className="muted">
					Tin từ Trường Đại học Mỏ – Địa chất. Chọn ngày đăng để xem bài gốc.
				</p>
			</header>
			<div className="cluster humg-filters">
				<label>
					Môn Olympic
					<Select
						value={subject}
						onValueChange={(value) => select('subject', value)}
					>
						<SelectItem value="">Tất cả các môn</SelectItem>
						{subjects.map((value) => (
							<SelectItem key={value}>{value}</SelectItem>
						))}
					</Select>
				</label>
				<label>
					Năm đăng
					<Select value={year} onValueChange={(value) => select('year', value)}>
						<SelectItem value="">Tất cả các năm</SelectItem>
						{years.map((value) => (
							<SelectItem key={value}>{value}</SelectItem>
						))}
					</Select>
				</label>
				<Button
					variant="platform"
					type="button"
					className="secondary"
					disabled={!year && !subject}
					onClick={() => void navigate({ to: '/humg', resetScroll: false })}
				>
					<ListRestart className="icon-default" /> Xóa bộ lọc
				</Button>
				<small className="muted" role="status">
					{filtered.length} bản tin
				</small>
			</div>
			{filtered.length ? (
				<div className="humg-archive">
					{filtered.map((item) => (
						<article
							className={
								item.id === '9290' ? 'surface humg-spotlight' : 'surface'
							}
							key={item.id}
						>
							{item.id === '9290' && (
								<img
									src="/humg/HUMG-2026-khai-mac.webp"
									alt="Lễ khai mạc Olympic Toán năm 2026"
								/>
							)}
							<div>
								<small>{item.subject}</small>
								<h2>{item.title}</h2>
								<p>{item.summary}</p>
								<Publication item={item} />
							</div>
						</article>
					))}
				</div>
			) : (
				<EmptyState icon={Newspaper}>Không có bản tin phù hợp.</EmptyState>
			)}
		</div>
	)
}
