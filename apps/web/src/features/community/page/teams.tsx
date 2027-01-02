import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormSelect, SelectItem } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Link } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { Pencil, Plus, Users } from 'lucide-react'
import { useState } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import type {
	OwnMembership,
	TeamDirectory,
	TeamRoster,
	User,
} from '@/generated/model'
import { api } from '@/lib/api'
import { Status, Subjects } from '../component/common'
import { length, subjects, useRead, useRefresh } from '../hook/shared'

export function Memberships({ user }: { user: User }) {
	const query = useRead<OwnMembership[]>('/memberships', user)
	const refresh = useRefresh()
	const save = useMutation({
		mutationFn: (m: OwnMembership) =>
			api.patch(`/memberships/${m.id}`, { visible: !m.visible }),
		onSuccess: refresh,
	})
	if (!query.data) return <Status query={query} />
	if (!query.data.length) return null
	return (
		<section className="surface stack">
			<h2 className="cluster">
				<Users className="icon-nav" />
				Đội tuyển của tôi
			</h2>
			<p>
				Chỉ bạn có thể chọn hiển thị tên trong danh sách công khai. Đội trưởng
				và quản trị viên luôn xem được danh sách đầy đủ.
			</p>
			{query.data.map((m) => (
				<div key={m.id}>
					<Link from="/" href={`/teams/${m.id}`}>
						{m.name} · {m.school}
					</Link>
					{m.captain && (
						<p>Tên đội trưởng luôn hiển thị ở phần giới thiệu đội.</p>
					)}
					<label className="cluster">
						<Checkbox
							checked={m.visible}
							disabled={save.isPending}
							onCheckedChange={() => save.mutate(m)}
						/>{' '}
						Công khai tên tôi trong danh sách thành viên {m.name}
					</label>
				</div>
			))}
		</section>
	)
}
const empty: TeamRoster = {
	id: '',
	name: '',
	school: '',
	subject: 'ALG',
	memberIds: [],
	captainId: '',
	setIds: [],
	revision: 0,
}
export function Teams({ user }: { user: User }) {
	const query = useRead<TeamDirectory>('/manage/teams', user)
	const [editing, setEditing] = useState<TeamRoster>()
	if (!query.data) return <Status query={query} />
	const { teams, people } = query.data
	if (editing)
		return (
			<Editor
				team={editing}
				directory={query.data}
				close={() => setEditing(undefined)}
			/>
		)
	return (
		<div className="stack">
			<div className="cm-between">
				<h1>Quản lý đội tuyển</h1>
				<Button
					variant="platform"
					className="primary"
					type="button"
					onClick={() => setEditing(empty)}
				>
					<Plus className="icon-default" />
					Tạo đội tuyển
				</Button>
			</div>
			<p>
				Xác nhận trường và phân quyền đội trưởng trong{' '}
				<Link to="/manage/admin">Quản lý người dùng</Link> trước khi lập đội.
			</p>
			{!teams.length && <p>Chưa có đội tuyển.</p>}
			{teams.map((team) => (
				<article key={team.id} className="surface cm-between">
					<div>
						<Link from="/" href={`/teams/${team.id}`}>
							{team.name}
						</Link>
						<p>
							{team.school} · {subjects[team.subject]} · {team.memberIds.length}{' '}
							thành viên
						</p>
						<small>
							Đội trưởng · {people.find((p) => p.id === team.captainId)?.name}
						</small>
					</div>
					<Button
						variant="platform"
						type="button"
						className="secondary"
						onClick={() => setEditing(team)}
					>
						<Pencil className="icon-small" />
						Chỉnh sửa
					</Button>
				</article>
			))}
		</div>
	)
}

