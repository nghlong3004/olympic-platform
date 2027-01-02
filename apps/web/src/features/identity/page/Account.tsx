import { Select, SelectItem, FormSelect } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useLogout } from '../hook/useSession'
import { MyAvatar } from '@/components/ui/avatar'
import { GoogleSettings } from '../component/GoogleSettings'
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
			<Select
				aria-label={`Vai trò của ${user.email}`}
				value={next}
				disabled={update.isPending}
				onValueChange={(value) => {
					update.reset()
					setNext(value as User['role'])
				}}
			>
				{Object.entries(roleNames).map(([key, name]) => (
					<SelectItem key={key} value={key}>
						{name}
					</SelectItem>
				))}
			</Select>
			<Input
				aria-label={`Trường của ${user.email}`}
				maxLength={120}
				placeholder="Trường đã xác minh"
				value={school}
				disabled={update.isPending}
				onChange={(e) => setSchool(e.target.value)}
			/>
			{(changedSchool || next !== user.role) && (
				<Input
					aria-label="Lý do cập nhật"
					maxLength={500}
					placeholder="Lý do cập nhật"
					value={reason}
					onChange={(e) => setReason(e.target.value)}
				/>
			)}
			<Button
				variant="ghost"
				size="plain"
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
			</Button>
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
	const { control, register, handleSubmit } = useForm({ defaultValues: filter })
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
				<Input
					{...register('term')}
					type="search"
					aria-label="Tìm người dùng"
					maxLength={100}
					placeholder="Tên, email hoặc trường"
				/>
				<FormSelect aria-label="Lọc theo vai trò" control={control} name="role">
					<SelectItem value="">Tất cả vai trò</SelectItem>
					{Object.entries(roleNames).map(([k, v]) => (
						<SelectItem value={k} key={k}>
							{v}
						</SelectItem>
					))}
				</FormSelect>
				<Button type="submit">
					Tìm kiếm
				</Button>
			</form>
			{list.isPending ? (
				<Skeleton shape="rows" />
			) : list.isError ? (
				<>
					<p role="alert">{list.error.message}</p>
					<Button
						variant="ghost"
						size="plain"
						type="button"
						onClick={() => list.refetch()}
					>
						Thử lại
					</Button>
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
	const logout = useLogout()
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
			<div className="account-header flex flex-wrap items-center gap-4">
				<MyAvatar user={session} />
				<div className="flex-[1_1_12rem]">
					<h1>Tài khoản của bạn</h1>
					<p>{roleNames[session.role]}</p>
				</div>
				<Button asChild variant="secondary">
					<Link from="/" className="bg-surface" href={`/users/${session.id}`}>
						Xem hồ sơ
						<ArrowRight className="icon-small" />
					</Link>
				</Button>
			</div>
			{profile.isPending ? (
				<Skeleton shape="form" />
			) : profile.isError ? (
				<>
					<p role="alert">{profile.error.message}</p>
					<Button
						variant="ghost"
						size="plain"
						type="button"
						onClick={() => profile.refetch()}
					>
						Thử lại
					</Button>
				</>
			) : (
				<>
					<dl className="m-0 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3 max-md:grid-cols-1 max-md:gap-0">
						<dt className="m-0 self-center">Tên hiển thị</dt>
						<dd>{profile.data.displayName}</dd>
						<dt className="m-0 self-center max-md:mt-3">Email</dt>
						<dd>{profile.data.email}</dd>
						<dt className="m-0 self-center max-md:mt-3">Trường đã xác minh</dt>
						<dd>{profile.data.school || 'Chưa xác minh'}</dd>
					</dl>
					<div className="identity-actions flex flex-wrap gap-2">
						{isAdmin && (
							<Button asChild>
								<Link to="/manage/admin">
									<Users className="icon-default" />
									Quản lý người dùng
								</Link>
							</Button>
						)}
						{session.role === 'lecturer' && (
							<Button asChild>
								<Link to="/manage/contests">
									<BookOpen className="icon-default" />
									Khu giảng dạy
								</Link>
							</Button>
						)}
						{session.role === 'school_representative' && (
							<Button asChild>
								<Link to="/manage/claims">
									<ClipboardCheck className="icon-default" />
									Duyệt thành tích
								</Link>
							</Button>
						)}
						<Button
							asChild
							variant={session.role === 'student' ? 'default' : 'secondary'}
						>
							<Link
								from="/"
								className={session.role === 'student' ? undefined : 'bg-surface'}
								href={`/users/${session.id}?edit=1`}
							>
								<Pencil className="icon-small" />
								Thiết lập hồ sơ
							</Link>
						</Button>
						{(session.role === 'student' || session.role === 'team_leader') && (
							<Link to="/home">
								Đến bảng tin
								<ArrowRight className="icon-small" />
							</Link>
						)}
					</div>
					<GoogleSettings user={session} />
					{session.role === 'student' && (
						<TeachingApplication session={session} />
					)}
				</>
			)}
			{logout.isError && <p role="alert">{messageFor(logout.error)}</p>}
			<Button
				variant="ghost"
				size="plain"
				className="danger-link justify-self-start text-danger"
				type="button"
				disabled={logout.isPending}
				onClick={() => logout.mutate()}
			>
				<LogOut className="icon-default" />{' '}
				{logout.isPending ? 'Đang đăng xuất…' : 'Đăng xuất'}
			</Button>
		</>
	)
}
