import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
	Award,
	FolderHeart,
	History,
	Newspaper,
	Pencil,
	Sparkles,
	Trophy,
} from 'lucide-react'
import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { refreshSession } from '@/features/identity'
import type { ProfileEdit, PublicProfile } from '@/generated/model'
import { api } from '@/lib/api'
import { Person, Progress, Status, Subjects, Tabs } from '../component/common'
import {
	date,
	length,
	param,
	student,
	subjects,
	useRead,
	useRefresh,
	type Viewer,
} from '../hook/shared'
import { PostList } from './posts'
import { Memberships } from './teams'

export function Profile({ id, user }: Viewer & { id: string }) {
	const query = useRead<PublicProfile>(
		`/profiles/${encodeURIComponent(id)}`,
		user,
	)
	const p = query.data
	if (!p) return <Status query={query} />
	const tab = param('view') || 'awards'
	return (
		<div className="cm-profile split">
			<div className="stack">
				<section className="surface stack">
					<div className="cm-cover landscape" />
					<div className="cm-between">
						<h1>
							<Person person={p.person} />
						</h1>
						{user?.id === id && <Edit profile={p} />}
					</div>
					<p>{[p.faculty, subjects[p.subject]].filter(Boolean).join(' · ')}</p>
					{p.bio && <p className="cm-text">{p.bio}</p>}
					{p.badges.length > 0 && (
						<div className="cluster">
							{p.badges.slice(0, 5).map((b) => (
								<span key={b} className="badge">
									<Sparkles className="icon-small" /> {b}
								</span>
							))}
						</div>
					)}
					{user?.id === id && (
						<div className="cluster">
							<a href="/collection">
								<FolderHeart className="icon-default" />
								Bộ sưu tập
							</a>
							<a href="/points">
								<History className="icon-default" />
								Lịch sử điểm
							</a>
						</div>
					)}
				</section>
				{user?.id === id && student(user) && <Memberships user={user} />}
				<Tabs
					name="view"
					active={tab}
					tabs={{
						awards: ['Thành tích', Award],
						posts: ['Bài viết', Newspaper],
						results: ['Lịch sử thi', Trophy],
					}}
				/>
				{tab === 'posts' ? (
					<PostList author={id} user={user} />
				) : tab === 'results' ? (
					<>
						{p.results.map((r) => (
							<a
								key={r.id}
								className="surface cm-between"
								href={`/contests/${r.id}`}
							>
								<strong>{r.name}</strong>
								<span>
									{r.score} điểm {r.rank > 0 && `· Hạng ${r.rank}`}
								</span>
							</a>
						))}
						{!p.results.length && <p>Chưa có kết quả công khai.</p>}
					</>
				) : (
					<>
						{p.awards.map((a) => (
							<a
								key={a.id}
								href={`/honors/${a.id}`}
								className="surface cm-between"
							>
								{a.name}
								<span className="badge">Đã xác thực</span>
							</a>
						))}
						{!p.awards.length && <p>Chưa có thành tích công khai.</p>}
					</>
				)}
			</div>
			<Progress
				profile={p}
				subject={
					Object.hasOwn(subjects, param('subject'))
						? param('subject')
						: p.subject
				}
			/>
		</div>
	)
}
function Edit({ profile: p }: { profile: PublicProfile }) {
	const dialog = useRef<HTMLDialogElement>(null)
	const client = useQueryClient()
	const refresh = useRefresh()
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<ProfileEdit>()
	const save = useMutation({
		mutationFn: (d: ProfileEdit) => api.patch('/profile', d),
		onSuccess: async (_, d) => {
			dialog.current?.close()
			if (d.name !== p.person.name) await refreshSession()
			await Promise.all([
				refresh(),
				client.invalidateQueries({ queryKey: ['me'] }),
			])
		},
	})
	return (
		<>
			<button
				type="button"
				className="secondary"
				onClick={() => {
					reset({
						name: p.person.name,
						bio: p.bio,
						avatar: p.person.avatar,
						subject: p.subject,
					})
					save.reset()
					dialog.current?.showModal()
				}}
			>
				<Pencil className="icon-small" />
				Sửa hồ sơ
			</button>
			<dialog className="cm-dialog" ref={dialog} aria-label="Sửa hồ sơ">
				<form className="stack" onSubmit={handleSubmit((d) => save.mutate(d))}>
					<h2>Sửa hồ sơ</h2>
					<p>
						Tên xác thực (chỉ bạn xem được) · {p.legalName || 'Chưa xác thực'}
					</p>
					<label>
						Tên hiển thị *
						<input
							readOnly={!!p.renameAfter}
							{...register('name', {
								validate: (v) => v === p.person.name || length(3, 30)(v),
							})}
						/>
					</label>
					<small>
						{p.renameAfter
							? `Có thể đổi tên từ ${date(p.renameAfter)}`
							: '3–30 ký tự. Mỗi 30 ngày chỉ được đổi tên một lần.'}
					</small>
					{errors.name && (
						<p className="error" role="alert">
							{errors.name.message}
						</p>
					)}
					<label>
						Ảnh đại diện
						<select {...register('avatar')}>
							<option value="">Chữ cái đầu</option>
							<option value="owl">🦉 Cú mèo</option>
							<option value="mountain">🏔️ Đỉnh núi</option>
							<option value="star">⭐ Ngôi sao</option>
						</select>
					</label>
					<label>
						Môn đại diện *
						<select {...register('subject')}>
							<Subjects />
						</select>
					</label>
					<label>
						Tiểu sử
						<textarea
							rows={4}
							{...register('bio', {
								validate: (v) =>
									Array.from(v.trim()).length <= 160 ||
									'Tiểu sử tối đa 160 ký tự.',
							})}
						/>
					</label>
					{errors.bio && (
						<p role="alert" className="error">
							{errors.bio.message}
						</p>
					)}
					{save.error && (
						<p role="alert" className="error">
							{save.error.message}
						</p>
					)}
					<div className="cluster">
						<button type="submit" disabled={save.isPending} className="primary">
							Lưu thay đổi
						</button>
						<button
							type="button"
							className="secondary"
							onClick={() => dialog.current?.close()}
						>
							Hủy
						</button>
					</div>
				</form>
			</dialog>
		</>
	)
}