function Editor({
	team,
	directory,
	close,
}: {
	team: TeamRoster
	directory: TeamDirectory
	close: () => void
}) {
	const refresh = useRefresh()
	const {
		register,
		control,
		setValue,
		handleSubmit,
		formState: { errors },
	} = useForm<TeamRoster & { reason: string }>({
		defaultValues: { ...team, reason: '' },
	})
	const save = useMutation({
		mutationFn: ({ reason, ...data }: TeamRoster & { reason: string }) =>
			api.post('/manage/teams', {
				team: {
					...data,
					memberIds: [...new Set([...data.memberIds, data.captainId])],
				},
				reason,
			}),
		onSuccess: async () => {
			await refresh()
			close()
		},
	})
	const school = useWatch({ control, name: 'school' })
	const captain = useWatch({ control, name: 'captainId' })
	const members = useController({ control, name: 'memberIds' }).field
	const sets = useController({ control, name: 'setIds' }).field
	const candidates = directory.people.filter((p) => p.school === school)
	const leaders = candidates.filter((p) => p.captain)
	const schools = [...new Set(directory.people.map((p) => p.school))]
	const toggle = (field: typeof sets | typeof members, id: string) =>
		field.onChange(
			field.value.includes(id)
				? field.value.filter((v) => v !== id)
				: [...field.value, id],
		)
	return (
		<form
			className="surface cm-reading stack"
			onSubmit={handleSubmit((d) => {
				if (
					confirm(
						'Lưu đội tuyển và thông báo cho các thành viên được thêm hoặc loại khỏi đội?',
					)
				)
					save.mutate(d)
			})}
		>
			<h1>{team.id ? 'Chỉnh sửa đội tuyển' : 'Tạo đội tuyển'}</h1>
			<label>
				Tên đội *
				<Input platform {...register('name', { validate: length(3, 100) })} />
			</label>
			{errors.name && <p role="alert">{errors.name.message}</p>}
			{team.id ? (
				<p>
					{team.school} · {subjects[team.subject]}
				</p>
			) : (
				<>
					<label>
						Trường *
						<FormSelect
							control={control}
							name="school"
							rules={{ required: 'Chọn trường.' }}
							onValueChange={() => {
								setValue('captainId', '')
								setValue('memberIds', [])
							}}
						>
							<SelectItem value="">Chọn trường</SelectItem>
							{schools.map((s) => (
								<SelectItem key={s}>{s}</SelectItem>
							))}
						</FormSelect>
					</label>
					{errors.school && <p role="alert">{errors.school.message}</p>}
					<label>
						Môn *
						<FormSelect control={control} name="subject">
							<Subjects />
						</FormSelect>
					</label>
					<small>Trường và môn được giữ cố định sau khi tạo đội.</small>
				</>
			)}
			<label>
				Đội trưởng *
				<FormSelect
					control={control}
					name="captainId"
					rules={{ required: 'Chọn đội trưởng.' }}
				>
					<SelectItem value="">Chọn đội trưởng</SelectItem>
					{leaders.map((p) => (
						<SelectItem key={p.id} value={p.id}>
							{p.name} · {p.id.slice(-8)}
						</SelectItem>
					))}
				</FormSelect>
			</label>
			{errors.captainId && <p role="alert">{errors.captainId.message}</p>}
			{(!schools.length || (school && !leaders.length)) && (
				<p>
					Chưa có đội trưởng phù hợp.{' '}
					<Link to="/manage/admin">Phân quyền và xác nhận trường</Link>
				</p>
			)}
			<fieldset className="cm-roster">
				<legend>Thành viên</legend>
				<p>
					Đội trưởng được thêm tự động và tên hiển thị trên trang đội. Các thành
					viên khác tự chọn công khai trong hồ sơ.
				</p>
				{candidates.map((p) => (
					<label key={p.id} className="cluster">
						<Checkbox
							checked={captain === p.id || members.value.includes(p.id)}
							disabled={captain === p.id}
							onCheckedChange={() => toggle(members, p.id)}
						/>{' '}
						{p.name} · {p.id.slice(-8)}
					</label>
				))}
			</fieldset>
			<fieldset className="cm-roster">
				<legend>Bộ đề chia sẻ</legend>
				{!directory.sets.length && <p>Chưa có bộ đề.</p>}
				{directory.sets.map((s) => (
					<label key={s.id} className="cluster">
						<Checkbox
							checked={sets.value.includes(s.id)}
							onCheckedChange={() => toggle(sets, s.id)}
						/>{' '}
						{s.name}
					</label>
				))}
			</fieldset>
			<label>
				Lý do thay đổi *
				<Textarea
					platform
					{...register('reason', { validate: length(1, 500) })}
				/>
			</label>
			{errors.reason && <p role="alert">{errors.reason.message}</p>}
			{save.error && <p role="alert">{save.error.message}</p>}
			<div className="cluster">
				<Button
					variant="platform"
					className="primary"
					type="submit"
					disabled={save.isPending || !leaders.length}
				>
					Lưu đội tuyển
				</Button>
				<Button
					variant="platform"
					type="button"
					className="secondary"
					disabled={save.isPending}
					onClick={close}
				>
					Hủy
				</Button>
			</div>
		</form>
	)
}
