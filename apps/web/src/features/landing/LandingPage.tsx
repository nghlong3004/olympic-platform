import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { FeatureExplorer } from './FeatureExplorer'
import { Trail } from './JourneyMap'
import { Sky } from './Sky'
import { Summit, Valley } from './Summit'

const questions = [
	{
		title: 'Chưa có tài khoản, mình làm được gì?',
		answer:
			'Bạn có thể đọc bảng tin, xem bộ đề, lịch thi và thành tích. Để làm bài luyện hoặc đăng ký thi, bạn cần đăng nhập.',
	},
	{
		title: 'Đăng ký dự thi thế nào?',
		answer:
			'Đăng nhập bằng tài khoản sinh viên, mở mục Cuộc thi và chọn kỳ thi đang nhận đăng ký. Kiểm tra điều kiện dự thi, chọn “Đăng ký” rồi xác nhận thể lệ.',
	},
	{
		title: 'Khi nào mình xem được điểm thi?',
		answer:
			'Bạn có thể xem biên nhận ngay sau khi nộp bài. Khi ban tổ chức công bố điểm, mở lại kỳ thi và chọn “Xem kết quả”.',
	},
]

function Introduction() {
	return (
		<section className="landing-hero">
			<Summit />
			<div className="landing-inner">
				<h1>
					Chinh phục kỳ thi
					<br />
					Olympic sinh viên
				</h1>
				<p>
					Ôn luyện theo chuyên đề, thi thử và theo dõi thành tích cùng sinh viên
					Trường Đại học Mỏ – Địa chất.
				</p>
				<div className="landing-actions">
					<Link className="landing-cta" to="/register">
						Tạo tài khoản <ArrowRight />
					</Link>
					<a href="#kham-pha">
						Khám phá <ArrowDown />
					</a>
				</div>
			</div>
		</section>
	)
}

function Finish() {
	return (
		<section id="dang-ky" className="trail-chapter landing-finish">
			<div className="landing-inner">
				<h2>Sẵn sàng thử sức?</h2>
				<p>
					Tạo tài khoản để lưu tiến độ ôn luyện và đăng ký kỳ thi đầu tiên của
					bạn.
				</p>
				<Link className="landing-cta" to="/register">
					Đăng ký ngay <ArrowRight />
				</Link>
			</div>
		</section>
	)
}

function Questions() {
	return (
		<section id="hoi-dap" className="trail-chapter landing-faq">
			<div className="landing-inner">
				<h2>Câu hỏi thường gặp</h2>
				<div>
					{questions.map(({ title, answer }) => (
						<details key={title}>
							<summary>
								{title}
								<Plus />
							</summary>
							<p>{answer}</p>
						</details>
					))}
				</div>
			</div>
		</section>
	)
}

export function LandingPage() {
	return (
		<div className="landing">
			<Sky />
			<Valley />
			<Introduction />
			<Trail />
			<div className="landing-journey">
				<FeatureExplorer />
				<Questions />
				<Finish />
			</div>
			<footer className="landing-footer">
				<div className="landing-inner">
					<div>
						<a href="https://humg.edu.vn/">
							Trường Đại học Mỏ – Địa chất <ArrowUpRight />
						</a>
						<p>18 Phố Viên, Đông Ngạc, Hà Nội</p>
					</div>
					<Link to="/home">
						Mở bảng tin <ArrowRight />
					</Link>
					<Link to="/login">
						Đăng nhập <ArrowRight />
					</Link>
				</div>
			</footer>
		</div>
	)
}
