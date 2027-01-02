import { Select, SelectItem } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ListRestart, Newspaper } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { Publication } from '../component/Spotlight'
import { useUniversityNews } from '../data/news'

export function UniversityNews() {
	const navigate = useNavigate({ from: '/humg' })
	const search = useLocation({ select: (loc) => loc.searchStr })
	const params = new URLSearchParams(search)
	const year = params.get('year') ?? ''
	const subject = params.get('subject') ?? ''
	const query = useUniversityNews()
	const items = query.data ?? []
	const years = [...new Set(items.map((item) => item.date.slice(0, 4)))]
	const subjects = [...new Set(items.map((item) => item.subject))]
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
		<div className="humg-news stack mx-auto w-full max-w-[66rem]">
			<Link to="/honors">
				<ArrowLeft className="icon-default" /> Về Vinh danh
			</Link>
			<header>
				<h1>Tin Olympic HUMG</h1>
				<p className="muted">
					Tin từ Trường Đại học Mỏ – Địa chất. Chọn ngày đăng để xem bài gốc.
				</p>
			</header>
			{query.isPending ? (
				<Skeleton shape="rows" />
			) : query.isError ? (
				<div className="surface stack" role="alert">
					<p>Chưa tải được danh sách tin Olympic HUMG.</p>
					<div>
						<Button
							variant="ghost"
							size="plain"
							type="button"
							onClick={() => void query.refetch()}
						>
							Thử lại
						</Button>
					</div>
				</div>
			) : !items.length ? (
				<EmptyState icon={Newspaper}>Chưa có bản tin nào từ HUMG.</EmptyState>
			) : (
				<>
					<div className="cluster humg-filters items-end">
						<label className="m-0 grid min-w-0 flex-[1_1_10rem] gap-2">
							Môn Olympic
							<Select
								className="w-full font-body"
								value={subject}
								onValueChange={(value) => select('subject', value)}
							>
								<SelectItem value="">Tất cả các môn</SelectItem>
								{subjects.map((value) => (
									<SelectItem key={value}>{value}</SelectItem>
								))}
							</Select>
						</label>
						<label className="m-0 grid min-w-0 flex-[1_1_10rem] gap-2">
							Năm đăng
							<Select
								className="w-full font-body"
								value={year}
								onValueChange={(value) => select('year', value)}
							>
								<SelectItem value="">Tất cả các năm</SelectItem>
								{years.map((value) => (
									<SelectItem key={value}>{value}</SelectItem>
								))}
							</Select>
						</label>
						<Button
							variant="secondary"
							type="button"
							disabled={!year && !subject}
							onClick={() => void navigate({ to: '/humg', resetScroll: false })}
						>
							<ListRestart className="icon-default" /> Xóa bộ lọc
						</Button>
						<small
							className="muted leading-(--oh-control-height)"
							role="status"
						>
							{filtered.length} bản tin
						</small>
					</div>
					{filtered.length ? (
						<div className="humg-archive grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-(--oh-layout-gap)">
							{filtered.map((item) => (
								<article
									className={
										item.id === '9290'
											? 'surface humg-spotlight col-span-full grid grid-cols-1 items-center gap-4'
											: 'surface'
									}
									key={item.id}
								>
									{item.id === '9290' && (
										<img
											className="w-full rounded-inset"
											src="/humg/HUMG-2026-khai-mac.webp"
											alt="Lễ khai mạc Olympic Toán năm 2026"
										/>
									)}
									<div className="flex h-full flex-col items-start justify-center gap-2">
										<small className="font-action text-muted-foreground">
											{item.subject}
										</small>
										<h2 className="text-section text-pretty">{item.title}</h2>
										<p className="grow leading-reading">{item.summary}</p>
										<Publication item={item} />
									</div>
								</article>
							))}
						</div>
					) : (
						<EmptyState icon={Newspaper}>Không có bản tin phù hợp.</EmptyState>
					)}
				</>
			)}
		</div>
	)
}
