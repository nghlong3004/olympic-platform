import './skeleton.css'

type Shape = 'panel' | 'post' | 'rows' | 'form' | 'preview'

export function Skeleton({ shape = 'panel' }: { shape?: Shape }) {
	return (
		<div
			className={`skeleton skeleton-${shape}`}
			role="status"
			aria-label="Đang tải nội dung"
		>
			<div aria-hidden="true">
				{shape === 'post' && <span className="skeleton-avatar" />}
				<span className="skeleton-title" />
				<span />
				<span />
				<span />
			</div>
		</div>
	)
}

export function PageSkeleton({ path }: { path: string }) {
	if (
		[
			'/login',
			'/register',
			'/forgot-password',
			'/account',
			'/admin/users',
		].includes(path)
	)
		return (
			<div className="panel">
				<Skeleton shape="form" />
			</div>
		)
	if (path === '/home')
		return (
			<div className="skeleton-home">
				<Skeleton />
				<Skeleton />
				<Skeleton />
				<Skeleton shape="post" />
				<Skeleton shape="rows" />
			</div>
		)
	return <Skeleton shape={path.startsWith('/posts/') ? 'post' : 'rows'} />
}
