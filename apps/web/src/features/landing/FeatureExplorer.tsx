import { Link } from '@tanstack/react-router'
import {
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	CalendarDays,
	Check,
	ChevronLeft,
	ChevronRight,
	Grid2X2,
	Languages,
	Lightbulb,
	Medal,
	MessagesSquare,
	Sigma,
	Trophy,
} from 'lucide-react'
import { useState } from 'react'
import { useListHonorRankings, useListPosts } from '@/generated/olympic'

const problems = [
	{
		subject: 'Đại số',
		question: 'Phương trình x² − 5x + 6 = 0 có tập nghiệm nào?',
		answers: ['{1, 6}', '{2, 3}', '{−2, −3}'],
		correct: 1,
		hint: 'Tổng hai nghiệm bằng 5.',
		solution: '(x − 2)(x − 3) = 0.',
	},
	{
		subject: 'Giải tích',
		question: 'Đạo hàm của f(x) = x³ tại x = 2 bằng bao nhiêu?',
		answers: ['6', '8', '12'],
		correct: 2,
		hint: 'Đạo hàm của x³ là 3x².',
		solution: '3 × 2² = 12.',
	},
	{
		subject: 'Tiếng Anh',
		question: 'If I ___ you, I would join the team.',
		answers: ['were', 'am', 'will be'],
		correct: 0,
		hint: 'Đây là một giả định ở hiện tại.',
		solution: '“If I were you” dùng để đưa ra lời khuyên.',
	},
]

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
			<ul>
				<li>
					<Grid2X2 /> Đại số tuyến tính <b>08:00</b>
				</li>
				<li>
					<Sigma /> Giải tích <b>10:00</b>
				</li>
				<li>
					<Languages /> Tiếng Anh <b>14:00</b>
				</li>
			</ul>
		</>
	)
}

const sampleRanking = [
	{ id: 'A', name: 'Sinh viên A', score: 1620 },
	{ id: 'B', name: 'Sinh viên B', score: 1580 },
	{ id: 'C', name: 'Sinh viên C', score: 1580 },
]

function Ranking() {
	const query = useListHonorRankings()
	const leaders = query.data
		?.filter((row) => row.metric === 'Rating' && row.subject === 'ALG')
		.slice(0, 3)
	if (query.isPending) return <p role="status">Đang tải bảng hạng…</p>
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
	const query = useListPosts()
	const [index, setIndex] = useState(0)
	const posts = query.data?.filter((post) => !post.hidden).slice(0, 5)
	if (query.isPending) return <p role="status">Đang tải bài viết…</p>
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
	return (
		<div className="award-preview">
			<Medal />
			<strong>Thành tích minh họa</strong>
			<p className="example-prompt">Giải Nhất · Đại số tuyến tính</p>
			<p>Giải tập thể cấp trường</p>
		</div>
	)
}

const chapters = [
	{
		name: 'Ôn theo chuyên đề',
		detail:
			'Thử giải một câu ngay tại đây. Chọn đáp án để nhận gợi ý hoặc xem lời giải.',
		preview: PracticeExample,
		to: '/practice',
		action: 'Bắt đầu ôn luyện',
	},
	{
		name: 'Lên lịch dự thi',
		detail:
			'Chọn môn, xem hạn đăng ký và kiểm tra thời gian làm bài trước khi bước vào phòng thi.',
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
		name: 'Dấu ấn đội tuyển',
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
