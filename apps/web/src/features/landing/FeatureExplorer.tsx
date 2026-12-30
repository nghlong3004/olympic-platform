import { Link } from '@tanstack/react-router'
import {
	ArrowRight,
	BookOpen,
	CalendarDays,
	Check,
	ChevronLeft,
	ChevronRight,
	Lightbulb,
	Medal,
	Trophy,
} from 'lucide-react'
import { useState } from 'react'

const features = [
	{
		to: '/practice',
		icon: BookOpen,
		label: 'Ôn luyện',
		action: 'Bắt đầu ôn luyện',
		name: 'Ôn theo chuyên đề',
		detail:
			'Thử giải một câu Đại số ngay tại đây. Chọn đáp án để nhận gợi ý hoặc xem lời giải.',
	},
	{
		to: '/contests',
		icon: CalendarDays,
		label: 'Cuộc thi',
		action: 'Xem lịch thi',
		name: 'Lên lịch dự thi',
		detail:
			'Xem thời gian mở đề, hạn đăng ký và điều kiện dự thi trước khi chọn kỳ thi phù hợp.',
	},
	{
		to: '/honors',
		icon: Trophy,
		label: 'Vinh danh',
		action: 'Xem vinh danh',
		name: 'Gặp gỡ đội tuyển',
		detail:
			'Xem thành tích của sinh viên và đội tuyển theo từng môn, tìm hiểu những bộ đề họ chia sẻ.',
	},
] as const

const examples = [
	{ subject: 'Đại số', time: '08:00', award: 'Giải Nhất' },
	{ subject: 'Giải tích', time: '10:00', award: 'Giải Nhì' },
	{ subject: 'Tiếng Anh', time: '14:00', award: 'Giải Ba' },
]

function PracticeExample({
	answer,
	onAnswer,
}: {
	answer: number | undefined
	onAnswer: (index: number) => void
}) {
	const correct = answer === 1
	return (
		<>
			<strong>
				<BookOpen /> Đại số · Câu hỏi mẫu
			</strong>
			<p className="example-prompt">
				Phương trình x² − 5x + 6 = 0 có tập nghiệm nào?
			</p>
			<div className="example-options">
				{['{1, 6}', '{2, 3}', '{−2, −3}'].map((value, index) => (
					<button
						key={value}
						type="button"
						aria-pressed={answer === index}
						onClick={() => onAnswer(index)}
					>
						<span>{String.fromCharCode(65 + index)}.</span> {value}
					</button>
				))}
			</div>
			<p role="status" data-correct={correct}>
				{answer === undefined ? (
					'Chọn một đáp án để kiểm tra.'
				) : correct ? (
					<>
						<Check /> Chính xác! (x − 2)(x − 3) = 0.
					</>
				) : (
					<>
						<Lightbulb /> Thử lại nhé. Tổng hai nghiệm bằng 5.
					</>
				)}
			</p>
		</>
	)
}

function ExampleList({ schedule }: { schedule: boolean }) {
	const Icon = schedule ? CalendarDays : Medal
	return (
		<>
			<strong>
				<Icon /> {schedule ? 'Lịch thi minh họa' : 'Thành tích minh họa'}
			</strong>
			<ul>
				{examples.map(({ subject, time, award }) => (
					<li key={subject}>
						{subject}
						<b>{schedule ? time : award}</b>
					</li>
				))}
			</ul>
		</>
	)
}

export function FeatureExplorer() {
	const [active, setActive] = useState(0)
	const [answer, setAnswer] = useState<number>()
	const item = features[active]
	const step = (direction: number) =>
		setActive((i) => (i + direction + features.length) % features.length)

	return (
		<section
			className="landing-explorer"
			id="kham-pha"
			aria-label="Khám phá tính năng"
		>
			<div className="landing-inner">
				<div className="feature-copy">
					<div className="feature-choices">
						{features.map(({ label, icon: Icon }, index) => (
							<button
								key={label}
								type="button"
								aria-pressed={active === index}
								onClick={() => setActive(index)}
							>
								<Icon />
								{label}
							</button>
						))}
					</div>
					<h2 aria-live="polite">{item.name}</h2>
					<p>{item.detail}</p>
					<div className="feature-actions">
						<Link to={item.to}>
							{item.action}
							<ArrowRight />
						</Link>
						<button
							type="button"
							aria-label="Tính năng trước"
							onClick={() => step(-1)}
						>
							<ChevronLeft />
						</button>
						<button
							type="button"
							aria-label="Tính năng tiếp theo"
							onClick={() => step(1)}
						>
							<ChevronRight />
						</button>
					</div>
				</div>
				<div className="feature-example" data-ui="">
					{item.to === '/practice' ? (
						<PracticeExample answer={answer} onAnswer={setAnswer} />
					) : (
						<ExampleList schedule={item.to === '/contests'} />
					)}
				</div>
			</div>
		</section>
	)
}
