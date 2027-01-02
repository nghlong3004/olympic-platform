import { Checkbox } from '@/components/ui/checkbox'
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { FormSelect, SelectItem } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Evidence } from '../component/Evidence'
import { useLocation, useNavigate, Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { User } from '@/features/identity'
import type {
	HonorClaim,
	HonorClaimInput,
	HonorEvidence,
	HonorRecord,
	HonorReview,
	HonorTeam,
} from '@/generated/model'
import { api } from '@/lib/api'
import { Resource } from '../component/common'
import { date, subjects } from '../lib/format'

const status: Record<string, string> = {
	pending: 'Chờ duyệt',
	verified: 'Đã xác thực',
	rejected: 'Từ chối',
	revoked: 'Thu hồi',
}
function Review({ claim: c, user }: { claim: HonorClaim; user: User }) {
	const cache = useQueryClient()
	const { register, getValues, watch, setValue } = useForm<
		Pick<HonorReview, 'reason' | 'memberIds'>
	>({ defaultValues: { memberIds: [], reason: '' } })
	const [read, setRead] = useState(false)
	const selected = watch('memberIds')
	const mutation = useMutation({
		mutationFn: (body: HonorReview) =>
			api.post('/claims/' + c.id + '/review', body),
		onSuccess: () => cache.invalidateQueries(),
	})
	function act(decision: string) {
		const { reason, memberIds } = getValues()
		if (decision !== 'verified' && !reason.trim())
			return toast.error('Vui lòng nêu lý do.')
		if (decision === 'verified' && !memberIds.length)
			return toast.error('Chọn ít nhất một người có trong minh chứng.')
		if (
			decision === 'revoked' &&
			!window.confirm('Thu hồi giải và hoàn lại Honor của tất cả người nhận?')
		)
			return
		mutation.mutate({ decision, reason, memberIds, revision: c.revision })
	}
	return (
		<>
			{c.duplicates.length > 0 && (
				<div>
					Hồ sơ trùng ·{' '}
					{c.duplicates.map((id) => (
						<a key={id} href={'#' + id}>
							{id}{' '}
						</a>
					))}
				</div>
			)}
			{c.status === 'pending' && (
				<>
					<Resource<HonorEvidence>
						url={'/claims/' + c.id + '/evidence'}
						user={user}
					>
						{(data) => (
							<>
								<Evidence value={data.evidence} />
								<label>
									<Checkbox
										checked={read}
										onCheckedChange={(checked) => setRead(checked)}
									/>{' '}
									Tôi đã đối chiếu minh chứng
								</label>
							</>
						)}
					</Resource>
					<h3>Chỉ chọn người có trong minh chứng</h3>
					{c.members.map((m) => (
						<label key={m.id}>
							<Checkbox
								checked={selected.includes(m.id)}
								onCheckedChange={(checked) =>
									setValue(
										'memberIds',
										c.members
											.filter((member) =>
												member.id === m.id
													? checked
													: selected.includes(member.id),
											)
											.map((member) => member.id),
									)
								}
							/>{' '}
							{m.name} · +{c.points} Honor
						</label>
					))}
				</>
			)}
			{(c.status === 'pending' ||
				(c.status === 'verified' && user.role === 'admin')) && (
				<>
					<label>
						Lý do
						<Textarea platform maxLength={900} {...register('reason')} />
					</label>
					<div className="cluster">
						{c.status === 'pending' ? (
							<>
								<Button
									variant="platform"
									className="primary"
									disabled={!read || mutation.isPending}
									type="button"
									onClick={() => act('verified')}
								>
									Chấp thuận
								</Button>
								<Button
									variant="platform"
									className="danger"
									disabled={mutation.isPending}
									type="button"
									onClick={() => act('rejected')}
								>
									Từ chối
								</Button>
							</>
						) : (
							<Button
								variant="platform"
								className="danger"
								type="button"
								disabled={mutation.isPending}
								onClick={() => act('revoked')}
							>
								Thu hồi
							</Button>
						)}
					</div>
				</>
			)}
		</>
	)
}
function RecordRow({
	claim: c,
	manage,
	user,
	active,
}: {
	claim: HonorClaim
	manage: boolean
	user: User
	active: boolean
}) {
	const [expanded, set] = useState(active)
	return (
		<Collapsible
			id={c.id}
			open={expanded}
			onOpenChange={set}
			className="surface"
		>
			<CollapsibleTrigger className="claim-heading">
				<span className="badge">{status[c.status]}</span>{' '}
				<strong>
					{c.event} {c.year} · Giải {c.prize}
				</strong>
				<small>
					{c.author} · {c.school} · {date(c.submitted)}
				</small>
			</CollapsibleTrigger>
			<CollapsibleContent>
				{expanded && (
					<div className="stack">
						<p>
							{c.organizer} · {c.level} · {subjects[c.subject]} · {c.category}
						</p>
						<p>
							{c.recipient} · {c.members.map((m) => m.name).join(', ')}
						</p>
						{c.reviewer && (
							<p>
								{c.reviewer} · {date(c.reviewed)} · {c.reason}
							</p>
						)}
						{c.status === 'verified' && (
							<Link from="/" href={'/honors/' + c.awardId}>
								Xem thành tích
							</Link>
						)}
						{manage ? (
							<Review key={c.revision} claim={c} user={user} />
						) : (
							c.status === 'rejected' && (
								<Link from="/" href={'/claims?edit=' + c.id}>
									Sửa và gửi lại
								</Link>
							)
						)}
						{c.history.map((line) => (
							<small key={line}>
								{line.replace(/^\w+/, (k) => status[k] ?? k)}
							</small>
						))}
					</div>
				)}
			</CollapsibleContent>
		</Collapsible>
	)
}
function readFile(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => resolve(String(reader.result))
		reader.onerror = () => reject(reader.error)
		reader.readAsDataURL(file)
	})
}
type FormInput = HonorClaimInput & { file?: FileList }
function Form({
	user,
	teams,
	initial,
	teamId,
}: {
	user: User
	teams: HonorTeam[]
	initial?: HonorClaim
	teamId: string
}) {
	const navigate = useNavigate()
	const client = useQueryClient()
	const joined = teams.filter((t) => t.joined || t.captain.id === user.id)
	const defaultTeam = joined.find((t) => t.id === (initial?.teamId ?? teamId))
	const [preview, set] = useState<HonorClaimInput>()
	const { control, register, handleSubmit, watch, setValue, formState } =
		useForm<FormInput>({
			defaultValues: {
				teamId: defaultTeam?.id ?? '',
				recipient: initial?.recipient ?? defaultTeam?.name ?? user.displayName,
				event: initial?.event,
				subject: initial?.subject ?? defaultTeam?.subject ?? 'ALG',
				year: initial?.year ?? new Date().getFullYear(),
				level: initial?.level ?? 'Trường',
				category: initial?.category ?? (defaultTeam ? 'Đồng đội' : 'Cá nhân'),
				organizer: initial?.organizer,
				prize: initial?.prize ?? 'Nhất',
				memberIds: initial?.members.map((m) => m.id) ?? [],
				evidence: '',
			},
		})
	const team = joined.find((t) => t.id === watch('teamId'))
	const selected = watch('memberIds')
	const mutation = useMutation({
		mutationFn: (input: HonorClaimInput) =>
			api.post<HonorRecord>('/claims', input),
		onSuccess: ({ id }) => {
			void client.invalidateQueries({ queryKey: ['honors', '/claims'] })
			void navigate({ to: '/claims', search: { sent: id } })
		},
	})
	async function prepare({ file, ...input }: FormInput) {
		if (team && team.captain.id !== user.id) input.memberIds = [user.id]
		if (!team) input.memberIds = [user.id]
		if (!input.memberIds.length) {
			toast.error('Chọn ít nhất một thành viên.')
			return
		}
		const attachment = file?.[0]
		if (attachment) {
			if (
				attachment.size > 5 * 1024 * 1024 ||
				!['application/pdf', 'image/jpeg', 'image/png'].includes(
					attachment.type,
				)
			) {
				toast.error('Chỉ nhận PDF, JPG hoặc PNG tối đa 5 MB.')
				return
			}
			try {
				input.evidence = await readFile(attachment)
			} catch {
				toast.error('Không thể đọc tệp.')
				return
			}
		} else if (!input.evidence.startsWith('https://')) {
			toast.error('Cần tệp minh chứng hoặc liên kết HTTPS.')
			return
		}
		set({
			...input,
			id: initial?.id ?? '',
			subject: team?.subject ?? input.subject,
		})
	}
	return (
		<>
			<form
				className="surface stack"
				hidden={!!preview}
				onSubmit={handleSubmit(prepare)}
			>
				<label>
					Đối tượng
					<FormSelect
						control={control}
						name="teamId"
						onValueChange={(value) => {
							const t = joined.find((t) => t.id === value)
							setValue('memberIds', [])
							setValue('recipient', t?.name ?? user.displayName)
							setValue('category', t ? 'Đồng đội' : 'Cá nhân')
							if (t) setValue('subject', t.subject)
						}}
					>
						<SelectItem value="">Cá nhân</SelectItem>
						{joined.map((t) => (
							<SelectItem key={t.id} value={t.id}>
								{t.name}
							</SelectItem>
						))}
					</FormSelect>
				</label>
				<div className="grid-list">
					{(
						[
							['event', 'Tên kỳ thi'],
							['organizer', 'Đơn vị tổ chức'],
							['category', 'Nội dung thi'],
							['recipient', 'Tên người nhận hoặc đội'],
						] as const
					).map(([k, label]) => (
						<label key={k}>
							{label}
							<Input platform required maxLength={160} {...register(k)} />
						</label>
					))}
					<label>
						Năm
						<Input
							platform
							type="number"
							required
							min={1900}
							max={new Date().getFullYear()}
							{...register('year', { valueAsNumber: true })}
						/>
					</label>
					<label>
						Cấp thi
						<FormSelect control={control} name="level">
							{['Khoa', 'Trường', 'Liên trường', 'Toàn quốc', 'Quốc tế'].map(
								(v) => (
									<SelectItem key={v}>{v}</SelectItem>
								),
							)}
						</FormSelect>
					</label>
					<label>
						Môn
						<FormSelect control={control} name="subject" disabled={!!team}>
							{Object.entries(subjects).map(([k, v]) => (
								<SelectItem value={k} key={k}>
									{v}
								</SelectItem>
							))}
						</FormSelect>
					</label>
					<label>
						Giải
						<FormSelect control={control} name="prize">
							{['Nhất', 'Nhì', 'Ba', 'Khuyến khích'].map((v) => (
								<SelectItem key={v}>{v}</SelectItem>
							))}
						</FormSelect>
					</label>
				</div>
				{team &&
					(team.captain.id === user.id ? (
						<>
							<h3>Thành viên có trong kết quả</h3>
							{team.members.map((m) => (
								<label key={m.id}>
									<Checkbox
										checked={selected.includes(m.id)}
										onCheckedChange={(checked) =>
											setValue(
												'memberIds',
												team.members
													.filter((member) =>
														member.id === m.id
															? checked
															: selected.includes(member.id),
													)
													.map((member) => member.id),
											)
										}
									/>{' '}
									{m.name}
								</label>
							))}
						</>
					) : (
						<p>Bạn đang yêu cầu xác nhận phần của mình trong đội.</p>
					))}
				<label>
					Tệp minh chứng (PDF, JPG, PNG tối đa 5 MB)
					<input
						type="file"
						accept="application/pdf,image/jpeg,image/png"
						{...register('file')}
					/>
				</label>
				<label>
					Hoặc liên kết HTTPS
					<Input
						platform
						type="url"
						placeholder="https://"
						{...register('evidence')}
					/>
				</label>
				<Button
					variant="platform"
					className="primary"
					type="submit"
					disabled={formState.isSubmitting}
				>
					Xem lại
				</Button>
			</form>
			{preview && (
				<article className="surface stack">
					<h2>
						{preview.event} {preview.year} · Giải {preview.prize}
					</h2>
					<p>
						{preview.organizer} · {preview.level} · {subjects[preview.subject]}{' '}
						· {preview.category}
					</p>
					<strong>{preview.recipient}</strong>
					{team?.members
						.filter((m) => preview.memberIds.includes(m.id))
						.map((m) => (
							<p key={m.id}>{m.name}</p>
						))}
					<Evidence value={preview.evidence} />
					<div className="cluster">
						<Button
							variant="platform"
							className="primary"
							type="button"
							disabled={mutation.isPending}
							onClick={() => mutation.mutate(preview)}
						>
							Gửi xét duyệt
						</Button>
						<Button
							variant="platform"
							className="secondary"
							type="button"
							onClick={() => set(undefined)}
						>
							Sửa
						</Button>
					</div>
				</article>
			)}
		</>
	)
}
export function Claims({ user, manage }: { user: User; manage: boolean }) {
	const { searchStr } = useLocation()
	const [pendingOnly, filterPending] = useState(false)
	const params = new URLSearchParams(searchStr),
		sent = params.get('sent')
	if (manage && !['admin', 'school_representative'].includes(user.role))
		return (
			<>
				<p>Bạn không có quyền xem nội dung này</p>
				<Link to="/">Trang chủ</Link>
			</>
		)
	return (
		<div className="honor-form stack">
			<h1>{manage ? 'Duyệt thành tích' : 'Hồ sơ thành tích'}</h1>
			{!manage && (
				<div className="cluster">
					<Button asChild variant="platform">
						<Link className={sent ? 'secondary' : 'primary'} to="/claims">
							Khai báo
						</Link>
					</Button>
					<Button asChild variant="platform">
						<Link
							from="/"
							className={sent ? 'primary' : 'secondary'}
							href="/claims?sent=all"
						>
							Đã gửi
						</Link>
					</Button>
				</div>
			)}
			<Resource<HonorClaim[]>
				url={manage ? '/manage/claims' : '/claims'}
				user={user}
			>
				{(claims) =>
					manage || sent ? (
						<>
							{!manage && (
								<Link to="/claims">
									Yêu cầu xác nhận phần của mình trong đội
								</Link>
							)}
							{manage && (
								<div className="page-heading">
									<label className="cluster">
										<Checkbox
											checked={pendingOnly}
											onCheckedChange={(checked) => filterPending(checked)}
										/>{' '}
										Chỉ hiện hồ sơ chờ duyệt
									</label>
									<small role="status">
										{claims.filter((c) => c.status === 'pending').length} chờ
										duyệt · {claims.length} hồ sơ
									</small>
								</div>
							)}
							{pendingOnly && !claims.some((c) => c.status === 'pending') ? (
								<p>Không còn hồ sơ chờ duyệt.</p>
							) : claims.length ? (
								claims
									.filter((c) => !pendingOnly || c.status === 'pending')
									.map((c) => (
										<RecordRow
											key={c.id}
											active={c.id === sent}
											claim={c}
											user={user}
											manage={manage}
										/>
									))
							) : (
								<p>Chưa có hồ sơ.</p>
							)}
						</>
					) : (
						<Resource<HonorTeam[]> url="/teams?roster=true" user={user}>
							{(teams) => (
								<Form
									user={user}
									teams={teams}
									initial={claims.find(
										(c) =>
											c.id === params.get('edit') && c.status === 'rejected',
									)}
									teamId={params.get('team') ?? ''}
								/>
							)}
						</Resource>
					)
				}
			</Resource>
		</div>
	)
}
