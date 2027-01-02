import { Button } from '@/components/ui/button'
import { authModeFor, homeFor } from './routes'
import { QuickActions } from './QuickActions'
import { Link, useLocation } from '@tanstack/react-router'
import {
	Award,
	Bell,
	ClipboardCheck,
	FolderHeart,
	History,
	Moon,
	LogOut,
	Settings,
	Sun,
	UserRound,
} from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { Fragment, useEffect, useLayoutEffect, useRef } from 'react'
import { useAppearance } from '@/hooks/useAppearance'
import { HomeMark, StudyMark, ContestMark, Laurel } from '@/components/ui/marks'
import { MyAvatar } from '@/components/ui/avatar'
import { useLogout, roleNames, type User } from '@/features/identity'
import { useCommunityNotices } from '@/generated/olympic'

const tabs = [
	['/home', 'Trang chủ', HomeMark, /^\/(home|posts|users)/],
	['/practice', 'Ôn luyện', StudyMark, /^\/(practice|sets|documents)/],
	['/contests', 'Cuộc thi', ContestMark, /^\/(contests|exam|results)/],
	['/honors', 'Vinh danh', Laurel, /^\/(honors|teams|claims|humg)/],
] as const

function Profile({ user }: { user: User }) {
	const logout = useLogout()
	return (
		<DropdownMenu.Root>
			<DropdownMenu.Trigger
				className="avatar w-(--oh-control-height) rounded-full bg-primary text-primary-foreground text-subheading hover:bg-primary-hover hover:text-primary-foreground"
				aria-label="Mở menu tài khoản"
			>
				<MyAvatar user={user} />
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content
					className="profile-menu z-(--oh-layer-menu) w-(--oh-menu-width) max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto rounded-card border border-border bg-surface p-2 shadow-dialog [&_svg]:size-(--oh-icon-nav) [&_[role=menuitem]]:flex [&_[role=menuitem]]:justify-start [&_[role=menuitem]]:items-center [&_[role=menuitem]]:gap-3 [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2.5 [&_[role=menuitem]]:min-h-(--oh-control-height) [&_[role=menuitem]]:font-medium [&_[role=menuitem]]:text-foreground [&_[role=menuitem]]:rounded-chip [&_[role=menuitem]]:cursor-pointer [&_[role=menuitem][data-highlighted]]:bg-accent [&_[role=menuitem][data-highlighted]]:text-brand [&_[role=menuitem][data-highlighted]]:no-underline [&_[role=menuitem][data-highlighted]]:outline-none [&_[role=separator]]:border-t [&_[role=separator]]:border-border [&_[role=separator]]:my-1"
					sideOffset={10}
					align="end"
					collisionPadding={12}
				>
					<DropdownMenu.Label className="font-heading px-3 py-2.5">
						{user.displayName}
						<small>{roleNames[user.role]}</small>
					</DropdownMenu.Label>
					<DropdownMenu.Item asChild>
						<Link from="/" href={`/users/${user.id}`}>
							<UserRound />
							Hồ sơ
						</Link>
					</DropdownMenu.Item>
					{(user.role === 'student' || user.role === 'team_leader') && (
						<>
							<DropdownMenu.Item asChild>
								<Link to="/collection">
									<FolderHeart />
									Bộ sưu tập
								</Link>
							</DropdownMenu.Item>
							<DropdownMenu.Item asChild>
								<Link to="/points">
									<History />
									Lịch sử điểm
								</Link>
							</DropdownMenu.Item>
							<DropdownMenu.Item asChild>
								<Link to="/claims">
									<Award />
									Khai báo giải
								</Link>
							</DropdownMenu.Item>
						</>
					)}
					{user.role === 'lecturer' && (
						<DropdownMenu.Item asChild>
							<Link to="/manage/contests">
								<ClipboardCheck />
								Khu giảng dạy
							</Link>
						</DropdownMenu.Item>
					)}
					{(user.role === 'school_representative' || user.role === 'admin') && (
						<DropdownMenu.Item asChild>
							<Link to="/manage/claims">
								<ClipboardCheck />
								Duyệt thành tích
							</Link>
						</DropdownMenu.Item>
					)}
					{user.role === 'admin' && (
						<DropdownMenu.Item asChild>
							<Link to="/manage/overview">
								<Settings />
								Quản trị
							</Link>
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
						disabled={logout.isPending}
						onSelect={() => logout.mutate()}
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
	const notices = useCommunityNotices({
		query: { refetchInterval: 60000, staleTime: 15000 },
	})
	const count = notices.data?.filter((n) => !n.seen).length ?? 0
	return (
		<Button asChild variant="icon" size="icon">
			<Link
				className="icon-button notice-link relative text-inherit"
				to="/notifications"
				aria-label={count ? `Thông báo, ${count} chưa đọc` : 'Thông báo'}
			>
				<Bell className="icon-nav" />
				{count > 0 && (
					<span className="absolute top-0 right-0 rounded-inset bg-danger px-1 py-px text-small text-surface">
						{count > 99 ? '99+' : count}
					</span>
				)}
			</Link>
		</Button>
	)
}
function AppearanceToggle() {
	const { dark, toggle } = useAppearance()
	useLayoutEffect(() => {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light'
		localStorage.setItem('olympic-theme', dark ? 'dark' : 'light')
	}, [dark])
	const Icon = dark ? Sun : Moon
	return (
		<Button
			variant="icon"
			size="icon"
			type="button"
			className="icon-button appearance-toggle text-inherit"
			aria-label={dark ? 'Dùng giao diện sáng' : 'Dùng giao diện tối'}
			onClick={toggle}
		>
			<Icon className="icon-nav" aria-hidden="true" />
		</Button>
	)
}

export function Navigation({ user }: { user: User | null }) {
	const { pathname } = useLocation()
	const header = useRef<HTMLElement>(null)
	const exam = pathname.startsWith('/exam/')
	useEffect(() => {
		const element = header.current
		if (!pathname || exam || !element) return
		const compact = window.matchMedia?.('(width < 48rem)')
		let anchor = window.scrollY
		function followScroll() {
			const y = Math.max(0, window.scrollY)
			element?.toggleAttribute('data-scrolled', y > 8)
			if (!compact?.matches || (y > 0 && Math.abs(y - anchor) < 12)) return
			element?.toggleAttribute(
				'data-retreat',
				y > element.offsetHeight && y > anchor,
			)
			anchor = y
		}
		followScroll()
		window.addEventListener('scroll', followScroll, { passive: true })
		return () => {
			window.removeEventListener('scroll', followScroll)
			element.removeAttribute('data-retreat')
			element.removeAttribute('data-scrolled')
		}
	}, [exam, pathname])
	const authPage = authModeFor(pathname)
	return (
		<header
			ref={header}
			className={
				pathname === '/' ? 'site-header landing-header' : 'site-header'
			}
		>
			<div className="bar">
				<Link
					to={user ? homeFor(user.role) : '/'}
					className="brand"
					aria-label="HUMG Olympic · Trang chủ"
				>
					<img src="/mark.svg" className="brand-mark" alt="" />
					<span className="brand-name">HUMG</span>
					<span className="brand-accent">Olympic</span>
				</Link>
				{!exam && (
					<nav aria-label="Điều hướng chính">
						{tabs.map(([to, label, Icon, match], i) => (
							<Fragment key={to}>
								{i === 2 && !authPage && <QuickActions user={user} />}
								<Link
									activeOptions={{ exact: true }}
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
				<div className="tools col-start-3 justify-self-end flex items-center gap-3">
					<AppearanceToggle />
					{user ? (
						<>
							{!exam && !authPage && <Notices />}
							<Profile user={user} />
						</>
					) : (
						!authPage && (
							<Link
								className="sign-in rounded-full bg-transparent px-4 py-2 text-sm hover:bg-primary-hover hover:text-primary-foreground hover:no-underline"
								to="/login"
							>
								Đăng nhập
							</Link>
						)
					)}
				</div>
			</div>
		</header>
	)
}
