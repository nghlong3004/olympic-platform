import { ManagementNav } from './ManagementNav'
import { useLocation } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'
import { PageSkeleton } from '@/components/ui/skeleton'
import type { User } from '@/features/identity'
import { Account, AdminHome, LecturerQueue } from '@/features/identity'

const Community = lazy(() =>
	import('@/features/community').then((m) => ({ default: m.CommunityPage })),
)
const Learning = lazy(() =>
	import('@/features/learning').then((m) => ({ default: m.LearningPage })),
)
const Honors = lazy(() =>
	import('@/features/honors').then((m) => ({ default: m.HonorsPage })),
)

export function Workspace({ user }: { user: User | null }) {
	const { pathname: path } = useLocation()
	const admin =
		[
			'/manage/overview',
			'/manage/admin',
			'/manage/lecturers',
			'/manage/reports',
			'/manage/teams',
		].includes(path) ||
		(path === '/manage/appeals' && user?.role !== 'lecturer')
	const denied = admin
		? user?.role !== 'admin'
		: path === '/manage/claims'
			? user?.role !== 'admin' && user?.role !== 'school_representative'
			: path.startsWith('/manage/') && user?.role !== 'lecturer'
	const privateRoute =
		/^\/(manage|notifications|points|collection|claims|exam)(\/|$)/.test(
			path,
		) ||
		path === '/posts/new' ||
		path.startsWith('/practice/run/')
	const Feature =
		/^\/(home|posts|users|notifications|manage\/(reports|teams))/.test(path)
			? Community
			: /^\/(honors|teams|claims|collection|points|manage\/claims)/.test(path)
				? Honors
				: Learning
	if ((!user && privateRoute) || denied)
		return (
			<section className="surface stack">
				<h1>{user ? 'Truy cập bị từ chối' : 'Đăng nhập để tiếp tục'}</h1>
				{user ? (
					<>
						<p role="alert">Bạn không có quyền xem nội dung này.</p>
						<a href="/home">Về trang chủ</a>
					</>
				) : (
					<a
						href={`/login?returnTo=${encodeURIComponent(path + location.search)}`}
					>
						Đăng nhập
					</a>
				)}
			</section>
		)
	const managed =
		path.startsWith('/manage/') &&
		(user?.role === 'admin' || user?.role === 'lecturer')
	return (
		<div className={managed ? 'management-shell' : 'stack'}>
			{managed && <ManagementNav user={user} />}
			<div className="management-main stack">
				<Suspense fallback={<PageSkeleton path={path} />}>
					{user && path === '/manage/overview' ? (
						<AdminHome />
					) : user && path === '/manage/lecturers' ? (
						<LecturerQueue session={user} />
					) : user && path === '/manage/admin' ? (
						<section className="surface stack">
							<Account session={user} admin />
						</section>
					) : (
						<Feature key={path} path={path} user={user} />
					)}
				</Suspense>
			</div>
		</div>
	)
}
