import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Bookmark, Download } from 'lucide-react'
import type { useBookmarks } from '../lib/guides'
import { guidePath, pdfPath, type Guide } from '@/features/materials'
import { student, subjects, type Viewer } from '../lib/shared'
import './guides.css'

type Shelf = ReturnType<typeof useBookmarks>
export function SaveGuide({
	guide,
	bookmarks,
}: {
	guide: Guide
	bookmarks: Shelf
}) {
	const saved = bookmarks.has(guide)
	return (
		<Button variant="icon" size="icon"
			type="button"
			className="icon-button"
			aria-label={(saved ? 'Bỏ lưu ' : 'Lưu ') + guide.title}
			aria-pressed={saved}
			onClick={() => bookmarks.toggle(guide)}
		>
			<Bookmark
				className="icon-default"
				fill={saved ? 'currentColor' : 'none'}
			/>
		</Button>
	)
}

export function Formula({ guide }: { guide: Guide }) {
	return (
		<div className="guide-formula" data-subject={guide.subject}>
			{guide.formula}
			<svg
				viewBox="0 0 160 90"
				aria-hidden="true"
				fill="none"
				stroke="currentColor"
				strokeWidth=".8"
			>
				{Array.from({ length: 16 }, (_, i) => {
					const d =
						guide.id === 'ma-tran'
							? `M${i * 10} 0 L${160 - i * 10} 90 L${i * 10} 0 M0 ${i * 6} L160 ${90 - i * 6}`
							: guide.id === 'khong-gian'
								? `M${i * 8 - 10} 0 l50 90 M0 ${i * 7 + 12} l160 -70`
								: guide.id === 'gioi-han'
									? `M0 ${100 - i * 2} Q${45 + i * 4} ${-70 + i * 6} 160 ${65 - i * 3}`
									: `M0 ${45 + i * 4} C65 ${-50 + i * 4} 90 ${175 - i * 6} 165 ${i * 2 - 18}`
					return <path key={d} d={d} />
				})}
			</svg>
		</div>
	)
}
export function GuideShelf({
	items,
	bookmarks,
	user,
}: {
	items: Guide[]
	bookmarks: Shelf
	user: Viewer
}) {
	return (
		<section className="stack">
			<header className="page-heading">
				<h2>
					{user?.role === 'lecturer'
						? 'Tài liệu giảng dạy'
						: 'Chuyên đề ôn tập'}
				</h2>
				<small>{items.length} chuyên đề</small>
			</header>
			<div className="guide-shelf">
				{items.map((g) => (
					<article key={g.id} className="surface guide-card">
						<Formula guide={g} />
						<div className="guide-summary">
							<div>
								<small>
									{subjects[g.subject]} · {g.questions.length} câu tự luyện
								</small>
								<h3>
									<Link from="/" href={guidePath(g)}>
										{g.title}
									</Link>
								</h3>
							</div>
							{student(user) && <SaveGuide guide={g} bookmarks={bookmarks} />}
						</div>
						<p>{g.goal}</p>
						<div className="guide-links">
							<Link from="/" href={guidePath(g)}>
								{user?.role === 'lecturer' ? 'Chuẩn bị bài' : 'Đọc chuyên đề'}
								<ArrowRight className="icon-small" />
							</Link>
							<a href={pdfPath(g)} download aria-label={'Tải PDF ' + g.title}>
								<Download className="icon-small" />
								PDF · 3 trang
							</a>
						</div>
					</article>
				))}
			</div>
		</section>
	)
}
