import { MyAvatar } from '@/components/ui/avatar'
import { GoogleSettings } from '../component/GoogleEntry'
import { TeachingApplication } from './LecturerAccess'
import './account.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
	ArrowLeft,
	ArrowRight,
	BookOpen,
	ClipboardCheck,
	LogOut,
	Pencil,
	Users,
} from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'
import { auth, messageFor, roleNames, type User } from '../api/auth'

function RoleEditor({ user, viewerId }: { user: User; viewerId: string }) {
	const client = useQueryClient()
	const [next, setNext] = useState(user.role)
	const [school, setSchool] = useState(user.school ?? '')
	const [reason, setReason] = useState('')
	const changedSchool = school.trim() !== (user.school ?? '')
	const update = useMutation({
		mutationFn: (role: User['role']) =>
			auth.changeRole(user.id, {
				role,
				...(changedSchool ? { school: school.trim() } : {}),
				reason: reason.trim(),
			}),
		onError(error) {
			toast.error(error.message)
		},
		onSuccess(changed) {
			setReason('')
			void client.invalidateQueries({ queryKey: ['admin-overview'] })
			void client.invalidateQueries({
				queryKey: ['users', viewerId],
				predicate: (q) => {
					const filter = q.queryKey[2] as { role: string; term: string }
					return Boolean(filter.role || filter.term)
				},
			})
			toast.success('Đã cập nhật vai trò.')
			client.setQueriesData<{ users: User[] }>(
				{ queryKey: ['users', viewerId] },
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
				`Xác nhận quyền của ${user.email} từ ${roleNames[user.role]} sang ${roleNames[next]}. Trường đã xác minh: ${school.trim() || 'Chưa có'}.\n${warning}Tất cả phiên đăng nhập của tài khoản này sẽ bị thu hồi.`,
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
			<input
				aria-label={`Trường của ${user.email}`}
				maxLength={120}
				placeholder="Trường đã xác minh"
				value={school}
				disabled={update.isPending}
				onChange={(e) => setSchool(e.target.value)}
			/>
			{(changedSchool || next !== user.role) && (
				<input
					aria-label="Lý do cập nhật"
					maxLength={500}
					placeholder="Lý do cập nhật"
					value={reason}
					onChange={(e) => setReason(e.target.value)}
				/>
			)}
			<button
				type="button"
				onClick={confirmChange}
				disabled={
					!reason.trim() ||
					(!changedSchool && next === user.role) ||
					update.isPending ||
					(next === 'school_representative' && !school.trim())
				}
			>
				{update.isPending ? 'Đang lưu…' : 'Lưu vai trò'}
			</button>
			{update.isError && <p role="alert">{update.error.message}</p>}
		</div>
	)
}

function UserList({ id }: { id: string }) {
	const initial = new URLSearchParams(location.search).get('role') ?? ''
	const [filter, setFilter] = useState({
		term: '',
		role: Object.hasOwn(roleNames, initial) ? initial : '',
	})
	const { register, handleSubmit } = useForm({ defaultValues: filter })
	const list = useQuery({
		queryKey: ['users', id, filter],
		queryFn: () => auth.users(filter.term, filter.role),
	})
	return (
		<>
			<Link to="/account">
				<ArrowLeft className="icon-default" /> Tài khoản
			</Link>
			<h1>Quản lý người dùng</h1>
			<p className="intro">
				Tối đa 100 tài khoản mới nhất. Chỉ cập nhật trường sau khi kiểm tra
				thông tin chính thức.
			</p>
			<form
				className="directory-search"
				onSubmit={handleSubmit((values) =>
					setFilter({ ...values, term: values.term.trim() }),
				)}
			>
				<input
					{...register('term')}
					type="search"
					aria-label="Tìm người dùng"
					maxLength={100}
					placeholder="Tên, email hoặc trường"
				/>
				<select aria-label="Lọc theo vai trò" {...register('role')}>
					<option value="">Tất cả vai trò</option>
					{Object.entries(roleNames).map(([k, v]) => (
						<option value={k} key={k}>
							{v}
						</option>
					))}
				</select>
				<button type="submit" className="primary">
					Tìm kiếm
				</button>
			</form>
			{list.isPending ? (
				<Skeleton shape="rows" />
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
								<RoleEditor
									key={user.role + user.school}
									user={user}
									viewerId={id}
								/>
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
			toast.success('Đã đăng xuất.')
		} catch (err) {
			setError(messageFor(err))
			toast.error(messageFor(err))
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
			<div className="account-header">
				<MyAvatar user={session} />
				<div>
					<h1>Tài khoản của bạn</h1>
					<p>{roleNames[session.role]}</p>
				</div>
				<a className="secondary" href={`/users/${session.id}`}>
					Xem hồ sơ
					<ArrowRight className="icon-small" />
				</a>
			</div>
			{profile.isPending ? (
				<Skeleton shape="form" />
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
						<dt>Trường đã xác minh</dt>
						<dd>{profile.data.school || 'Chưa xác minh'}</dd>
					</dl>
					<div className="identity-actions">
						{isAdmin && (
							<Link className="primary" to="/manage/admin">
								<Users className="icon-default" />
								Quản lý người dùng
							</Link>
						)}
						{session.role === 'lecturer' && (
							<a className="primary" href="/manage/contests">
								<BookOpen className="icon-default" />
								Khu giảng dạy
							</a>
						)}
						{session.role === 'school_representative' && (
							<a className="primary" href="/manage/claims">
								<ClipboardCheck className="icon-default" />
								Duyệt thành tích
							</a>
						)}
						<a
							className={session.role === 'student' ? 'primary' : 'secondary'}
							href={`/users/${session.id}?edit=1`}
						>
							<Pencil className="icon-small" />
							Thiết lập hồ sơ
						</a>
						{(session.role === 'student' || session.role === 'team_leader') && (
							<a href="/home">
								Đến bảng tin
								<ArrowRight className="icon-small" />
							</a>
						)}
					</div>
					<GoogleSettings user={session} />
					{session.role === 'student' && (
						<TeachingApplication session={session} />
					)}
				</>
			)}
			{error && <p role="alert">{error}</p>}
			<button
				className="danger-link"
				type="button"
				disabled={busy}
				onClick={signOut}
			>
				<LogOut className="icon-default" />{' '}
				{busy ? 'Đang đăng xuất…' : 'Đăng xuất'}
			</button>
		</>
	)
}
