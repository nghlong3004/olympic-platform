import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion'
import { Select, SelectItem } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight, Check, Lightbulb, Plus } from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession } from '@/features/identity'
import { useGetIndividualStandings, useListPosts } from '@/generated/olympic'
import {
	news,
	Publication,
	OlympiadSchedule,
	milestones,
} from '@/features/university'
import { Landscape } from './Landscape'
import { PreviewCarousel } from './PreviewCarousel'
import { papers } from '@/features/materials'
import { warmups } from './warmups'
import { MathPrompt } from './MathPrompt'
import { sampleRanking, tips } from './examples'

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
			picker={(reset) => (
				<Select
					aria-label="Chọn môn làm thử"
					value={subject}
					onValueChange={(value) => {
						setSubject(value as keyof typeof warmups)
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
									<Button
										variant="platform"
										key={value}
										aria-label={`${String.fromCharCode(65 + i)}. ${value}`}
										type="button"
										aria-pressed={answer === i}
										onClick={() =>
											setAnswers((prev) => ({ ...prev, [problem.question]: i }))
										}
									>
										<span>{String.fromCharCode(65 + i)}.</span>{' '}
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
											variant="platform"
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
									Phỏng theo đề 2026 · {problem.source} <ArrowUpRight />
								</a>
							)}
						</>
					),
				}
			})}
		/>
	)
}

const milestoneLabels: Record<string, string> = {
	'12/03': 'Đăng ký đội tuyển',
	'29/03': 'Tập trung',
	'30/03': 'Khai mạc và thi',
	'03/04': 'Trao giải',
}

function Competition() {
	return (
		<OlympiadSchedule>
			{() => (
				<Accordion type="single" collapsible className="agenda">
					{milestones.map((m) => (
						<AccordionItem key={m.label} value={m.label}>
							<AccordionTrigger>
								<span className="period">{m.period.replace(' – ', '–')}</span>
								<span>{milestoneLabels[m.label] ?? m.title}</span>
								<Plus />
							</AccordionTrigger>
							<AccordionContent>
								<p>{m.detail}</p>
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			)}
		</OlympiadSchedule>
	)
}

function Ranking() {
	const [selected, setSelected] = useState<keyof typeof warmups>('ALG')
	return (
		<>
			<div className="subjects">
				{subjects.map(([id, name]) => (
					<Button
						variant="platform"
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

function Leaders({ subject }: { subject: keyof typeof warmups }) {
	const session = useSession()
	const query = useGetIndividualStandings(
		{ size: 3, subject },
		{ query: { enabled: session === null, staleTime: 60_000 } },
	)
	const leaders = query.data?.items
	if (query.isPending && session !== 'offline')
		return <Skeleton shape="preview" />
	if (query.isError)
		return (
			<p>
				Chưa tải được bảng xếp hạng.{' '}
				<Button
					variant="platform"
					type="button"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
			</p>
		)
	const rows = leaders?.length ? leaders : sampleRanking
	return (
		<>
			<div className="ranking-subject">
				<small>{leaders?.length ? 'Rating' : 'Rating minh họa'}</small>
			</div>
			<ol className="standings">
				{rows.map(({ id, name, score }) => (
					<li
						key={id}
						data-tie={rows.filter((r) => r.score === score).length > 1}
					>
						<span>#{rows.findIndex((r) => r.score === score) + 1}</span>
						<span>{name}</span>
						<b>{score}</b>
					</li>
				))}
			</ol>
		</>
	)
}

function Example({ tip }: { tip: (typeof tips)[number] }) {
	return (
		<div className="thread">
			{[
				['Minh', tip.title],
				['Thảo', `${tip.body} ${tip.result}`],
			].map(([name, text]) => (
				<div key={name}>
					<span aria-hidden="true">{name[0]}</span>
					<div>
						<strong>{name}</strong>
						<p>{text}</p>
					</div>
				</div>
			))}
		</div>
	)
}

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
				<Button
					variant="platform"
					type="button"
					onClick={() => query.refetch()}
				>
					Thử lại
				</Button>
			</p>
		)
	const items: { id?: string; title: string; body: string }[] = posts?.length
		? posts
		: tips
	return (
		<PreviewCarousel
			title={posts?.length ? 'Bài viết mới' : 'Trao đổi minh họa'}
			nextLabel="Nội dung tiếp theo"
			slides={items.map((item, i) => ({
				id: item.id ?? item.title,
				content: !posts?.length ? (
					<Example tip={tips[i]} />
				) : (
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
						{item.id === '9290' && (
							<img
								className="story-photo"
								src="/humg/HUMG-2026-doi-tuyen.webp"
								alt="Đội tuyển Olympic Toán HUMG tại Quy Nhơn năm 2026"
							/>
						)}
						<p>
							{item.id === '9290'
								? 'Đội tuyển HUMG giành năm giải tại Olympic Toán sinh viên toàn quốc ở Quy Nhơn.'
								: item.title}
						</p>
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
	['Làm thử một câu', PracticeExample, '/practice', 'Ôn luyện', 'alpine'],
	[
		'Olympic Toán sinh viên 2027',
		Competition,
		'/contests',
		'Lịch thi',
		'valley',
	],
	[
		'Dẫn đầu theo môn',
		Ranking,
		'/honors/ranking',
		'Bảng xếp hạng',
		'reflection',
	],
	['Cùng giải toán', Community, '/home', 'Đến bảng tin', 'boats'],
	['Vinh danh', Awards, '/honors', 'Xem vinh danh', 'cabin'],
] as const

export function FeatureExplorer() {
	return (
		<section id="kham-pha" aria-label="Khám phá tính năng">
			{chapters.map(([title, Preview, to, action, scene]) => (
				<section
					key={to}
					id={to.slice(1).replace('/', '-')}
					className="chapter"
					aria-label={title}
				>
					<Landscape scene={scene} />
					<div className="measure">
						<h2>{title}</h2>
						<div className="sample">
							<Preview />
						</div>
						<Button asChild variant="platform">
							<Link className="destination" to={to}>
								{action}
								<ArrowRight />
							</Link>
						</Button>
					</div>
				</section>
			))}
		</section>
	)
}
