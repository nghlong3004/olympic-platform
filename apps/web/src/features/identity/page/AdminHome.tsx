import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
	ArrowRight,
	Building2,
	GraduationCap,
	History,
	UserPlus,
	UsersRound,
} from 'lucide-react'
import { useProviders } from '../hook/useProviders'
import { Skeleton } from '@/components/ui/skeleton'
import type { AdminOverview, Role } from '@/generated/model'
import { auth, roleNames } from '../api/auth'

function ProviderStatus() {
	const providers = useProviders()
	if (providers.isPending) return <Skeleton shape="panel" />
	return (
		<details className="surface provider-status">
			<summary>
				Đăng nhập Google{' '}
				<span className="badge">
					{providers.isError
						? 'Chưa xác định'
						: providers.data.googleClientId
							? 'Đã bật'
							: 'Chưa bật'}
				</span>
			</summary>
			{providers.isError ? (
				<button type="button" onClick={() => providers.refetch()}>
					Thử lại
				</button>
			) : (
				<p>
					{providers.data.googleClientId
						? 'Người dùng có thể liên kết email trùng khớp trong Tài khoản. Các tài khoản mới mặc định là sinh viên.'
						: 'Đặt CLIENT_ID của ứng dụng web vào cấu hình API và khởi động lại API.'}
				</p>
			)}
			<p>
				Trong Google Cloud, thêm địa chỉ sau vào{' '}
				<strong>Authorized JavaScript origins</strong>. Để trống{' '}
				<strong>Authorized redirect URIs</strong> khi dùng cửa sổ đăng nhập
				Google.
			</p>
			<code>{window.location.origin}</code>
			{window.location.hostname === 'localhost' && window.location.port && (
				<code>http://localhost</code>
			)}
		</details>
	)
}
export function AdminHome() {
	const query = useQuery({
		queryKey: ['admin-overview'],
		queryFn: () => auth.authorized<AdminOverview>('/admin/overview'),
	})
	const total = query.data?.roles.reduce((n, r) => n + r.count, 0) ?? 0
	return (
		<>
			<header className="page-heading">
				<h1>Tổng quan quản trị</h1>
				<Link to="/manage/admin" className="primary">
					<UsersRound className="icon-default" />
					Quản lý người dùng
				</Link>
			</header>
			{query.isPending ? (
				<Skeleton shape="rows" />
			) : query.isError ? (
				<div className="surface stack">
					<p role="alert">{query.error.message}</p>
					<button type="button" onClick={() => query.refetch()}>
						Thử lại
					</button>
				</div>
			) : (
				<>
					<div className="teach-summary">
						<div className="surface">
							<UsersRound />
							<strong>{total}</strong>
							<span>Tài khoản</span>
						</div>
						<div className="surface">
							<UserPlus />
							<strong>{query.data.newAccounts}</strong>
							<span>Mới trong 7 ngày</span>
						</div>
						<div className="surface">
							<Building2 />
							<strong>{query.data.schools}</strong>
							<span>Trường đã xác minh</span>
						</div>
					</div>
					<Link className="review-link surface" to="/manage/lecturers">
						<GraduationCap />
						<span>Yêu cầu cấp quyền giảng viên</span>
						<strong>{query.data.pending} chờ duyệt</strong>
						<ArrowRight className="icon-default" />
					</Link>
					<div className="admin-cards">
						<section className="surface stack">
							<h2>Tài khoản theo vai trò</h2>
							<div className="role-stats">
								{(Object.keys(roleNames) as Role[]).map((role) => {
									const count =
										query.data.roles.find((r) => r.role === role)?.count ?? 0
									return (
										<Link key={role} to="/manage/admin" search={{ role }}>
											<span>{roleNames[role]}</span>
											<strong>{count}</strong>
											<progress
												aria-hidden="true"
												value={count}
												max={Math.max(total, 1)}
											/>
										</Link>
									)
								})}
							</div>
						</section>
						<section className="surface stack">
							<h2 className="cluster">
								<History className="icon-default" />
								Nhật ký phân quyền
							</h2>
							{query.data.changes.length === 0 ? (
								<p>Chưa có thay đổi vai trò hoặc trường.</p>
							) : (
								<div className="access-log">
									{query.data.changes.map((c) => (
										<details key={c.id}>
											<summary>
												<strong>{c.target}</strong>
												<span>
													{c.role !== c.previousRole
														? roleNames[c.previousRole] +
															' → ' +
															roleNames[c.role]
														: 'Thay đổi trường'}{' '}
													·{' '}
													{new Date(c.changedAt).toLocaleString('vi-VN', {
														dateStyle: 'short',
														timeStyle: 'short',
													})}
												</span>
											</summary>
											<div>
												<p>
													Người cập nhật <strong>{c.actor}</strong>
												</p>
												{c.previousSchool !== c.school && (
													<p>
														{c.previousSchool || 'Chưa có trường'} →{' '}
														{c.school || 'Bỏ xác minh trường'}
													</p>
												)}
												<p>{c.reason || 'Chưa ghi nhận lý do.'}</p>
											</div>
										</details>
									))}
								</div>
							)}
						</section>
					</div>
					<ProviderStatus />
				</>
			)}
		</>
	)
}
