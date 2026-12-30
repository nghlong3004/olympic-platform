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
	Medal,
	MessagesSquare,
	Trophy,
} from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession } from '@/features/identity'
import { useListHonorRankings, useListPosts } from '@/generated/olympic'
import { activity, awards, contests, problems, sampleRanking } from './examples'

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
	const query = useListHonorRankings({ query: { enabled: session === null } })
	const leaders = query.data
		?.filter((row) => row.metric === 'Rating' && row.subject === 'ALG')
		.slice(0, 3)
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
	const item = awards[index]
	return (
		<>
			<div className="preview-bar">
				<strong>
					<Medal />
					Thành tích minh họa
				</strong>
				<button
					type="button"
					onClick={() => setIndex((index + 1) % awards.length)}
				>
					Tiếp theo <ChevronRight />
				</button>
			</div>
			<div aria-live="polite">
				<figure className="award-preview preview-slide" key={item.name}>
					<Medal aria-hidden="true" />
					<figcaption>
						<p className="example-prompt">{item.award}</p>
						{item.level} · {item.name}
					</figcaption>
					<blockquote>“{item.quote}”</blockquote>
				</figure>
			</div>
		</>
	)
}

function Highlights() {
	return (
		<div className="activity">
			<small>HUMG Olympic · Số liệu minh họa</small>
			<dl>
				{activity.map(({ label, value }) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
		</div>
	)
}

const chapters = [
	{
		name: 'Ôn theo chuyên đề',
		detail:
			'Chọn môn và thử một câu ngay tại đây. Bạn sẽ nhận được gợi ý khi trả lời sai và lời giải khi trả lời đúng.',
		preview: PracticeExample,
		to: '/practice',
		action: 'Bắt đầu ôn luyện',
	},
	{
		name: 'Kỳ thi sắp diễn ra',
		detail:
			'Mở từng kỳ thi để xem hình thức thi và hạn đăng ký. Lịch chính thức có trong mục Cuộc thi.',
		preview: Schedule,
		to: '/contests',
		action: 'Xem lịch thi',
	},
	{
		name: 'Theo dõi thứ hạng',
		detail:
			'So sánh Rating với các bạn cùng môn sau kỳ thi tính điểm. Những người bằng điểm sẽ cùng hạng.',
		preview: Ranking,
		to: '/honors/ranking',
		action: 'Xem bảng xếp hạng',
	},
	{
		name: 'Học cùng cộng đồng',
		detail:
			'Đọc cách bạn bè giải một câu khó, trao đổi dưới bài viết và luyện tiếp với bộ đề đính kèm.',
		preview: Community,
		to: '/home',
		action: 'Đến bảng tin',
	},
	{
		name: 'Dấu ấn Olympic HUMG',
		detail:
			'Khám phá các giải cá nhân và tập thể đã được xác thực. Từ mỗi giải, bạn có thể tìm hiểu thêm về người đạt giải.',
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
							key={name}
							id={to.slice(1).replace('/', '-')}
						>
							<div className="trail-copy">
								<span className="chapter-number">
									Chặng 0{index + 1} / 0{chapters.length}
								</span>
								<h2>{name}</h2>
								<p>{detail}</p>
								<div className="feature-example">
									<Preview />
								</div>
								{to === '/honors/ranking' && <Highlights />}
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
