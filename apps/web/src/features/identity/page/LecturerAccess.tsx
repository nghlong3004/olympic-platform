import { FormCheckbox } from '@/components/ui/checkbox'
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	BookOpen,
	Check,
	Clock3,
	GraduationCap,
	ShieldCheck,
	Minus,
	Plus,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import type {
	LecturerApplication,
	LecturerDecision,
	LecturerRequest,
	User,
} from '@/generated/model'
import { api } from '@/lib/api'

const path = '/lecturer-requests'
const key = (id: string) => ['lecturer-requests', id]
function useApplications(session: User) {
	return useQuery({
		queryKey: key(session.id),
		queryFn: () => api.get<LecturerRequest[]>(path),
	})
}

export function TeachingApplication({ session }: { session: User }) {
	const query = useApplications(session)
	const last = query.data?.[0]
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<LecturerApplication>()
	const apply = useMutation({
		mutationFn: (input: LecturerApplication) => api.post(path, input),
		onSuccess: () => query.refetch(),
	})
	const initial =
		new URLSearchParams(location.search).get('request') === 'lecturer'
	if (query.isPending) return <Skeleton shape="panel" />
	if (query.isError)
		return (
			<p role="alert">
				{query.error.message}{' '}
				<Button
					variant="ghost"
					size="plain"
					type="button"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
			</p>
		)
	if (last?.status === 'pending')
		return (
			<section className="stack" role="status">
				<h2 className="cluster">
					<Clock3 className="icon-large" />
					Đang chờ duyệt quyền giảng viên
				</h2>
				<p>
					{last.school} ·{' '}
					{new Date(last.submittedAt).toLocaleDateString('vi-VN')}
				</p>
				<p>
					Bạn vẫn có thể sử dụng tài khoản sinh viên. Khi được duyệt, hãy đăng
					nhập lại để mở khu giảng dạy.
				</p>
			</section>
		)
	return (
		<Collapsible
			className="lecture-application border-t border-border"
			key={last?.status}
			defaultOpen={initial || last?.status === 'rejected'}
		>
			<CollapsibleTrigger
				indicator={false}
				className="flex w-full cursor-pointer items-center gap-2 py-4 font-action text-brand"
			>
				<GraduationCap className="icon-large" />
				Yêu cầu quyền giảng viên
				<Plus
					aria-hidden="true"
					className="disclosure-plus size-[1em] flex-none ms-auto group-data-[state=open]:hidden"
				/>
				<Minus
					aria-hidden="true"
					className="disclosure-minus size-[1em] flex-none ms-auto group-data-[state=closed]:hidden"
				/>
			</CollapsibleTrigger>
			<CollapsibleContent forceMount>
				<form className="stack" onSubmit={handleSubmit((d) => apply.mutate(d))}>
					{last?.status === 'rejected' && (
						<p role="status">Cần bổ sung · {last.reason}</p>
					)}
					<p>
						Quản trị viên sẽ đối chiếu đơn vị công tác và email {session.email}{' '}
						trước khi cấp quyền tạo đề và quản lý lớp.
					</p>
					<label>
						Trường hoặc cơ sở đào tạo
						<Input
							defaultValue={last?.school ?? session.school}
							required
							maxLength={120}
							{...register('school', {
								validate: (v) => v.trim().length >= 2 || 'Nhập tên đơn vị.',
							})}
						/>
					</label>
					{errors.school && <p role="alert">{errors.school.message}</p>}
					<label>
						Khoa, bộ môn và thông tin giảng dạy
						<Textarea
							className="mt-2 block"
							defaultValue={last?.message}
							required
							rows={3}
							maxLength={500}
							placeholder="Ví dụ, giảng viên bộ môn Đại số, khoa Khoa học cơ bản"
							{...register('message', {
								validate: (v) =>
									v.trim().length >= 10 || 'Mô tả ít nhất 10 ký tự.',
							})}
						/>
					</label>
					{errors.message && <p role="alert">{errors.message.message}</p>}
					<small>
						Chỉ gửi thông tin công tác. Không gửi mật khẩu hay giấy tờ tùy thân.
					</small>
					{apply.error && <p role="alert">{apply.error.message}</p>}
					<Button
						type="submit"
						disabled={apply.isPending}
					>
						{apply.isPending ? 'Đang gửi…' : 'Gửi yêu cầu'}
					</Button>
				</form>
			</CollapsibleContent>
		</Collapsible>
	)
}

function Decision({
	entry,
	viewer,
}: {
	entry: LecturerRequest
	viewer: string
}) {
	const cache = useQueryClient()
	const { control, register, handleSubmit, watch } = useForm<LecturerDecision>({
		defaultValues: { approve: false, reason: '' },
	})
	const decide = useMutation({
		mutationFn: (data: LecturerDecision) =>
			api.post(`${path}/${entry.id}/review`, data),
		onSuccess: () =>
			Promise.all([
				cache.invalidateQueries({ queryKey: key(viewer) }),
				cache.invalidateQueries({ queryKey: ['users'] }),
				cache.invalidateQueries({ queryKey: ['admin-overview'] }),
			]),
	})
	const approve = watch('approve')
	return (
		<article className="surface stack">
			<div className="cluster">
				<h2>{entry.name}</h2>
				<span className="badge">{entry.school}</span>
			</div>
			<small>
				{entry.email} · {new Date(entry.submittedAt).toLocaleString('vi-VN')}
			</small>
			<p>{entry.message}</p>
			<form
				className="stack"
				onSubmit={handleSubmit((d) => {
					if (
						d.approve &&
						!confirm(
							`Cấp quyền giảng viên cho ${entry.email} tại ${entry.school}? Các phiên đăng nhập hiện tại sẽ hết hiệu lực.`,
						)
					)
						return
					decide.mutate(d)
				})}
			>
				<label>
					Phản hồi cho người gửi
					<Input required maxLength={500} {...register('reason')} />
				</label>
				<label>
					<FormCheckbox control={control} name="approve" /> Đã đối chiếu email
					và xác nhận người gửi là giảng viên của {entry.school}.
				</label>
				{decide.error && <p role="alert">{decide.error.message}</p>}
				<Button
					variant={approve ? 'default' : 'secondary'}
					type="submit"
					disabled={decide.isPending || !watch('reason').trim()}
				>
					{approve ? (
						<>
							<Check className="icon-small" />
							Cấp quyền giảng viên
						</>
					) : (
						'Yêu cầu bổ sung'
					)}
				</Button>
			</form>
		</article>
	)
}
export function LecturerQueue({ session }: { session: User }) {
	const query = useApplications(session)
	return (
		<div className="stack">
			<h1>
				<ShieldCheck />
				Duyệt giảng viên
			</h1>
			{query.isPending ? (
				<Skeleton shape="rows" />
			) : query.isError ? (
				<p role="alert">
					{query.error.message}{' '}
					<Button
						variant="ghost"
						size="plain"
						type="button"
						onClick={() => query.refetch()}
					>
						Thử lại
					</Button>
				</p>
			) : query.data.length ? (
				query.data.map((e) => (
					<Decision entry={e} viewer={session.id} key={e.id} />
				))
			) : (
				<EmptyState icon={BookOpen}>
					Không có yêu cầu cấp quyền đang chờ duyệt.
				</EmptyState>
			)}
		</div>
	)
}
