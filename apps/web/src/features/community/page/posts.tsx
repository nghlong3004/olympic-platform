import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FormSelect, SelectItem } from '@/components/ui/select'
import { UniversityDigest } from '@/features/university'
import { Link, useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import {
	ArrowUpRight,
	BadgeCheck,
	Bookmark,
	BookOpen,
	Flag,
	Heart,
	MessageCircle,
	Newspaper,
	ArrowLeft,
	ArrowRight,
	Share2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { EmptyState } from '@/components/ui/empty-state'
import type { FeedPost, NewComment } from '@/generated/model'
import { api } from '@/lib/api'
import { Person, Status } from '../component/common'
import {
	date,
	useFilters,
	length,
	login,
	param,
	student,
	subjects,
	useRead,
	useRefreshPosts,
	type Viewer,
} from '../hook/shared'

type Props = Viewer & { post: FeedPost }
export function PostList({
	user,
	feed = '',
	author = '',
	study = false,
	subject = '',
}: Viewer & {
	feed?: string
	author?: string
	study?: boolean
	subject?: string
}) {
	const { filter, param } = useFilters()
	const page = Math.max(0, Number.parseInt(param('page'), 10) || 0)
	const args = new URLSearchParams({ feed, author, page: String(page) })
	if (study) args.set('kind', 'Thảo luận')
	if (subject) args.set('subject', subject)
	if (!author && param('search')) args.set('search', param('search'))
	const query = useRead<FeedPost[]>(`/posts?${args}`, user)
	if (!query.data) return <Status query={query} shape="post" />
	if (
		!query.data.length &&
		!author &&
		!study &&
		!page &&
		!subject &&
		!param('search') &&
		feed === 'all'
	)
		return (
			<>
				<UniversityDigest />
				<p className="muted">
					Chưa có bài viết từ cộng đồng. Hãy chia sẻ cách giải bạn thấy hữu ích.
				</p>
			</>
		)
	return (
		<>
			{query.data.map((post) => (
				<Article key={post.id} post={post} user={user} />
			))}
			{!query.data.length && (
				<EmptyState
					icon={Newspaper}
					action={
						feed !== 'all' || study || page > 0 ? (
							<Link to="/home">
								<ArrowLeft className="icon-default" />
								Về Mới nhất
							</Link>
						) : (
							<Link to="/practice">
								Khám phá bộ đề <ArrowRight className="icon-default" />
							</Link>
						)
					}
				>
					{!author && param('search')
						? 'Không có bài viết khớp với từ khóa.'
						: study
							? 'Chưa có thảo luận phù hợp.'
							: feed === 'saved'
								? 'Bạn chưa lưu bài nào'
								: 'Chưa có bài viết.'}
				</EmptyState>
			)}
			<div className="cm-between">
				{page > 0 && (
					<Link from="/" href={filter({ page: String(page - 1) })}>
						<ArrowLeft className="icon-default" /> Trang trước
					</Link>
				)}
				{query.data.length === 20 && (
					<Link from="/" href={filter({ page: String(page + 1) })}>
						Trang sau <ArrowRight className="icon-default" />
					</Link>
				)}
			</div>
		</>
	)
}
export function Detail({ user, id }: Viewer & { id: string }) {
	const query = useRead<FeedPost>(`/posts/${encodeURIComponent(id)}`, user)
	if (!query.data) return <Status query={query} shape="post" />
	return (
		<div className="cm-reading stack">
			<Link
				from="/"
				href={query.data.kind === 'Thảo luận' ? '/home?feed=study' : '/home'}
			>
				<ArrowLeft className="icon-default" />{' '}
				{query.data.kind === 'Thảo luận' ? 'Học cùng' : 'Bảng tin'}
			</Link>
			<Article post={query.data} user={user} detail />
			<Comments user={user} post={query.data} />
		</div>
	)
}

function Article({
	user,
	post: p,
	detail = false,
}: Props & { detail?: boolean }) {
	const path = `/posts/${p.id}`
	const refresh = useRefreshPosts()
	const react = useMutation({
		mutationFn: (kind: string) =>
			api.post(`${path}/reactions`, {
				kind,
				active: kind === 'like' ? !p.liked : !p.saved,
			}),
		onSuccess: refresh,
	})
	const [copy, setCopy] = useState('')
	const share = async () => {
		const url = location.origin + path
		try {
			await navigator.clipboard.writeText(url)
			toast.success('Đã sao chép liên kết.')
		} catch {
			setCopy(url)
		}
	}
	const navigate = useNavigate({ from: '/' })
	const toggle = (kind: string) =>
		user ? react.mutate(kind) : void navigate({ href: login(path) })
	const Heading = detail ? 'h1' : 'h2'
	return (
		<article className="surface stack">
			<div className="cm-between">
				<Person person={p.author} />
				<small>{date(p.createdAt)}</small>
			</div>
			<div className="cluster">
				{p.hidden && <strong className="error">Đã ẩn</strong>}
				<span className="badge">{p.kind}</span>
				<small>{subjects[p.subject]}</small>
				{p.team.id && (
					<Link from="/" href={`/teams/${p.team.id}`}>
						{p.team.name}
					</Link>
				)}
			</div>
			<Heading className="cm-title">
				{detail ? (
					p.title
				) : (
					<Link from="/" href={path}>
						{p.title}
					</Link>
				)}
			</Heading>
			<p className="cm-text">
				{detail || p.body.length <= 340 ? (
					p.body
				) : (
					<>
						{p.body.slice(0, 340)}…{' '}
						<Link from="/" href={path}>
							Đọc tiếp
						</Link>
					</>
				)}
			</p>
			{p.award.id && (
				<div className="cluster">
					<Link from="/" className="cluster" href={`/honors/${p.award.id}`}>
						<BadgeCheck className="icon-nav" />
						{p.award.name} · Đã xác thực
					</Link>
					{p.team.id &&
						p.members.map((member) => (
							<Link from="/" key={member.id} href={`/users/${member.id}`}>
								@{member.name}
							</Link>
						))}
				</div>
			)}
			{p.set.id && (
				<Link
					from="/"
					className="cm-attachment"
					href={`/sets/${p.set.id}?from=${encodeURIComponent(p.id)}`}
				>
					<BookOpen />
					<span>
						<small>Bộ đề đính kèm</small>

						{p.set.name}
					</span>
					<ArrowUpRight className="ml-auto" />
				</Link>
			)}
			<div className="cm-actions">
				{(!user || student(user)) && !p.hidden && (
					<>
						<Button
							variant="platform"
							type="button"
							aria-pressed={p.liked}
							disabled={react.isPending}
							onClick={() => toggle('like')}
						>
							<Heart className="icon-default" />
							{p.kind === 'Vinh danh' ? 'Chúc mừng' : 'Thích'} · {p.likes}
						</Button>
						<Button
							variant="platform"
							type="button"
							aria-pressed={p.saved}
							disabled={react.isPending}
							onClick={() => toggle('save')}
						>
							<Bookmark className="icon-default" />
							{p.saved ? 'Đã lưu' : 'Lưu'}
						</Button>
					</>
				)}
				<Link
					from="/"
					href={
						detail
							? path + (student(user) && !p.hidden ? '#comment' : '#discussion')
							: `${path}?comment=1#comment`
					}
				>
					<MessageCircle className="icon-default" />
					Bình luận · {p.commentCount}
				</Link>
				<Button variant="platform" type="button" onClick={share}>
					<Share2 className="icon-default" />
					Chia sẻ
				</Button>
				{detail && user && user.id !== p.author.id && !p.hidden && (
					<Report path={path} />
				)}
			</div>
			{copy && (
				<Input
					platform
					readOnly
					aria-label="Liên kết bài viết"
					value={copy}
					ref={(node) => {
						node?.select()
					}}
				/>
			)}
		</article>
	)
}
function Comments({ post: p, user }: Props) {
	const path = `/posts/${p.id}`
	const refresh = useRefreshPosts()
	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
		setFocus,
	} = useForm<NewComment>()
	const add = useMutation({
		mutationFn: (d: NewComment) => api.post(`${path}/comments`, d),
		onSuccess: () => {
			reset()
			return refresh()
		},
	})
	const remove = useMutation({
		mutationFn: (id: string) => api.delete(`/comments/${id}`),
		onSuccess: refresh,
	})
	const didFocus = useRef(false)
	const linked = useRef<HTMLDivElement>(null)
	useEffect(() => {
		if (location.hash.startsWith('#comment-'))
			linked.current?.scrollIntoView({ block: 'center' })
	}, [])
	const field = register('body', { validate: length(1, 500) })
	return (
		<section className="surface stack" id="discussion">
			<h2>Bình luận ({p.commentCount})</h2>
			{student(user) && !p.hidden ? (
				<form className="stack" onSubmit={handleSubmit((d) => add.mutate(d))}>
					<label htmlFor="comment">Bình luận của bạn *</label>
					<Textarea
						platform
						{...field}
						ref={(node) => {
							field.ref(node)
							if (node && !didFocus.current && param('comment')) {
								didFocus.current = true
								setFocus('body')
							}
						}}
						id="comment"
						rows={3}
						placeholder="Chia sẻ ý kiến của bạn (tối đa 500 ký tự)"
					/>
					{errors.body && (
						<p className="error" role="alert">
							{errors.body.message}
						</p>
					)}
					<div>
						<Button
							variant="platform"
							type="submit"
							className="primary"
							disabled={add.isPending}
						>
							Gửi bình luận
						</Button>
					</div>
				</form>
			) : (
				!user && (
					<Link from="/" id="comment" href={login(`${path}?comment=1`)}>
						Đăng nhập để bình luận
					</Link>
				)
			)}
			{p.comments.length === 0 && <p>Chưa có bình luận.</p>}
			{p.comments.map((c) => (
				<div
					key={c.id}
					id={`comment-${c.id}`}
					ref={location.hash === `#comment-${c.id}` ? linked : undefined}
					className="stack cm-comment"
				>
					<div className="cm-between">
						<Person person={c.author} />
						<small>{date(c.createdAt)}</small>
					</div>
					{c.hidden && <strong className="error">Đã ẩn</strong>}
					<p className="cm-text">{c.body}</p>
					<div>
						{user?.id === c.author.id ? (
							<Button
								variant="platform"
								className="cm-link"
								type="button"
								disabled={remove.isPending}
								onClick={() => {
									if (confirm('Xóa bình luận này?')) remove.mutate(c.id)
								}}
							>
								Xóa bình luận
							</Button>
						) : (
							user &&
							!c.hidden &&
							!p.hidden && <Report path={path} commentId={c.id} />
						)}
					</div>
				</div>
			))}
		</section>
	)
}
function Report({
	path,
	commentId = '',
}: {
	path: string
	commentId?: string
}) {
	const [open, setOpen] = useState(false)
	const { control, handleSubmit } = useForm<{ reason: string }>({
		defaultValues: { reason: 'Nội dung trùng lặp' },
	})
	const send = useMutation({
		mutationFn: ({ reason }: { reason: string }) =>
			api.post(`${path}/reports`, { reason, commentId }),
		onSuccess: () => setOpen(false),
	})
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button
					variant="platform"
					className="cm-link"
					type="button"
					disabled={send.isSuccess}
				>
					<Flag className="icon-small" />
					{send.isSuccess ? 'Đã báo cáo' : 'Báo cáo'}
				</Button>
			</DialogTrigger>
			<DialogContent
				className="workspace cm-dialog report-dialog"
				aria-label="Báo cáo nội dung"
				aria-labelledby={undefined}
				aria-describedby={undefined}
				onPointerDownOutside={(event) => event.preventDefault()}
			>
				<form className="stack" onSubmit={handleSubmit((d) => send.mutate(d))}>
					<DialogTitle asChild>
						<h2>Báo cáo {commentId ? 'bình luận' : 'bài viết'}</h2>
					</DialogTitle>
					<label>
						Lý do *
						<FormSelect control={control} name="reason">
							<SelectItem>Nội dung trùng lặp</SelectItem>
							<SelectItem>Quảng cáo, thư rác</SelectItem>
							<SelectItem>Thông tin sai lệch</SelectItem>
							<SelectItem>Quấy rối hoặc xúc phạm</SelectItem>
						</FormSelect>
					</label>
					{send.error && <p role="alert">{send.error.message}</p>}
					<div className="cluster">
						<Button
							variant="platform"
							className="primary"
							type="submit"
							disabled={send.isPending}
						>
							Gửi báo cáo
						</Button>
						<DialogClose asChild>
							<Button variant="platform" type="button" className="secondary">
								Hủy
							</Button>
						</DialogClose>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	)
}
