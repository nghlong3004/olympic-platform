import { Link } from '@tanstack/react-router'
import {
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	CalendarDays,
	Check,
	ChevronLeft,
	ChevronRight,
	Lightbulb,
	type LucideIcon,
	MessagesSquare,
	Trophy,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession } from '@/features/identity'
import { useGetIndividualStandings, useListPosts } from '@/generated/olympic'
import { Laurel } from '@/components/ui/marks'
import { news, Publication } from '@/features/university'
import { Landscape } from './Landscape'
import { contests, problems, sampleRanking } from './examples'

import './previews.css'

function PreviewHeader({
	icon: Icon,
	title,
	children,
}: {
	icon: LucideIcon
	title: string
	children?: ReactNode
}) {
	return (
		<div className="preview-bar">
			<strong>
				<span>
					<Icon aria-hidden="true" />
				</span>
				{title}
			</strong>
			{children}
		</div>
	)
}

function PracticeExample() {
	const [index, setIndex] = useState(0)
	const [answers, setAnswers] = useState<number[]>([])
	const problem = problems[index]
	const answer = answers[index]
	const correct = answer === problem.correct
	return (
		<>
			<PreviewHeader icon={BookOpen} title="Câu hỏi mẫu">
				<button
					type="button"
					onClick={() => setIndex((index + 1) % problems.length)}
				>
					Đổi câu <ChevronRight />
				</button>
			</PreviewHeader>
			<fieldset className="subject-picker" aria-label="Chọn môn làm thử">
				{problems.map(({ subject }, i) => (
					<button
						type="button"
						key={subject}
						aria-pressed={index === i}
						onClick={() => setIndex(i)}
					>
						{subject}
					</button>
				))}
			</fieldset>
			<div key={problem.subject} className="preview-slide">
				<p className="example-prompt">{problem.question}</p>
				<div className="example-options">
					{problem.answers.map((value, i) => (
						<button
							key={value}
							type="button"
							aria-pressed={answer === i}
							onClick={() => {
								const next = [...answers]
								next[index] = i
								setAnswers(next)
							}}
						>
							<span>{String.fromCharCode(65 + i)}.</span> {value}
						</button>
					))}
				</div>
			</div>
			<p role="status" data-correct={correct}>
				{answer === undefined ? (
					'Chọn đáp án để xem gợi ý hoặc lời giải.'
				) : correct ? (
					<>
						<Check /> Chính xác! {problem.solution}
					</>
				) : (
					<>
						<Lightbulb /> Thử lại nhé. {problem.hint}
					</>
				)}
			</p>
		</>
	)
}

function Schedule() {
	return (
		<>
			<PreviewHeader icon={CalendarDays} title="Lịch thi minh họa" />
			<div className="contest-list">
				{contests.map(({ name, date, time, minutes, deadline, format }) => (
					<details key={name}>
						<summary>
							<span className="contest-date">
								<b>{date.split('/')[0]}</b>Thg {Number(date.split('/')[1])}
							</span>
							<span>
								<b>{name}</b>
								<small>
									{time} · {minutes} phút
								</small>
							</span>
							<ChevronRight />
						</summary>
						<p>
							{format} · {date}
							<br />
							Đăng ký đến hết ngày {deadline}.
						</p>
					</details>
				))}
			</div>
		</>
	)
}

function Ranking() {
	const session = useSession()
	const query = useGetIndividualStandings(
		{ size: 3 },
		{ query: { enabled: session === null } },
	)
	const leaders = query.data?.items
	if (query.isPending && session !== 'offline')
		return <Skeleton shape="preview" />
	if (query.isError)
		return (
			<p>
				Chưa tải được bảng xếp hạng.{' '}
				<button type="button" onClick={() => query.refetch()}>
					Thử lại
				</button>
			</p>
		)
	const rows = leaders?.length ? leaders : sampleRanking
	return (
		<>
			<PreviewHeader icon={Trophy} title="Đại số tuyến tính">
				<small>{leaders?.length ? 'Rating' : 'Rating minh họa'}</small>
			</PreviewHeader>
			<ol>
				{rows.map(({ id, name, score }) => (
					<li key={id}>
						<span>#{rows.findIndex((r) => r.score === score) + 1}</span>{' '}
						<span>{name}</span>
						<b>{score}</b>
					</li>
				))}
			</ol>
		</>
	)
}

const tips = [
	{
		title: 'Ghi lại cách bạn tìm ra lời giải',
		body: 'Thử viết lại bước khó nhất bằng lời của mình. Khi chia sẻ lên bảng tin, hãy đính kèm bộ đề để bạn học cùng thử.',
	},
	{
		title: 'Hỏi về một bước cụ thể',
		body: 'Ghi rõ bạn đã thử cách nào và dừng ở đâu. Một câu hỏi cụ thể giúp người đọc dễ chỉ ra chỗ cần xem lại.',
	},
	{
		title: 'So sánh hai cách giải',
		body: 'Cùng một bài toán, cách nào tốn ít bước hơn? Hãy thử cả hai cách rồi kể lại khi nào bạn chọn từng cách.',
	},
]

