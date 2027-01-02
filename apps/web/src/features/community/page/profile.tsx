import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormSelect } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Link, useNavigate } from '@tanstack/react-router'
import { useForm, useWatch } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Camera, FolderHeart, History, Pencil } from 'lucide-react'
import { useState, useRef, useLayoutEffect } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { AvatarPicker } from '../component/AvatarPicker'
import { refreshSession } from '@/features/identity'
import type { ProfileEdit, PublicProfile } from '@/generated/model'
import { api } from '@/lib/api'
import { Progress, Status, Subjects, Tabs } from '../component/common'
import {
	date,
	rank,
	useFilters,
	student,
	subjects,
	useRead,
	useRefresh,
	type Viewer,
} from '../hook/shared'
import { PostList } from './posts'
import { Memberships } from './teams'

export function Profile({ id, user }: Viewer & { id: string }) {
	const { param, filter } = useFilters()
	const navigate = useNavigate({ from: '/' })
	const query = useRead<PublicProfile>(
		`/profiles/${encodeURIComponent(id)}`,
		user,
	)
	const [editing, edit] = useState(param('edit') === '1')
	const p = query.data
	if (!p) return <Status query={query} />
	const own = user?.id === id
	const portrait = (
		<span className="cm-avatar" data-scholar={p.person.frame === 'Học giả'}>
			<Avatar name={p.person.name} value={p.person.avatar} />
		</span>
	)
	const tab = param('view') || 'awards'
	return (
		<div className="cm-profile split">
			<div className="stack">
				<section className="surface stack">
					<div className="cm-cover landscape" data-cover={p.cover} />
					<div className="cm-between identity-line">
						{own ? (
							<Button
								variant="platform"
								aria-label="Đổi ảnh đại diện"
								type="button"
								onClick={() => edit(true)}
							>
								{portrait}
								<Camera className="icon-small" />
							</Button>
						) : (
							portrait
						)}
						<div>
							<h1>{p.person.name}</h1>
							<small>
								{[p.person.title, p.person.school, rank(p.person.rating)]
									.filter(Boolean)
									.join(' · ')}
							</small>
						</div>
						{own && (
							<Button
								variant="platform"
								type="button"
								className="secondary"
								onClick={() => edit(true)}
							>
								<Pencil className="icon-small" />
								Sửa hồ sơ
							</Button>
						)}
					</div>
					{own && editing && (
						<Edit
							profile={p}
							close={() => {
								edit(false)
								if (param('edit'))
									void navigate({
										href: filter({ edit: '' }),
										replace: true,
										resetScroll: false,
									})
							}}
						/>
					)}
					<p>{[p.faculty, subjects[p.subject]].filter(Boolean).join(' · ')}</p>
					{p.bio && <p className="cm-text">{p.bio}</p>}
					{p.badges.length > 0 && (
						<div className="cluster">
							{p.badges.slice(0, 5).map((b) => (
								<span key={b} className="badge">
									{b}
								</span>
							))}
						</div>
					)}
					{own && student(user) && (
						<div className="cluster">
							<Link to="/collection">
								<FolderHeart className="icon-default" />
								Bộ sưu tập
							</Link>
							<Link to="/points">
								<History className="icon-default" />
								Lịch sử điểm
							</Link>
						</div>
					)}
				</section>
				{own && student(user) && <Memberships user={user} />}
				<Tabs
					name="view"
					active={tab}
					tabs={{
						awards: 'Thành tích',
						posts: 'Bài viết',
						results: 'Lịch sử thi',
					}}
				/>
				{tab === 'posts' ? (
					<PostList author={id} user={user} />
				) : tab === 'results' ? (
					<>
						{p.results.map((r) => (
							<Link
								from="/"
								key={r.id}
								className="surface cm-between"
								href={`/contests/${r.id}`}
							>
								<strong>{r.name}</strong>
								<span>
									{r.score} điểm {r.rank > 0 && `· Hạng ${r.rank}`}
								</span>
							</Link>
						))}
						{!p.results.length && <p>Chưa có kết quả công khai.</p>}
					</>
				) : (
					<>
						{p.awards.map((a) => (
							<Link
								from="/"
								key={a.id}
								href={`/honors/${a.id}`}
								className="surface cm-between"
							>
								{a.name}
								<span className="badge">Đã xác thực</span>
							</Link>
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
function Edit({
	profile: p,
	close,
}: {
	profile: PublicProfile
	close: () => void
}) {
	const dialog = useRef<HTMLDialogElement>(null)
	const { control, register, setValue, handleSubmit } = useForm<ProfileEdit>({
		defaultValues: {
			name: p.person.name,
			avatar: p.person.avatar,
			subject: p.subject || 'ALG',
			bio: p.bio,
			cover: p.cover ?? 'sunrise',
			dailyGoal: p.dailyGoal ?? 5,
		},
	})
	const draft = useWatch({ control })
	const [cropping, crop] = useState(false)
	const client = useQueryClient()
	const refresh = useRefresh()
	useLayoutEffect(() => {
		dialog.current?.showModal()
	}, [])
	const save = useMutation({
		mutationFn: (d: ProfileEdit) => api.patch('/profile', d),
		onSuccess: async (_, d) => {
			if (d.name !== p.person.name) await refreshSession()
			await Promise.all([
				refresh(),
				client.invalidateQueries({ queryKey: ['me'] }),
				client.invalidateQueries({ queryKey: ['honors'] }),
			])
			dialog.current?.close()
		},
	})
	const invalid =
		!!draft.name &&
		draft.name !== p.person.name &&
		(Array.from(draft.name.trim()).length < 3 ||
			Array.from(draft.name).length > 30)
	return (
		<dialog
			ref={dialog}
			className="cm-dialog profile-edit"
			aria-label="Sửa hồ sơ"
			onClose={close}
			onCancel={(e) => {
				if (save.isPending) e.preventDefault()
			}}
		>
			<form
				onSubmit={handleSubmit((data) => {
					if (!invalid && !cropping && !save.isPending) save.mutate(data)
				})}
			>
				<fieldset disabled={save.isPending}>
					<h2>Sửa hồ sơ</h2>
					<AvatarPicker
						value={draft.avatar ?? ''}
						name={draft.name ?? ''}
						change={(avatar) => setValue('avatar', avatar)}
						onCrop={crop}
					/>
					<fieldset>
						<legend>Ảnh bìa</legend>
						<div className="cover-options">
							{[
								['sunrise', 'Bình minh'],
								['dusk', 'Hoàng hôn'],
								['night', 'Đêm sao'],
							].map(([id, label]) => (
								<Button
									variant="platform"
									type="button"
									key={id}
									aria-pressed={draft.cover === id}
									onClick={() => setValue('cover', id)}
								>
									<span className="landscape" data-cover={id} />
									{label}
								</Button>
							))}
						</div>
					</fieldset>
					<p>
						Tên xác thực (chỉ bạn xem được) · {p.legalName || 'Chưa xác thực'}
					</p>
					<label>
						Tên hiển thị *
						<Input
							platform
							required
							readOnly={!!p.renameAfter}
							{...register('name')}
						/>
					</label>
					<small>
						{p.renameAfter
							? 'Có thể đổi tên từ ' + date(p.renameAfter)
							: '3–30 ký tự. Mỗi 30 ngày chỉ được đổi tên một lần.'}
					</small>
					{invalid && <p role="alert">Tên hiển thị cần từ 3 đến 30 ký tự.</p>}
					<label>
						Môn đại diện *
						<FormSelect control={control} name="subject">
							<Subjects />
						</FormSelect>
					</label>
					<label>
						Mục tiêu mỗi ngày (số câu)
						<Input
							platform
							type="number"
							min={1}
							max={50}
							required
							{...register('dailyGoal', { valueAsNumber: true })}
						/>
					</label>
					<label>
						Tiểu sử
						<Textarea platform rows={3} maxLength={160} {...register('bio')} />
					</label>
					{save.error && <p role="alert">{save.error.message}</p>}
					<div className="cluster edit-actions">
						<Button
							variant="platform"
							type="submit"
							className="primary"
							disabled={cropping || invalid}
						>
							Lưu thay đổi
						</Button>
						<Button
							variant="platform"
							type="button"
							className="secondary"
							onClick={() => dialog.current?.close()}
						>
							Hủy
						</Button>
					</div>
				</fieldset>
			</form>
		</dialog>
	)
}
