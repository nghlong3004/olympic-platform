import {
	BookOpenCheck,
	BookMarked,
	ClipboardCheck,
	FilePlus2,
	Flag,
	GraduationCap,
	LayoutDashboard,
	Library,
	type LucideIcon,
	MessagesSquare,
	ShieldCheck,
	Trophy,
	Users,
	UsersRound,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import type { User } from '@/features/identity'
import { roleNames } from '@/features/identity'
import './management.css'
type Tool = [string, string, LucideIcon]
const teaching: Tool[] = [
	['/manage/contests', 'Kỳ thi của tôi', Trophy],
	['/practice?view=notes', 'Tài liệu giảng dạy', BookMarked],
	['/manage/contests?create=questions', 'Ngân hàng câu hỏi', Library],
	['/manage/contests?create=set', 'Tạo bộ đề', BookOpenCheck],
	['/manage/contests?create=contest', 'Tạo kỳ thi', FilePlus2],
	['/manage/appeals', 'Khiếu nại được chuyển đến', MessagesSquare],
]
const administration: Tool[] = [
	['/manage/overview', 'Tổng quan', LayoutDashboard],
	['/manage/admin', 'Người dùng', Users],
	['/manage/lecturers', 'Duyệt giảng viên', GraduationCap],
	['/manage/claims', 'Thành tích', ClipboardCheck],
	['/manage/reports', 'Báo cáo', Flag],
	['/manage/teams', 'Đội tuyển', UsersRound],
	['/manage/appeals', 'Khiếu nại', MessagesSquare],
]
export function ManagementNav({ user }: { user: User }) {
	const navigate = useNavigate({ from: '/' })
	const { pathname, searchStr } = useLocation()
	const isTeacher = user.role === 'lecturer'
	const options = isTeacher ? teaching : administration
	const create = new URLSearchParams(searchStr).get('create')
	const active = pathname.startsWith('/manage/contests')
		? '/manage/contests' + (create ? '?create=' + create : '')
		: pathname
	const Icon = isTeacher ? GraduationCap : ShieldCheck
	return (
		<aside className="management-nav surface">
			<span className="cluster">
				<Icon className="icon-large" />
				{roleNames[user.role]}
			</span>
			<nav aria-label="Công cụ quản lý">
				{options.map(([href, label, Item]) => (
					<Link
						activeOptions={{ exact: true }}
						from="/"
						key={href}
						aria-current={active === href ? 'page' : undefined}
						href={href}
					>
						<Item className="icon-default" />
						{label}
					</Link>
				))}
			</nav>
			<select
				aria-label="Công cụ quản lý"
				value={active}
				onChange={(e) => void navigate({ href: e.target.value })}
			>
				{options.map(([href, label]) => (
					<option key={href} value={href}>
						{label}
					</option>
				))}
			</select>
		</aside>
	)
}
