import { QuickActions } from './QuickActions'
import { Link, useLocation } from '@tanstack/react-router'
import {
	Award,
	Bell,
	BookOpen,
	ClipboardCheck,
	FolderHeart,
	History,
	House,
	LogOut,
	Medal,
	Moon,
	Settings,
	Sun,
	Trophy,
	UserRound,
} from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { Fragment, useEffect, useLayoutEffect, useRef } from 'react'
import { toast } from 'sonner'
import { create } from 'zustand'
import { MyAvatar } from '@/components/ui/avatar'
import { auth, roleNames, type User } from '@/features/identity'
import { useCommunityNotices } from '@/generated/olympic'

const useAppearance = create<{ dark: boolean; toggle: () => void }>((set) => ({
	dark:
		(localStorage.getItem('olympic-theme') ??
			(window.matchMedia?.('(prefers-color-scheme: dark)').matches
				? 'dark'
				: 'light')) === 'dark',
	toggle: () => set((state) => ({ dark: !state.dark })),
}))

const tabs = [
	['/home', 'Trang chủ', House, /^\/(home|posts|users)/],
	['/practice', 'Ôn luyện', BookOpen, /^\/(practice|sets)/],
	['/contests', 'Cuộc thi', Trophy, /^\/(contests|exam|results)/],
	['/honors', 'Vinh danh', Medal, /^\/(honors|teams|claims)/],
] as const

function Profile({ user }: { user: User }) {
	return (
		<DropdownMenu.Root>
			<DropdownMenu.Trigger className="avatar" aria-label="Mở menu tài khoản">
				<MyAvatar user={user} />
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content
					className="profile-menu"
					sideOffset={10}
					align="end"
					collisionPadding={12}
				>
					<DropdownMenu.Label>
						{user.displayName}
						<small>{roleNames[user.role]}</small>
					</DropdownMenu.Label>
					<DropdownMenu.Item asChild>
						<a href={`/users/${user.id}`}>
							<UserRound />
							Hồ sơ
						</a>
					</DropdownMenu.Item>
					{(user.role === 'student' || user.role === 'team_leader') && (
						<>
							<DropdownMenu.Item asChild>
								<a href="/collection">
									<FolderHeart />
									Bộ sưu tập
								</a>
							</DropdownMenu.Item>
							<DropdownMenu.Item asChild>
								<a href="/points">
									<History />
									Lịch sử điểm
								</a>
							</DropdownMenu.Item>
							<DropdownMenu.Item asChild>
								<a href="/claims">
									<Award />
									Khai báo giải
								</a>
							</DropdownMenu.Item>
						</>
					)}
					{user.role === 'lecturer' && (
						<DropdownMenu.Item asChild>
							<a href="/manage/contests">
								<ClipboardCheck />
								Khu giảng dạy
							</a>
						</DropdownMenu.Item>
					)}
					{(user.role === 'school_representative' || user.role === 'admin') && (
						<DropdownMenu.Item asChild>
							<a href="/manage/claims">
								<ClipboardCheck />
								Duyệt thành tích
							</a>
						</DropdownMenu.Item>
					)}
					{user.role === 'admin' && (
						<DropdownMenu.Item asChild>
							<a href="/manage/overview">
								<Settings />
								Quản trị
							</a>
						</DropdownMenu.Item>
					)}
					<DropdownMenu.Item asChild>
						<Link to="/account">
							<Settings />
							Tài khoản
						</Link>
					</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Item
						onSelect={() => {
							void auth.logout().then(
								() => toast.success('Đã đăng xuất.'),
								() =>
									toast.error(
										'Chưa thể đăng xuất. Hãy kiểm tra kết nối và thử lại.',
									),
							)
						}}
					>
						<LogOut />
						Đăng xuất
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	)
}
function Notices() {
	const notices = useCommunityNotices({ query: { refetchInterval: 60000 } })
	const count = notices.data?.filter((n) => !n.seen).length ?? 0
	return (
		<a
			className="icon-button notice-link"
			href="/notifications"
			aria-label={count ? `Thông báo, ${count} chưa đọc` : 'Thông báo'}
		>
			<Bell className="icon-nav" />
			{count > 0 && <span>{count > 99 ? '99+' : count}</span>}
		</a>
	)
}
export function Navigation({ user }: { user: User | null }) {
	const { pathname } = useLocation()
	const { dark, toggle } = useAppearance()
	useLayoutEffect(() => {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light'
		localStorage.setItem('olympic-theme', dark ? 'dark' : 'light')
	}, [dark])
	const header = useRef<HTMLElement>(null)
	useEffect(() => {
		const element = header.current
		if (pathname !== '/' || !element) return
		let anchor = window.scrollY
		function followScroll() {
			const y = Math.max(0, window.scrollY)
			if (y > 0 && Math.abs(y - anchor) < 12) return
			element?.toggleAttribute(
				'data-retreat',
				y > element.offsetHeight && y > anchor,
			)
			anchor = y
		}
		window.addEventListener('scroll', followScroll, { passive: true })
		return () => {
			window.removeEventListener('scroll', followScroll)
			element.removeAttribute('data-retreat')
		}
	}, [pathname])
	const exam = pathname.startsWith('/exam/')
	const authPage = ['/login', '/register', '/forgot-password'].includes(
		pathname,
	)
	return (
		<header
			ref={header}
			className={
				pathname === '/' ? 'site-header landing-header' : 'site-header'
			}
		>
			<div className="bar">
				<Link
					to={
						user?.role === 'admin'
							? '/manage/overview'
							: user?.role === 'lecturer'
								? '/manage/contests'
								: user
									? '/home'
									: '/'
					}
					className="brand"
				>
					<img src="/mark.svg" className="brand-mark" alt="" />
					HUMG<span>Olympic</span>
				</Link>
				{!exam && (
					<nav aria-label="Điều hướng chính">
						{tabs.map(([to, label, Icon, match], i) => (
							<Fragment key={to}>
								{i === 2 && !authPage && <QuickActions user={user} />}
								<Link
									to={to}
									aria-current={match.test(pathname) ? 'page' : undefined}
								>
									<Icon className="icon-nav" />
									{label}
								</Link>
							</Fragment>
						))}
					</nav>
				)}
				<div className="tools">
					<button
						type="button"
						className="icon-button"
						aria-label={dark ? 'Dùng giao diện sáng' : 'Dùng giao diện tối'}
						onClick={toggle}
					>
						{dark ? (
							<Sun className="icon-nav" />
						) : (
							<Moon className="icon-nav" />
						)}
					</button>
					{user ? (
						<>
							{!exam && !authPage && <Notices />}
							<Profile user={user} />
						</>
					) : (
						!authPage && (
							<Link className="sign-in" to="/login">
								Đăng nhập
							</Link>
						)
					)}
				</div>
			</div>
		</header>
	)
}
