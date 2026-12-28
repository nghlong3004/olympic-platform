import { Link } from '@tanstack/react-router'
import {
	ArrowRight,
	ArrowUpRight,
	CalendarDays,
	GraduationCap,
} from 'lucide-react'
import campus from './campus.svg'
import './landing.css'

const paths = [
	{
		to: '/practice',
		name: 'Ôn theo chuyên đề',
		detail:
			'Chọn bộ đề, kiểm tra từng đáp án và xem lại lời giải khi gặp câu khó.',
	},
	{
		to: '/contests',
		name: 'Tham gia kỳ thi',
		detail:
			'Xem lịch, đăng ký và làm bài trong thời gian quy định. Theo dõi kết quả sau khi công bố.',
	},
	{
		to: '/honors',
		name: 'Khám phá thành tích',
		detail:
			'Gặp những sinh viên và đội tuyển đạt giải, tìm các bộ đề họ chia sẻ.',
	},
] as const

export function LandingPage() {
	return (
		<div className="landing">
			<section className="landing-hero">
				<div className="landing-inner">
					<div className="landing-copy">
						<p className="landing-kicker">
							<GraduationCap aria-hidden="true" /> Trường Đại học Mỏ – Địa chất
						</p>
						<h1>
							Chinh phục kỳ thi
							<br />
							Olympic sinh viên
						</h1>
						<p className="landing-intro">
							Ôn Đại số, Giải tích và Tiếng Anh cùng sinh viên HUMG. Luyện theo
							chuyên đề, thi thử có tính giờ và trao đổi lời giải.
						</p>
						<div className="landing-actions">
							<Link to="/practice" className="landing-start">
								Bắt đầu ôn luyện{' '}
								<ArrowRight aria-hidden="true" className="icon-default" />
							</Link>
							<Link to="/contests">
								<CalendarDays aria-hidden="true" className="icon-default" /> Xem
								lịch thi
							</Link>
						</div>
					</div>
					<img
						src={campus}
						alt=""
						fetchPriority="high"
						className="landing-campus"
					/>
				</div>
			</section>
			<section className="landing-inner landing-paths">
				<h2>Bạn muốn bắt đầu từ đâu?</h2>
				<div className="landing-options">
					{paths.map(({ to, name, detail }, index) => (
						<Link key={to} to={to}>
							<span aria-hidden="true">0{index + 1}</span>
							<h3>
								{name} <ArrowUpRight aria-hidden="true" className="icon-nav" />
							</h3>
							<p>{detail}</p>
						</Link>
					))}
				</div>
			</section>
			<section className="landing-community">
				<div className="landing-inner">
					<div>
						<h2>Học cùng cộng đồng HUMG</h2>
						<p>
							Đọc bài của các đội tuyển, trao đổi lời giải và lưu bộ đề để luyện
							tiếp.
						</p>
					</div>
					<div className="landing-actions">
						<Link to="/register" className="landing-start">
							Tạo tài khoản{' '}
							<ArrowRight aria-hidden="true" className="icon-default" />
						</Link>
						<Link to="/home">Mở bảng tin</Link>
					</div>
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