function Community() {
	const session = useSession()
	const query = useListPosts(undefined, {
		query: { enabled: session === null },
	})
	const [index, setIndex] = useState(0)
	const posts = query.data?.filter((post) => !post.hidden).slice(0, 5)
	if (query.isPending && session !== 'offline')
		return <Skeleton shape="preview" />
	if (query.isError)
		return (
			<p>
				Chưa tải được bài viết.{' '}
				<button type="button" onClick={() => query.refetch()}>
					Thử lại
				</button>
			</p>
		)
	const items = posts?.length ? posts : tips
	const current = index % items.length
	const item = items[current]
	return (
		<>
			<PreviewHeader
				icon={MessagesSquare}
				title={posts?.length ? 'Bài viết mới' : 'Gợi ý chia sẻ'}
			>
				{items.length > 1 && (
					<div>
						<button
							type="button"
							aria-label="Nội dung trước"
							onClick={() =>
								setIndex((current + items.length - 1) % items.length)
							}
						>
							<ChevronLeft />
						</button>
						{current + 1}/{items.length}
						<button
							type="button"
							aria-label="Nội dung tiếp theo"
							onClick={() => setIndex((current + 1) % items.length)}
						>
							<ChevronRight />
						</button>
					</div>
				)}
			</PreviewHeader>
			<div aria-live="polite">
				<div className="preview-slide post-preview" key={current}>
					<p className="example-prompt">{item.title}</p>
					<p className="preview-body">{item.body}</p>
					{'id' in item && (
						<Link to="/posts/$id" params={{ id: item.id }}>
							Đọc bài <ArrowUpRight />
						</Link>
					)}
				</div>
			</div>
		</>
	)
}

function Awards() {
	const [index, setIndex] = useState(0)
	const item = news[index]
	return (
		<>
			<PreviewHeader icon={Laurel} title="Tin từ HUMG">
				<button
					type="button"
					onClick={() => setIndex((index + 1) % news.length)}
				>
					Tiếp theo <ChevronRight />
				</button>
			</PreviewHeader>
			<div aria-live="polite">
				<article className="award-preview preview-slide" key={item.id}>
					<p className="example-prompt">{item.title}</p>
					<p className="preview-body">{item.summary}</p>
					<div className="news-links">
						<Publication item={item} />
						<Link to="/humg">Tất cả tin HUMG</Link>
					</div>
				</article>
			</div>
		</>
	)
}

const chapters = [
	{
		label: 'Ôn luyện',
		name: 'Một câu',
		accent: 'khởi động',
		detail: 'Chọn môn và trả lời ngay, không cần đăng nhập.',
		scene: 'alpine',
		preview: PracticeExample,
		to: '/practice',
		action: 'Bắt đầu ôn luyện',
	},
	{
		label: 'Cuộc thi',
		name: 'Kỳ thi',
		accent: 'tiếp theo',
		detail: 'Chọn một kỳ thi để xem hình thức và hạn đăng ký.',
		scene: 'valley',
		preview: Schedule,
		to: '/contests',
		action: 'Xem lịch thi',
	},
	{
		label: 'Xếp hạng',
		name: 'Ai đang',
		accent: 'dẫn đầu?',
		detail: 'So sánh điểm Rating theo môn. Những bạn bằng điểm sẽ cùng hạng.',
		scene: 'reflection',
		preview: Ranking,
		to: '/honors/ranking',
		action: 'Xem bảng xếp hạng',
	},
	{
		label: 'Cộng đồng',
		name: 'Một bài,',
		accent: 'nhiều cách giải',
		detail: 'Hỏi về bước bạn còn vướng hoặc chia sẻ lời giải của mình.',
		scene: 'boats',
		preview: Community,
		to: '/home',
		action: 'Đến bảng tin',
	},
	{
		label: 'Vinh danh',
		name: 'Dấu ấn',
		accent: 'Olympic HUMG',
		detail: 'Cùng nhìn lại thành tích của sinh viên và đội tuyển qua các năm.',
		scene: 'cabin',
		preview: Awards,
		to: '/honors',
		action: 'Xem vinh danh',
	},
] as const

export function FeatureExplorer() {
	return (
		<section
			className="landing-explorer"
			id="kham-pha"
			aria-label="Khám phá tính năng"
		>
			<div className="trail-chapters">
				{chapters.map(
					(
						{
							label,
							name,
							accent,
							detail,
							scene,
							preview: Preview,
							to,
							action,
						},
						index,
					) => (
						<section
							className="trail-chapter"
							key={to}
							id={to.slice(1).replace('/', '-')}
						>
							<Landscape scene={scene} />
							<div className="trail-copy">
								<span className="chapter-number">
									0{index + 1} / {label}
								</span>
								<h2>
									{name} <em>{accent}</em>
								</h2>
								<p>{detail}</p>
								<div className="feature-example">
									<Preview />
									<Link className="preview-action" to={to}>
										{action}
										<ArrowRight />
									</Link>
								</div>
							</div>
						</section>
					),
				)}
			</div>
		</section>
	)
}
