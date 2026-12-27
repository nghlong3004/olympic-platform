import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, LogOut, Users } from 'lucide-react'
import { useState } from 'react'
import { auth, messageFor, roleNames, type User } from '../api/auth'

function RoleEditor({ user, viewerId }: { user: User; viewerId: string }) {
	const client = useQueryClient()
	const [next, setNext] = useState(user.role)
	const update = useMutation({
		mutationFn: (role: User['role']) => auth.changeRole(user.id, role),
		onSuccess(changed) {
			client.setQueryData<{ users: User[] }>(
				['users', viewerId],
				(old) =>
					old && {
						users: old.users.map((entry) =>
							entry.id === changed.id ? changed : entry,
						),
					},
			)
		},
	})
	function confirmChange() {
		const warning =
			next === 'admin'
				? 'Tài khoản này sẽ có quyền quản trị và phân quyền cho người khác.\n'
				: ''
		if (
			window.confirm(
				`Đổi vai trò của ${user.email} từ ${roleNames[user.role]} sang ${roleNames[next]}?\n${warning}Tất cả phiên đăng nhập của tài khoản này sẽ bị thu hồi.`,
			)
		)
			update.mutate(next)
	}
	return (
		<div className="roles">
			<select
				aria-label={`Vai trò của ${user.email}`}
				value={next}
				disabled={update.isPending}
				onChange={(event) => {
					update.reset()
					setNext(event.target.value as User['role'])
				}}
			>
				{Object.entries(roleNames).map(([key, name]) => (
					<option key={key} value={key}>
						{name}
					</option>
				))}
			</select>
			<button
				type="button"
				onClick={confirmChange}
				disabled={next === user.role || update.isPending}
			>
				{update.isPending ? 'Đang lưu…' : 'Lưu vai trò'}
			</button>
			{update.isError && <p role="alert">{update.error.message}</p>}
		</div>
	)
}

function UserList({ id }: { id: string }) {
	const list = useQuery({ queryKey: ['users', id], queryFn: auth.users })
	return (
		<>
			<Link to="/account">
				<ArrowLeft size={18} /> Tài khoản
			</Link>
			<h1>Quản lý người dùng</h1>
			<p className="intro">Tối đa 100 tài khoản mới nhất.</p>
			{list.isPending ? (
				<p role="status">Đang tải danh sách…</p>
			) : list.isError ? (
				<>
					<p role="alert">{list.error.message}</p>
					<button type="button" onClick={() => list.refetch()}>
						Thử lại
					</button>
				</>
			) : list.data.users.length === 0 ? (
				<p>Chưa có người dùng.</p>
			) : (
				<ul className="users">
					{list.data.users.map((user) => (
						<li key={user.id}>
							<div>
								<strong>{user.displayName}</strong>
								<p>{user.email}</p>
								<span>
									{roleNames[user.role]}
									{user.id === id && ' (Bạn)'}
								</span>
							</div>
							{user.id !== id && (
								<RoleEditor key={user.role} user={user} viewerId={id} />
							)}
						</li>
					))}
				</ul>
			)}
		</>
	)
}

export function Account({ session, admin }: { session: User; admin: boolean }) {
	const profile = useQuery({ queryKey: ['me', session.id], queryFn: auth.me })
	const [error, setError] = useState('')
	const [busy, setBusy] = useState(false)
	async function signOut() {
		setBusy(true)
		setError('')
		try {
			await auth.logout()
		} catch (err) {
			setError(messageFor(err))
			setBusy(false)
		}
	}

	const isAdmin = profile.data?.role === 'admin' && session.role === 'admin'
	if (admin && !profile.isError && !profile.isPending) {
		return isAdmin ? (
			<UserList id={session.id} />
		) : (
			<>
				<h1>Truy cập bị từ chối</h1>
				<p role="alert">Bạn không có quyền xem nội dung này.</p>
				<Link to="/">Về trang chủ</Link>
			</>
		)
	}

	return (
		<>
			<h1>Tài khoản của bạn</h1>
			{profile.isPending ? (
				<p role="status">Đang tải thông tin…</p>
			) : profile.isError ? (
				<>
					<p role="alert">{profile.error.message}</p>
					<button type="button" onClick={() => profile.refetch()}>
						Thử lại
					</button>
				</>
			) : (
				<>
					<dl>
						<dt>Tên hiển thị</dt>
						<dd>{profile.data.displayName}</dd>
						<dt>Email</dt>
						<dd>{profile.data.email}</dd>
						<dt>Vai trò</dt>
						<dd>{roleNames[profile.data.role]}</dd>
					</dl>
					{isAdmin && (
						<Link className="primary" to="/admin/users">
							<Users size={18} /> Quản lý người dùng
						</Link>
					)}
				</>
			)}
			{error && <p role="alert">{error}</p>}
			<button
				className="secondary"
				type="button"
				disabled={busy}
				onClick={signOut}
			>
				<LogOut size={18} /> {busy ? 'Đang đăng xuất…' : 'Đăng xuất'}
			</button>
		</>
	)
}
