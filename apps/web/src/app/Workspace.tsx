import { DocumentPage } from '@/features/documents'
import { UniversityNews } from '@/features/university'
import { Link, Navigate, useLocation, useMatch } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'
import { PageSkeleton } from '@/components/ui/skeleton'
import {
	Account,
	AdminHome,
	LecturerQueue,
	useSession,
	type User,
} from '@/features/identity'
import { LearningPage } from '@/features/learning'
import { ManagementNav } from './ManagementNav'
import { canVisit, homeFor, type WorkspaceRoute } from './routes'

const features = {
	community: lazy(async () => ({
		default: (await import('@/features/community')).CommunityPage,
	})),
	honors: lazy(async () => ({
		default: (await import('@/features/honors')).HonorsPage,
	})),
	learning: LearningPage,
}

function Content({
	feature,
	user,
	path,
}: {
	feature: WorkspaceRoute[1]
	user: User | null
	path: string
}) {
	switch (feature) {
		case 'documents':
			return <DocumentPage />
		case 'university':
			return <UniversityNews />
		case 'overview':
			return <AdminHome />
		case 'lecturers':
			return user && <LecturerQueue session={user} />
		case 'account':
		case 'directory':
			return (
				user && (
					<section
						className={
							feature === 'account'
								? 'surface stack account-shell'
								: 'surface stack'
						}
					>
						<Account session={user} admin={feature === 'directory'} />
					</section>
				)
			)
		default: {
			const Page = features[feature]
			return <Page user={user} path={path} />
		}
	}
}

export function Workspace({ route }: { route: WorkspaceRoute }) {
	const user = useSession()
	const { pathname: path, searchStr } = useLocation()
	const [pattern, feature, access] = route
	const activePath = useMatch({
		strict: false,
		shouldThrow: false,
		select: (match) => match.pathname,
	})
	// An outgoing route may still be mounted when the next location is published.
	if (activePath !== path) return null
	if (user === undefined || user === 'offline') return null
	if (!canVisit(access, user?.role)) {
		if (!user && (feature === 'account' || pattern === '/admin/users'))
			return (
				<Navigate to="/login" search={{ returnTo: path + searchStr }} replace />
			)
		return (
			<section className="surface stack">
				<h1>{user ? 'Truy cập bị từ chối' : 'Đăng nhập để tiếp tục'}</h1>
				{user ? (
					<>
						<p role="alert">Bạn không có quyền xem nội dung này.</p>
						<Link to={homeFor(user.role)}>Về trang chủ</Link>
					</>
				) : (
					<Link to="/login" search={{ returnTo: path + searchStr }}>
						Đăng nhập
					</Link>
				)}
			</section>
		)
	}
	const managed =
		pattern.startsWith('/manage/') &&
		(user?.role === 'admin' || user?.role === 'lecturer')
	const restart =
		pattern === '/claims' ||
		pattern === '/posts/new' ||
		pattern === '/practice/run/$id'
	return (
		<div
			className={
				managed
					? 'management-shell grid grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] items-start gap-(--oh-layout-gap) max-lg:grid-cols-1'
					: 'stack'
			}
		>
			{managed && <ManagementNav user={user} />}
			<div className="management-main stack min-w-0">
				<Suspense fallback={<PageSkeleton path={path} />}>
					<Content
						key={restart ? path + searchStr : path}
						feature={feature}
						user={user}
						path={path}
					/>
				</Suspense>
			</div>
		</div>
	)
}
