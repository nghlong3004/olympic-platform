import { Link } from '@tanstack/react-router'
import {
	ArrowDown,
	ArrowUp,
	ArrowRight,
	ArrowUpRight,
	Plus,
} from 'lucide-react'
import { FeatureExplorer } from './FeatureExplorer'
import { Sky } from './Sky'
import { Journey } from './Journey'
import { Summit } from './Summit'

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
	{
		title: 'Tạo tài khoản cần những gì?',
		answer:
			'Dùng tài khoản Google hoặc đăng ký bằng email. Nếu chọn email, hãy nhập mã xác thực được gửi đến hộp thư của bạn.',
	},
	{
		title: 'Làm sao để luyện lại câu sai?',
		answer:
			'Mở bộ đề trong mục Ôn luyện, chọn câu cần luyện và thử giải lại trước khi đối chiếu với lời giải.',
	},
	{
		title: 'Thông tin nào mình nên giữ riêng tư?',
		answer:
			'Khách có thể đọc bảng tin. Bạn nên kiểm tra nội dung trước khi đăng và giữ kín mật khẩu, mã xác thực cùng thông tin liên hệ cá nhân.',
	},
]

function Introduction() {
	return (
		<section className="landing-hero">
			<Summit />
			<div className="landing-inner">
				<div className="hero-kicker">
					<span />
					Trường Đại học Mỏ – Địa chất
				</div>
				<h1>
					Chinh phục kỳ thi
					<br />
					<span>Olympic sinh viên</span>
				</h1>
				<p>
					Luyện đề theo môn, tham gia các kỳ thi và chia sẻ cách giải cùng cộng
					đồng HUMG.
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
		<section
			tabIndex={-1}
			id="dang-ky"
			className="trail-chapter landing-finish"
		>
			<div className="landing-inner">
				<h2>Bắt đầu từ hôm nay</h2>
				<ol className="start-steps">
					<li>Đăng ký bằng email hoặc Google.</li>
					<li>Chọn môn và làm bộ đề đầu tiên.</li>
					<li>Theo dõi tiến bộ và đăng ký thi.</li>
				</ol>
				<div className="landing-actions">
					<Link className="landing-cta" to="/register">
						Đăng ký ngay <ArrowRight />
					</Link>
					<Link to="/contests">
						Lịch thi chính thức <ArrowRight />
					</Link>
				</div>
			</div>
		</section>
	)
}

function Questions() {
	return (
		<section tabIndex={-1} id="hoi-dap" className="trail-chapter landing-faq">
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
		<div className="landing" id="dau-trang" tabIndex={-1}>
			<Sky />
			<Journey />
			<Introduction />
			<div className="landing-journey">
				<FeatureExplorer />
				<Questions />
				<Finish />
			</div>
			<footer className="landing-footer">
				<div className="landing-inner">
					<div>
						<h3 className="foot-brand">
							<img src="/mark.svg" width="28" height="28" alt="" />
							HUMG Olympic
						</h3>
						<a href="https://humg.edu.vn/">
							Trường Đại học Mỏ – Địa chất <ArrowUpRight />
						</a>
						<p>18 Phố Viên, Đông Ngạc, Hà Nội</p>
					</div>
					<div>
						<h3>Khám phá</h3>
						<Link to="/practice">Thư viện bộ đề</Link>
						<Link to="/teams">Đội tuyển</Link>
						<Link to="/humg">Tin Olympic HUMG</Link>
						<Link to="/home">
							Mở bảng tin <ArrowRight />
						</Link>
					</div>
					<div>
						<h3>Hỗ trợ</h3>
						<a href="#hoi-dap">Câu hỏi thường gặp</a>
						<Link to="/forgot-password">Quên mật khẩu</Link>
						<Link to="/login">
							Đăng nhập <ArrowRight />
						</Link>
					</div>
				</div>
				<div className="landing-inner foot-base">
					<small>© HUMG Olympic</small>
					<a href="#dau-trang">
						Về đầu trang <ArrowUp />
					</a>
				</div>
			</footer>
		</div>
	)
}
