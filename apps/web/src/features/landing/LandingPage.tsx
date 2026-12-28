import { Link } from '@tanstack/react-router'
import {
	ArrowRight,
	ArrowUpRight,
	BookOpen,
	CalendarDays,
	ChevronLeft,
	ChevronRight,
	LogIn,
	Medal,
	Trophy,
	UserPlus,
} from 'lucide-react'
import { useState } from 'react'
import './landing.css'

const paths = [
	{
		to: '/practice',
		icon: BookOpen,
		label: 'Ôn luyện',
		action: 'Bắt đầu ôn luyện',
		name: 'Ôn theo chuyên đề',
		detail:
			'Chọn bộ đề, kiểm tra từng đáp án và xem lại lời giải khi gặp câu khó.',
	},
	{
		to: '/contests',
		icon: CalendarDays,
		label: 'Cuộc thi',
		action: 'Xem lịch thi',
		name: 'Tham gia kỳ thi',
		detail:
			'Xem lịch, đăng ký và làm bài trong thời gian quy định. Theo dõi kết quả sau khi công bố.',
	},
	{
		to: '/honors',
		icon: Trophy,
		label: 'Vinh danh',
		action: 'Xem vinh danh',
		name: 'Khám phá thành tích',
		detail:
			'Gặp những sinh viên và đội tuyển đạt giải, tìm các bộ đề họ chia sẻ.',
	},
] as const

function PracticeDemo() {
	const [answer, select] = useState<number>()
	return (
		<div className="demo-sheet">
			<small>Đại số · Câu hỏi mẫu</small>
			<h3>Phương trình x² − 5x + 6 = 0 có tập nghiệm nào?</h3>
			{['{1, 6}', '{2, 3}', '{−2, −3}'].map((value, index) => (
				<button
					key={value}
					type="button"
					aria-pressed={answer === index}
					onClick={() => select(index)}
				>
					{String.fromCharCode(65 + index)}. {value}
				</button>
			))}
			<p role="status">
				{answer === undefined
					? 'Chọn một đáp án để thử.'
					: answer === 1
						? 'Chính xác! (x − 2)(x − 3) = 0.'
						: 'Thử lại nhé. Tổng hai nghiệm bằng 5.'}
			</p>
		</div>
	)
}

function Showcase() {
	const [active, setActive] = useState(0)
	const item = paths[active]
	const step = (direction: number) =>
		setActive((i) => (i + direction + paths.length) % paths.length)
	return (
		<section className="showcase" aria-label="Khám phá tính năng">
			<div className="demo-controls" data-active={active}>
				<button
					type="button"
					aria-label="Tính năng trước"
					onClick={() => step(-1)}
				>
					<ChevronLeft />
				</button>
				{paths.map(({ label, icon: Icon }, i) => (
					<button
						key={label}
						type="button"
						aria-label={label}
						title={label}
						aria-pressed={active === i}
						onClick={() => setActive(i)}
					>
						<Icon />
					</button>
				))}
				<button
					type="button"
					aria-label="Tính năng tiếp theo"
					onClick={() => step(1)}
				>
					<ChevronRight />
				</button>
			</div>
			<div className="demo-panel">
				<div className="demo-copy" key={item.to}>
					<strong>
						<item.icon />
						{item.label}
					</strong>
					<h2 aria-live="polite">{item.name}</h2>
					<p>{item.detail}</p>
					<Link to={item.to}>
						{item.action}
						<ArrowRight aria-hidden="true" />
					</Link>
				</div>
				{active === 0 ? (
					<PracticeDemo />
				) : (
					<div className="demo-sheet" key={item.label}>
						<small>
							{active === 1 ? 'Lịch thi minh họa' : 'Thành tích minh họa'}
						</small>
						{['Đại số', 'Giải tích', 'Tiếng Anh'].map((subject, i) => (
							<div className="demo-row" key={subject}>
								{active === 1 ? <CalendarDays /> : <Medal />}
								{subject}
								<span>
									{
										(active === 1
											? ['08:00', '10:00', '14:00']
											: ['Giải Nhất', 'Giải Nhì', 'Giải Ba'])[i]
									}
								</span>
							</div>
						))}
					</div>
				)}
			</div>
		</section>
	)
}

export function LandingPage() {
	return (
		<div className="landing">
			<div className="landing-hero">
				<section className="landing-copy">
					<h1>
						Chinh phục kỳ thi
						<br />
						Olympic sinh viên
					</h1>
					<p>
						Ôn luyện, thi thử và theo dõi thành tích cùng sinh viên Trường Đại
						học Mỏ – Địa chất.
					</p>
					<div className="landing-actions">
						<Link to="/register">
							<UserPlus aria-hidden="true" />
							Tạo tài khoản
						</Link>
						<Link to="/login">
							<LogIn aria-hidden="true" />
							Đăng nhập
						</Link>
					</div>
					<Link className="feed-link" to="/home">
						Mở bảng tin
					</Link>
				</section>
				<Showcase />
			</div>
			<section className="landing-inner landing-paths">
				<h2>Bạn muốn bắt đầu từ đâu?</h2>
				<div className="landing-options">
					{paths.map(({ to, label, icon: Icon }) => (
						<Link key={to} to={to}>
							<Icon />
							<h3>
								{label} <ArrowUpRight aria-hidden="true" />
							</h3>
						</Link>
					))}
				</div>
			</section>
			<footer className="landing-inner landing-footer">
				<a href="https://humg.edu.vn/">
					Trường Đại học Mỏ – Địa chất{' '}
					<ArrowUpRight aria-hidden="true" className="icon-nav" />
				</a>
				<span>18 Phố Viên, Đông Ngạc, Hà Nội</span>
			</footer>
		</div>
	)
}
