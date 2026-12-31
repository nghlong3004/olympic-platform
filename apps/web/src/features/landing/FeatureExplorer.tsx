import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Check, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession } from '@/features/identity'
import { useGetIndividualStandings, useListPosts } from '@/generated/olympic'
import { news, Publication, OlympiadSchedule } from '@/features/university'
import { Landscape } from './Landscape'
import { PreviewCarousel } from './PreviewCarousel'
import { papers } from '@/features/materials'
import { warmups } from './warmups'
import { MathPrompt } from './MathPrompt'
import { sampleRanking } from './examples'

import './previews.css'

const subjects = [
	['ALG', 'Đại số tuyến tính'],
	['CAL', 'Giải tích'],
] as const

function PracticeExample() {
	const [subject, setSubject] = useState<keyof typeof warmups>('ALG')
	const [hint, showHint] = useState('')
	const [answers, setAnswers] = useState<Record<string, number>>({})
	return (
		<PreviewCarousel
			title="Đề thi 2026"
			nextLabel="Đổi câu"
			delay={15000}
			picker={(reset) => (
				<fieldset className="subject-picker" aria-label="Chọn môn làm thử">
					{subjects.map(([id, name]) => (
						<button
							type="button"
							key={name}
							aria-pressed={subject === id}
							onClick={() => {
								if (id !== subject) {
									setSubject(id)
									reset()
								}
							}}
						>
							{name}
						</button>
					))}
				</fieldset>
			)}
			slides={warmups[subject].map((problem) => {
				const paper = papers.find(
					(p) => p.subject === subject && p.group === problem.source[0],
				)

				const answer = answers[problem.question]
				const correct = answer === problem.correct
				return {
					id: problem.question,
					content: (
						<>
							<MathPrompt formula={problem.formula} />
							<p className="example-prompt">{problem.question}</p>
							<div className="example-options">
								{problem.answers.map((value, i) => (
									<button
										key={value}
										type="button"
										aria-pressed={answer === i}
										onClick={() =>
											setAnswers((prev) => ({ ...prev, [problem.question]: i }))
										}
									>
										<span>{String.fromCharCode(65 + i)}.</span> {value}
									</button>
								))}
							</div>
							<p role="status" data-correct={correct}>
								{answer === undefined ? (
									hint === problem.question ? (
										<>
											<Lightbulb />
											{problem.hint}
										</>
									) : (
										<button
											type="button"
											className="warmup-hint"
											onClick={() => showHint(problem.question)}
										>
											<Lightbulb />
											Xem gợi ý
										</button>
									)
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
							{paper && (
								<a
									className="sample-source"
									href={`${paper.path}#page=${problem.page}`}
									target="_blank"
									rel="noopener noreferrer"
								>
									Phỏng theo bài {problem.source} · Xem đề gốc <ArrowUpRight />
								</a>
							)}
						</>
					),
				}
			})}
		/>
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
			<div className="preview-bar">
				<strong>Đại số tuyến tính</strong>
				<small>{leaders?.length ? 'Rating' : 'Rating minh họa'}</small>
			</div>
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
	const items: { id?: string; title: string; body: string }[] = posts?.length
		? posts
		: tips
	return (
		<PreviewCarousel
			title={posts?.length ? 'Bài viết mới' : 'Gợi ý chia sẻ'}
			nextLabel="Nội dung tiếp theo"
			slides={items.map((item) => ({
				id: item.id ?? item.title,
				content: (
					<div className="post-preview">
						<p className="example-prompt">{item.title}</p>
						<p className="preview-body">{item.body}</p>
						{item.id && (
							<Link to="/posts/$id" params={{ id: item.id }}>
								Đọc bài <ArrowUpRight />
							</Link>
						)}
					</div>
				),
			}))}
		/>
	)
}

function Awards() {
	return (
		<PreviewCarousel
			title="Tin từ HUMG"
			nextLabel="Tiếp theo"
			slides={news.map((item) => ({
				id: item.id,
				content: (
					<article className="award-preview">
						<p className="example-prompt">{item.title}</p>
						<p className="preview-body">{item.summary}</p>
						<div className="news-links">
							<Publication item={item} />
							<Link to="/humg">Tất cả tin HUMG</Link>
						</div>
					</article>
				),
			}))}
		/>
	)
}

const chapters = [
	{
		label: 'Ôn luyện',
		name: 'Thử sức với',
		accent: 'đề thi thật',
		detail:
			'Chọn môn và thử một câu trắc nghiệm rút gọn từ đề Olympic Toán sinh viên 2026.',
		scene: 'alpine',
		preview: PracticeExample,
		to: '/practice',
		action: 'Bắt đầu ôn luyện',
	},
	{
		label: 'Cuộc thi',
		name: 'Olympic Toán',
		accent: 'sinh viên 2027',
		detail: '',
		scene: 'valley',
		preview: OlympiadSchedule,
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
								{detail && <p>{detail}</p>}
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
