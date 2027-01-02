import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import {
	BookOpen,
	BookMarked,
	ChevronRight,
	ClipboardCheck,
	FilePlus2,
	Flag,
	GraduationCap,
	type LucideIcon,
	MessageSquarePlus,
	PenLine,
	Plus,
	ScanText,
	ShieldCheck,
	Trophy,
	UserPlus,
	Users,
	X,
	Zap,
} from 'lucide-react'
import { createPortal } from 'react-dom'
import { useRef } from 'react'
import type { User } from '@/features/identity'
import './quick-actions.css'

type Action = [string, string, LucideIcon]
function actions(user: User | null): Action[] {
	if (!user)
		return [
			['Thử giải một câu', '/#kham-pha', Zap],
			['Khám phá bộ đề', '/practice', BookOpen],
			['Kho tài liệu', '/practice?view=notes', BookMarked],
			['Đọc PDF và ảnh', '/documents', ScanText],
			['Tạo tài khoản', '/register', UserPlus],
		]
	if (user.role === 'lecturer')
		return [
			['Ngân hàng câu hỏi', '/manage/contests?create=questions', FilePlus2],
			['Đọc PDF và ảnh', '/documents', ScanText],
			['Tạo bộ đề', '/manage/contests?create=set', BookOpen],
			['Tạo kỳ thi', '/manage/contests?create=contest', Trophy],
			['Kho tài liệu', '/practice?view=notes', BookMarked],
			['Xử lý khiếu nại', '/manage/appeals', Flag],
		]
	if (user.role === 'admin')
		return [
			['Quản lý người dùng', '/manage/admin', Users],
			['Duyệt giảng viên', '/manage/lecturers', GraduationCap],
			['Duyệt thành tích', '/manage/claims', ClipboardCheck],
			['Báo cáo nội dung', '/manage/reports', ShieldCheck],
			['Quản lý đội tuyển', '/manage/teams', GraduationCap],
		]
	if (user.role === 'school_representative')
		return [
			['Duyệt thành tích', '/manage/claims', ClipboardCheck],
			['Đội tuyển', '/teams', Users],
		]
	const items: Action[] = [
		['Chia sẻ kinh nghiệm', '/posts/new', PenLine],
		['Đặt câu hỏi', '/posts/new?kind=discussion', MessageSquarePlus],
		['Luyện nhanh 5 câu', '/practice/run/quick', Zap],
		['Kho tài liệu', '/practice?view=notes', BookMarked],
		['Luyện nhanh 10 câu', '/practice/run/quick?count=10', Zap],
		['Đọc PDF và ảnh', '/documents', ScanText],
		['Chọn bộ đề thi thử', '/practice?view=mock', BookOpen],
		['Khai báo thành tích', '/claims', Trophy],
	]
	if (user.role === 'team_leader') items.push(['Đội tuyển', '/teams', Users])
	return items
}
export function QuickActions({ user }: { user: User | null }) {
	const ref = useRef<HTMLDialogElement>(null)
	const start = useRef(0)
	const items = actions(user)
	const visible = items.length <= 5 ? items.length : 4
	function renderAction([title, url, Icon]: Action) {
		return (
			<Link from="/" key={url} href={url} onClick={() => ref.current?.close()}>
				<Icon className="icon-nav" />
				{title}
				<ChevronRight className="icon-small" />
			</Link>
		)
	}
	return (
		<>
			<Button
				variant="unstyled"
				type="button"
				aria-label="Thao tác nhanh"
				className="quick-launch"
				aria-haspopup="dialog"
				onClick={() => ref.current?.showModal()}
			>
				<Plus />
			</Button>
			{createPortal(
				<dialog
					className="quick-sheet"
					aria-label="Thao tác nhanh"
					ref={ref}
					onPointerDown={(e) => {
						if (e.target === ref.current) ref.current.close()
					}}
				>
					<div>
						<header
							onTouchStart={(e) => {
								start.current = e.touches[0].clientY
							}}
							onTouchEnd={(e) => {
								if (e.changedTouches[0].clientY - start.current > 55)
									ref.current?.close()
							}}
						>
							<h2>Bạn muốn làm gì?</h2>
							<Button
								variant="icon"
								size="icon"
								className="icon-button"
								type="button"
								aria-label="Đóng"
								onClick={() => ref.current?.close()}
							>
								<X />
							</Button>
						</header>
						{items.slice(0, visible).map(renderAction)}
						{items.length > visible && (
							<Collapsible>
								<CollapsibleTrigger>Thao tác khác</CollapsibleTrigger>
								<CollapsibleContent forceMount>
									{items.slice(visible).map(renderAction)}
								</CollapsibleContent>
							</Collapsible>
						)}
					</div>
				</dialog>,
				document.body,
			)}
		</>
	)
}
