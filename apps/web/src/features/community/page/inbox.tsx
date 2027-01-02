import { FormCheckbox, Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import type {
	CommunityNotice,
	PostReport,
	ReportDecision,
	User,
} from '@/generated/model'
import {
	getCommunityNoticesQueryKey,
	useCommunityNotices,
} from '@/generated/olympic'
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
		control,
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ReportDecision>({ defaultValues: { hide: false } })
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
				<Link
					from="/"
					href={
						'/posts/' +
						r.postId +
						(r.commentId ? `#comment-${r.commentId}` : '')
					}
				>
					{r.commentId ? 'Bình luận trong ' : ''}
					{r.title}
				</Link>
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
						<Textarea
							platform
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
						<FormCheckbox control={control} name="hide" /> Ẩn nội dung khỏi cộng
						đồng
					</label>
					<div>
						<Button
							variant="platform"
							className="primary"
							type="submit"
							disabled={save.isPending}
						>
							Xác nhận quyết định
						</Button>
					</div>
				</form>
			)}
		</article>
	)
}
export function Notices() {
	const navigate = useNavigate({ from: '/' })
	const query = useCommunityNotices<CommunityNotice[], Error>({
		query: { staleTime: 15000 },
	})
	const client = useQueryClient()
	const [unread, filter] = useState(false)
	const all = useMutation({
		mutationFn: () => api.post('/notifications/seen'),
		onSuccess: () =>
			client.invalidateQueries({ queryKey: getCommunityNoticesQueryKey() }),
	})
	const open = useMutation({
		mutationFn: (n: CommunityNotice) => api.post(`/notifications/${n.id}/seen`),
		onSuccess: (_, n) => {
			const url = new URL(n.route, location.origin)
			void client.invalidateQueries({ queryKey: getCommunityNoticesQueryKey() })
			void navigate({
				href:
					url.origin === location.origin && !url.pathname.startsWith('//')
						? url.pathname + url.search + url.hash
						: '/home',
			})
		},
	})
	if (!query.data) return <Status query={query} />
	return (
		<div className="cm-reading stack">
			<header className="page-heading">
				<h1>Thông báo</h1>
				<small role="status">
					{query.data.filter((n) => !n.seen).length} chưa đọc
				</small>
			</header>
			<div className="cm-between">
				<label>
					<Checkbox
						checked={unread}
						onCheckedChange={(checked) => filter(checked)}
					/>{' '}
					Chỉ hiện chưa đọc
				</label>
				<Button
					variant="platform"
					type="button"
					className="secondary"
					disabled={all.isPending || !query.data.some((n) => !n.seen)}
					onClick={() => all.mutate()}
				>
					Đánh dấu tất cả đã đọc
				</Button>
			</div>
			{(all.error || open.error) && (
				<p role="alert">{(all.error || open.error)?.message}</p>
			)}
			{unread && query.data.length > 0 && query.data.every((n) => n.seen) && (
				<p>Bạn đã đọc hết thông báo.</p>
			)}
			{query.data
				.filter((n) => !unread || !n.seen)
				.map((n) => (
					<Button
						variant="platform"
						className="surface cm-note"
						data-unread={!n.seen}
						type="button"
						key={n.id}
						disabled={open.isPending}
						onClick={() => open.mutate(n)}
					>
						<small>
							{n.seen ? 'Đã đọc' : 'Chưa đọc'} · {date(n.createdAt)}
						</small>
						{n.seen ? n.message : <strong>{n.message}</strong>}
					</Button>
				))}
			{!query.data.length && (
				<section className="surface stack">
					<p>Chưa có thông báo.</p>
					<Link to="/contests">Xem lịch thi</Link>
				</section>
			)}
		</div>
	)
}
