import { Select, SelectItem } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Check, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession } from '@/features/identity'
import {
	useGetIndividualStandings,
	useListHonors,
	useListPosts,
} from '@/generated/olympic'
import {
	OlympiadSchedule,
	Publication,
	useUniversityNews,
} from '@/features/university'
import { Landscape } from './Landscape'
import { PreviewCarousel } from './PreviewCarousel'
import { papers } from '@/features/materials'
import { type WarmupSubject, useWarmups } from './warmups'
import { MathPrompt } from './MathPrompt'

const subjects = [
	['ALG', 'Đại số tuyến tính'],
	['CAL', 'Giải tích'],
] as const

const subjectLabels: Record<string, string> = {
	ALG: 'Đại số tuyến tính',
	CAL: 'Giải tích',
	ENG: 'Tiếng Anh',
}

function PracticeExample() {
	const [subject, setSubject] = useState<WarmupSubject>('ALG')
	const [hint, showHint] = useState('')
	const [answers, setAnswers] = useState<Record<string, number>>({})
	const query = useWarmups()

	if (query.isPending) return <Skeleton shape="preview" />
	if (query.isError) {
		return (
			<div className="landing-state" role="alert">
				<p>Chưa tải được bộ câu hỏi làm thử.</p>
				<Button
					variant="ghost"
					size="plain"
					type="button"
					onClick={() => void query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	}

	const items = query.data[subject]
	if (!items.length) {
		return (
			<div className="landing-state">
				<p>
					Chưa có câu hỏi làm thử cho môn {subjectLabels[subject] ?? subject}.
				</p>
				<Link className="state-link" to="/practice">
					Mở mục ôn luyện <ArrowRight aria-hidden="true" />
				</Link>
			</div>
		)
	}

	return (
		<PreviewCarousel
			title="Đề thi 2026"
			nextLabel="Đổi câu"
			picker={(reset) => (
				<Select
					aria-label="Chọn môn làm thử"
					value={subject}
					onValueChange={(value) => {
						setSubject(value as WarmupSubject)
						reset()
					}}
				>
					{subjects.map(([id, name]) => (
						<SelectItem key={id} value={id}>
							{name}
						</SelectItem>
					))}
				</Select>
			)}
			slides={items.map((problem) => {
				const paper = papers.find(
					(p) => p.subject === subject && p.group === problem.source[0],
				)

				const answer = answers[problem.question]
				const correct = answer === problem.correct
				return {
					id: problem.question,
					content: (
						<>
							<div className="question-heading">
								<h3>Bài {problem.source.split('.')[1]}</h3>
								<small>Đề thi 2026 · Bảng {problem.source[0]}</small>
							</div>
							<p className="example-prompt">{problem.question}</p>
							<MathPrompt formula={problem.formula} />
							<div className="example-options">
								{problem.answers.map((value, i) => (
									<Button
										variant="unstyled"
										key={value}
										aria-label={`${String.fromCharCode(65 + i)}. ${value}`}
										type="button"
										aria-pressed={answer === i}
										onClick={() =>
											setAnswers((prev) => ({ ...prev, [problem.question]: i }))
										}
									>
										<span className="option-letter">
											{String.fromCharCode(65 + i)}.
										</span>{' '}
										{value.startsWith('2ⁿ') ? (
											<span className="power">
												2<sup>n{value === '2ⁿ⁻¹' ? '−1' : ''}</sup>
												{value.endsWith(' 1') ? ' − 1' : ''}
											</span>
										) : (
											value
										)}
									</Button>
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
										<Button
											variant="unstyled"
											type="button"
											className="warmup-hint"
											onClick={() => showHint(problem.question)}
										>
											<Lightbulb />
											Gợi ý
										</Button>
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
									aria-label={`Xem đề gốc Olympic Toán 2026, bài ${problem.source}`}
									href={`${paper.path}#page=${problem.page}`}
									target="_blank"
									rel="noopener noreferrer"
								>
									Phỏng theo đề gốc <ArrowUpRight />
								</a>
							)}
						</>
					),
				}
			})}
		/>
	)
}

function Competition() {
	return <OlympiadSchedule timeline />
}

function Community() {
	const session = useSession()
	const ready = session === null || session === 'offline'
	const query = useListPosts(undefined, {
		query: { enabled: ready, retry: false },
	})
	const posts = query.data?.filter((post) => !post.hidden).slice(0, 5) ?? []
	if (!ready || query.isPending) return <Skeleton shape="preview" />
	if (query.isError)
		return (
			<div className="landing-state" role="alert">
				<p>Chưa tải được bài viết từ bảng tin.</p>
				<Button
					variant="ghost"
					size="plain"
					type="button"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	if (!posts.length)
		return (
			<div className="landing-state">
				<p>
					Chưa có bài viết nào trên bảng tin. Mở bảng tin để bắt đầu thảo luận
					và trao đổi lời giải.
				</p>
				<Link className="state-link" to="/home">
					Mở bảng tin <ArrowRight aria-hidden="true" />
				</Link>
			</div>
		)
	return (
		<PreviewCarousel
			title="Bài viết mới"
			nextLabel="Nội dung tiếp theo"
			slides={posts.map((item) => ({
				id: item.id,
				content: (
					<div className="post-preview">
						<small className="preview-meta">
							{item.author.name}
							{item.subject
								? ` · ${subjectLabels[item.subject] ?? item.subject}`
								: ''}
						</small>
						<p className="example-prompt">{item.title}</p>
						<p className="preview-body">{item.body}</p>
						<Link to="/posts/$id" params={{ id: item.id }}>
							Đọc bài <ArrowUpRight />
						</Link>
					</div>
				),
			}))}
		/>
	)
}

function Ranking() {
	const [selected, setSelected] = useState<WarmupSubject>('ALG')
	return (
		<>
			<div className="subjects">
				{subjects.map(([id, name]) => (
					<Button
						variant="unstyled"
						type="button"
						key={id}
						aria-pressed={selected === id}
						onClick={() => setSelected(id)}
					>
						{name}
					</Button>
				))}
			</div>
			<Leaders subject={selected} />
		</>
	)
}

function Leaders({ subject }: { subject: WarmupSubject }) {
	const session = useSession()
	const ready = session === null || session === 'offline'
	const query = useGetIndividualStandings(
		{ size: 3, subject },
		{ query: { enabled: ready, staleTime: 60_000, retry: false } },
	)
	const leaders = query.data?.items ?? []
	if (!ready || query.isPending) return <Skeleton shape="preview" />
	if (query.isError)
		return (
			<div className="landing-state" role="alert">
				<p>Chưa tải được bảng xếp hạng.</p>
				<Button
					variant="ghost"
					size="plain"
					type="button"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
			</div>
		)
	if (!leaders.length)
		return (
			<div className="landing-state">
				<p>
					Chưa có dữ liệu xếp hạng cho môn {subjectLabels[subject] ?? subject}.
				</p>
				<Link className="state-link" to="/honors/ranking">
					Xem bảng xếp hạng <ArrowRight aria-hidden="true" />
				</Link>
			</div>
		)
	return (
		<>
			<div className="ranking-subject">
				<small>Điểm xếp hạng · {subjectLabels[subject] ?? subject}</small>
			</div>
			<ol className="standings">
				{leaders.map(({ id, name, school, score, rank }) => (
					<li
						key={id}
						data-tie={leaders.filter((r) => r.score === score).length > 1}
					>
						<span>#{rank}</span>
						<span>
							{name}
							{school ? (
								<small className="standing-school"> · {school}</small>
							) : null}
						</span>
						<b>{score}</b>
					</li>
				))}
			</ol>
		</>
	)
}

function Awards() {
	const session = useSession()
	const ready = session === null || session === 'offline'
	const query = useListHonors({
		query: { enabled: ready, staleTime: 60_000, retry: false },
	})
	const newsQuery = useUniversityNews()
	const awards = query.data?.slice(0, 5) ?? []
	const latestNews = newsQuery.data?.[0]

	return (
		<div className="honors-stack">
			{!ready || query.isPending ? (
				<Skeleton shape="preview" />
			) : query.isError ? (
				<div className="landing-state" role="alert">
					<p>Chưa tải được danh sách thành tích.</p>
					<Button
						variant="ghost"
						size="plain"
						type="button"
						onClick={() => query.refetch()}
					>
						Thử lại
					</Button>
				</div>
			) : awards.length ? (
				<PreviewCarousel
					title="Thành tích đã xác thực"
					nextLabel="Thành tích tiếp theo"
					slides={awards.map((award) => ({
						id: award.id,
						content: (
							<article className="award-record">
								<small className="preview-meta">
									Giải {award.prize} · {award.level} · {award.year}
								</small>
								<h3>{award.ownerName}</h3>
								<p className="example-prompt">
									{award.event} · {award.school}
								</p>
								<p className="preview-body">
									{subjectLabels[award.subject] ?? award.subject} ·{' '}
									{award.category} · {award.organizer}
								</p>
								<Link from="/" href={`/honors/${award.id}`}>
									Xem thành tích <ArrowUpRight />
								</Link>
							</article>
						),
					}))}
				/>
			) : (
				<div className="landing-state">
					<p>Chưa có thành tích sinh viên được xác thực trên hệ thống.</p>
					<Link className="state-link" to="/honors">
						Mở trang vinh danh <ArrowRight aria-hidden="true" />
					</Link>
				</div>
			)}

			<aside className="school-news-card" aria-label="Tin từ HUMG">
				<div className="school-news-head">
					<small>Tin từ HUMG</small>
					<Link to="/humg">
						Tất cả tin HUMG <ArrowRight aria-hidden="true" />
					</Link>
				</div>
				{newsQuery.isPending ? (
					<Skeleton shape="preview" />
				) : newsQuery.isError ? (
					<div className="landing-state" role="alert">
						<p>Chưa tải được tin từ HUMG.</p>
						<Button
							variant="ghost"
							size="plain"
							type="button"
							onClick={() => void newsQuery.refetch()}
						>
							Thử lại
						</Button>
					</div>
				) : latestNews ? (
					<div className="school-news-body">
						{latestNews.id === '9290' && (
							<img
								className="story-photo"
								src="/humg/HUMG-2026-doi-tuyen.webp"
								alt="Đội tuyển Olympic Toán HUMG tại Quy Nhơn năm 2026"
								loading="lazy"
							/>
						)}
						<div>
							<p>
								{latestNews.id === '9290'
									? 'Đội tuyển HUMG giành năm giải tại Olympic Toán sinh viên toàn quốc ở Quy Nhơn.'
									: latestNews.title}
							</p>
							<div className="news-links">
								<Publication item={latestNews} />
							</div>
						</div>
					</div>
				) : (
					<div className="landing-state">
						<p>Chưa có tin mới từ HUMG.</p>
					</div>
				)}
			</aside>
		</div>
	)
}

const chapters = [
	[
		'Thử câu hỏi từ đề Olympic Toán 2026',
		PracticeExample,
		'/practice',
		'Ôn luyện',
		'alpine',
	],
	[
		'Lịch Olympic Toán học sinh viên toàn quốc và các kỳ thi thử',
		Competition,
		'/contests',
		'Lịch thi',
		'valley',
	],
	['Hỏi đáp và trao đổi lời giải', Community, '/home', 'Bảng tin', 'boats'],
	[
		'Dẫn đầu theo môn',
		Ranking,
		'/honors/ranking',
		'Bảng xếp hạng',
		'reflection',
	],
	[
		'Thành tích sinh viên và tin đội tuyển HUMG',
		Awards,
		'/honors',
		'Vinh danh',
		'cabin',
	],
] as const

export function FeatureExplorer() {
	return (
		<section id="kham-pha" aria-label="Khám phá tính năng">
			{chapters.map(([title, Preview, to, action, scene]) => (
				<section
					key={to}
					id={to.slice(1).replace('/', '-')}
					className="chapter"
					aria-label={action}
				>
					<Landscape scene={scene} />
					<div className="measure">
						<header className="chapter-header">
							<h2>
								<Link className="destination" to={to}>
									{action} <ArrowRight aria-hidden="true" />
								</Link>
							</h2>
							{title && <p>{title}</p>}
						</header>
						<div className="sample">
							<Preview />
						</div>
					</div>
				</section>
			))}
		</section>
	)
}
