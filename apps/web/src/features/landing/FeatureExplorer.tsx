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
	MessagesSquare,
	Trophy,
} from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession } from '@/features/identity'
import { useGetIndividualStandings, useListPosts } from '@/generated/olympic'
import { Laurel } from '@/components/ui/marks'
import { news, Publication } from '@/features/university'
import { stops } from './camera'
import { contests, problems, sampleRanking } from './examples'

function PracticeExample() {
	const [index, setIndex] = useState(0)
	const [answers, setAnswers] = useState<number[]>([])
	const problem = problems[index]
	const answer = answers[index]
	const correct = answer === problem.correct
	return (
		<>
			<div className="preview-bar">
				<strong>
					<BookOpen /> {problem.subject} · Câu hỏi mẫu
				</strong>
				<button
					type="button"
					onClick={() => setIndex((index + 1) % problems.length)}
				>
					Đổi câu <ChevronRight />
				</button>
			</div>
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
					'Chọn một đáp án để kiểm tra.'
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
			<strong>
				<CalendarDays /> Lịch thi minh họa
			</strong>
			<div className="contest-list">
				{contests.map(({ name, date, time, minutes, deadline, format }) => (
					<details key={name}>
						<summary>
							<span className="contest-date">
								<b>{date.split('/')[0]}</b>Tháng {Number(date.split('/')[1])}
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
				Chưa tải được bảng hạng.{' '}
				<button type="button" onClick={() => query.refetch()}>
					Thử lại
				</button>
			</p>
		)
	const rows = leaders?.length ? leaders : sampleRanking
	return (
		<>
			<strong>
				<Trophy />
				{leaders?.length
					? 'Rating · Đại số tuyến tính'
					: 'Rating minh họa · Đại số tuyến tính'}
			</strong>
			<ol>
				{rows.map(({ id, name, score }) => (
					<li key={id}>
						<span>#{rows.findIndex((r) => r.score === score) + 1}</span> {name}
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
			<div className="preview-bar">
				<strong>
					<MessagesSquare /> {posts?.length ? 'Bài viết mới' : 'Gợi ý chia sẻ'}
				</strong>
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
			</div>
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
			<div className="preview-bar">
				<strong>Tin từ nhà trường</strong>
				<button
					type="button"
					onClick={() => setIndex((index + 1) % news.length)}
				>
					Tiếp theo <ChevronRight />
				</button>
			</div>
			<div aria-live="polite">
				<article className="award-preview preview-slide" key={item.id}>
					<Laurel aria-hidden="true" />
					<p className="example-prompt">{item.title}</p>
					<p>{item.summary}</p>
					<Publication item={item} />
				</article>
			</div>
		</>
	)
}

const chapters = [
	{
		name: 'Thử sức với một câu hỏi',
		detail: 'Chọn môn và trả lời ngay. Nếu chưa đúng, bạn sẽ nhận được gợi ý.',
		preview: PracticeExample,
		to: '/practice',
		action: 'Bắt đầu ôn luyện',
	},
	{
		name: 'Chọn thử thách tiếp theo',
		detail: 'Xem thời lượng và hạn đăng ký trước khi chọn kỳ thi.',
		preview: Schedule,
		to: '/contests',
		action: 'Xem lịch thi',
	},
	{
		name: 'Bạn đang ở đâu?',
		detail:
			'So sánh điểm Rating với các bạn cùng môn sau mỗi kỳ thi tính điểm.',
		preview: Ranking,
		to: '/honors/ranking',
		action: 'Xem bảng xếp hạng',
	},
	{
		name: 'Cùng nhau tiến bộ',
		detail:
			'Đặt câu hỏi, chia sẻ cách giải và luyện tiếp với bộ đề bạn bè gửi.',
		preview: Community,
		to: '/home',
		action: 'Đến bảng tin',
	},
	{
		name: 'Những gương mặt xuất sắc',
		detail: 'Gặp gỡ sinh viên và các đội tuyển qua những câu chuyện từ HUMG.',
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
					({ name, detail, preview: Preview, to, action }, index) => (
						<section
							className="trail-chapter"
							tabIndex={-1}
							key={name}
							id={stops[index + 1][0]}
						>
							<div className="trail-copy">
								<span className="chapter-number">
									0{index + 1} / {stops[index + 1][1]}
								</span>
								<h2>{name}</h2>
								<p>{detail}</p>
								<div className="feature-example">
									<Preview />
								</div>
								{to === '/honors' && (
									<Link to="/humg">
										Tất cả tin HUMG <ArrowRight />
									</Link>
								)}
								<Link to={to}>
									{action}
									<ArrowRight />
								</Link>
							</div>
						</section>
					),
				)}
			</div>
		</section>
	)
}
