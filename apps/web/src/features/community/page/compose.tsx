import { Button } from '@/components/ui/button'
import { FormSelect, SelectItem } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Link, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { User } from '@/features/identity'
import type { PostDraft, PostOptions, PostReceipt } from '@/generated/model'
import { api } from '@/lib/api'
import { Status, Subjects } from '../component/common'
import { length, param, subjects, useRead } from '../hook/shared'

function initial(key: string, study: boolean): PostDraft {
	const awardId = param('award')
	const draft = {
		title: '',
		body: '',
		kind: study ? 'Thảo luận' : 'Kinh nghiệm',
		subject:
			study && Object.hasOwn(subjects, param('subject'))
				? param('subject')
				: 'ALG',
		awardId: '',
		setId: study ? param('set') : '',
	}
	try {
		const saved = JSON.parse(sessionStorage.getItem(key) || '{}')
		for (const k of Object.keys(draft) as (keyof PostDraft)[])
			if (typeof saved[k] === 'string') draft[k] = saved[k]
	} catch {
		/* Storage can be unavailable. */
	}
	if (awardId && !study) {
		draft.kind = 'Vinh danh'
		draft.awardId = awardId
	}
	return draft
}
export function Compose({ user }: { user: User }) {
	const navigate = useNavigate()
	const client = useQueryClient()
	const study = param('kind') === 'discussion'
	const key =
		`community.draft.${user.id}` +
		(study ? '.study.' + param('subject') + '.' + param('set') : '')
	const query = useRead<PostOptions>('/post-options', user)
	const [preview, setPreview] = useState<PostDraft>()
	const {
		register,
		handleSubmit,
		subscribe,
		control,
		formState: { errors },
	} = useForm<PostDraft>({
		defaultValues: () => Promise.resolve(initial(key, study)),
	})
	const kind = useWatch({ control, name: 'kind' })
	useEffect(
		() =>
			subscribe({
				formState: { values: true },
				callback: ({ values }) => {
					try {
						sessionStorage.setItem(key, JSON.stringify(values))
					} catch {
						/* Keep the in-memory form usable. */
					}
				},
			}),
		[key, subscribe],
	)
	const publish = useMutation({
		mutationFn: (data: PostDraft) => api.post<PostReceipt>('/posts', data),
		onSuccess: ({ id }) => {
			try {
				sessionStorage.removeItem(key)
			} catch {
				/* Private browsing. */
			}
			void client.invalidateQueries({
				queryKey: ['community'],
				refetchType: 'none',
			})
			void client.invalidateQueries({
				queryKey: ['learning'],
				refetchType: 'none',
			})
			void navigate({ to: '/posts/$id', params: { id } })
		},
	})
	if (!query.data) return <Status query={query} />
	const { awards, sets } = query.data
	return (
		<section className="cm-reading surface stack">
			<h1>
				{preview ? 'Xem trước' : study ? 'Mở thảo luận' : 'Chia sẻ kinh nghiệm'}
			</h1>
			{preview ? (
				<>
					<p>
						{preview.kind} · {subjects[preview.subject]}
					</p>
					<h2>{preview.title}</h2>
					<p className="cm-text">{preview.body}</p>
					{preview.awardId && (
						<strong>
							{awards.find((a) => a.id === preview.awardId)?.name}
						</strong>
					)}
					{preview.setId && (
						<p>Bộ đề · {sets.find((s) => s.id === preview.setId)?.name}</p>
					)}
					<div className="cluster">
						<Button
							variant="platform"
							className="secondary"
							type="button"
							onClick={() => setPreview(undefined)}
						>
							Chỉnh sửa
						</Button>
						<Button
							variant="platform"
							className="primary"
							type="button"
							disabled={publish.isPending}
							onClick={() => publish.mutate(preview)}
						>
							Đăng bài
						</Button>
					</div>
				</>
			) : (
				<form
					className="stack"
					onSubmit={handleSubmit((d) =>
						setPreview({
							...d,
							title: d.title.trim(),
							body: d.body.trim(),
							awardId: d.kind === 'Vinh danh' ? d.awardId : '',
						}),
					)}
				>
					{study && (
						<p>
							Đây là bài viết công khai. Hãy nêu phần bạn muốn cùng giải hoặc
							cách làm cần trao đổi.
						</p>
					)}
					<label>
						Loại bài *
						<FormSelect control={control} name="kind">
							<SelectItem>Kinh nghiệm</SelectItem>
							<SelectItem>Thảo luận</SelectItem>
							<SelectItem>Vinh danh</SelectItem>
						</FormSelect>
					</label>
					<label>
						Tiêu đề *
						<Input
							platform
							{...register('title', { validate: length(5, 120) })}
							placeholder="5–120 ký tự"
						/>
					</label>
					{errors.title && (
						<p role="alert" className="error">
							{errors.title.message}
						</p>
					)}
					<label>
						Nội dung *
						<Textarea
							platform
							rows={8}
							{...register('body', { validate: length(10, 3000) })}
							placeholder="10–3.000 ký tự"
						/>
					</label>
					{errors.body && (
						<p role="alert" className="error">
							{errors.body.message}
						</p>
					)}
					<label>
						Môn *
						<FormSelect control={control} name="subject">
							<Subjects />
						</FormSelect>
					</label>
					<label>
						Bộ đề đính kèm
						<FormSelect
							control={control}
							name="setId"
							rules={{
								validate: (v) =>
									!v || sets.some((s) => s.id === v) || 'Hãy chọn lại bộ đề.',
							}}
						>
							<SelectItem value="">Không đính kèm</SelectItem>
							{sets.map((s) => (
								<SelectItem key={s.id} value={s.id}>
									{s.name}
								</SelectItem>
							))}
						</FormSelect>
					</label>
					{errors.setId && <p role="alert">{errors.setId.message}</p>}
					{kind === 'Vinh danh' && (
						<>
							<label>
								Giải đã xác thực *
								<FormSelect
									control={control}
									name="awardId"
									rules={{
										validate: (v) =>
											kind !== 'Vinh danh' ||
											awards.some((a) => a.id === v) ||
											'Hãy chọn một giải đã xác thực.',
									}}
								>
									<SelectItem value="">Chọn giải</SelectItem>
									{awards.map((a) => (
										<SelectItem key={a.id} value={a.id}>
											{a.name}
										</SelectItem>
									))}
								</FormSelect>
							</label>
							{errors.awardId && (
								<p role="alert" className="error">
									{errors.awardId.message}
								</p>
							)}
							{!awards.length && (
								<p>
									Chưa có giải đã xác thực.{' '}
									<Link to="/claims">Khai báo thành tích</Link>
								</p>
							)}
						</>
					)}
					<div className="cluster">
						<Button variant="platform" className="primary" type="submit">
							Xem trước
						</Button>
						<Link to="/home">Về bảng tin</Link>
					</div>
				</form>
			)}
		</section>
	)
}
