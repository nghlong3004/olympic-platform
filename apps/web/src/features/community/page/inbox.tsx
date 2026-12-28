import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type {
	CommunityNotice,
	PostReport,
	ReportDecision,
	User,
} from '@/generated/model'
import { api } from '@/lib/api'
import { Status } from '../component/common'
import { date, length, useRead, useRefresh } from '../hook/shared'

export function Reports({ user }: { user: User }) {
	const query = useRead<PostReport[]>('/reports', user)
	if (!query.data) return <Status query={query} />
	return (
		<div className="stack">
			<h1>Báo cáo nội dung</h1>
			{query.data.length === 0 && <p>Chưa có báo cáo.</p>}
			{query.data.map((report) => (
				<Review key={report.id} report={report} />
			))}
		</div>
	)
}
function Review({ report: r }: { report: PostReport }) {
	const refresh = useRefresh()
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ReportDecision>()
	const save = useMutation({
		mutationFn: (data: ReportDecision) => api.post(`/reports/${r.id}`, data),
		onSuccess: refresh,
	})
	return (
		<article className="surface stack">
			<div className="cm-between">
				<span className="badge">
					{r.decision ? (r.hidden ? 'Đã ẩn' : 'Đã giữ') : 'Chờ xử lý'}
				</span>
				<small>
					{r.sender} · {date(r.createdAt)}
				</small>
			</div>
			<h2>
				<a
					href={
						'/posts/' +
						r.postId +
						(r.commentId ? `#comment-${r.commentId}` : '')
					}
				>
					{r.commentId ? 'Bình luận trong ' : ''}
					{r.title}
				</a>
			</h2>
			<p>{r.reason}</p>
			{r.decision ? (
				<div>
					<p>{r.decision}</p>
					<small>
						{r.actor} · {date(r.resolvedAt)}
					</small>
				</div>
			) : (
				<form className="stack" onSubmit={handleSubmit((d) => save.mutate(d))}>
					<label>
						Lý do xử lý *
						<textarea
							rows={2}
							{...register('reason', { validate: length(1, 500) })}
						/>
					</label>
					{errors.reason && (
						<p role="alert" className="error">
							{errors.reason.message}
						</p>
					)}
					<label className="cluster">
						<input type="checkbox" {...register('hide')} />
						Ẩn nội dung khỏi cộng đồng
					</label>
					<div>
						<button className="primary" type="submit" disabled={save.isPending}>
							Xác nhận quyết định
						</button>
					</div>
				</form>
			)}
		</article>
	)
}
export function Notices({ user }: { user: User }) {
	const query = useRead<CommunityNotice[]>('/notifications', user)
	const open = useMutation({
		mutationFn: (n: CommunityNotice) => api.post(`/notifications/${n.id}/seen`),
		onSuccess: (_, n) => {
			const url = new URL(n.route, location.origin)
			location.assign(
				url.origin === location.origin && url.protocol === location.protocol
					? url.href
					: '/home',
			)
		},
	})
	if (!query.data) return <Status query={query} />
	return (
		<div className="cm-reading stack">
			<h1>Thông báo</h1>
			{query.data.map((n) => (
				<button
					className="surface cm-note"
					type="button"
					key={n.id}
					disabled={open.isPending}
					onClick={() => open.mutate(n)}
				>
					<small>
						{n.seen ? 'Đã đọc' : '● Chưa đọc'} · {date(n.createdAt)}
					</small>
					{n.seen ? n.message : <strong>{n.message}</strong>}
				</button>
			))}
			{!query.data.length && <p>Chưa có thông báo.</p>}
		</div>
	)
}
