import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import {
	ArrowDown,
	ArrowUp,
	ArrowRight,
	ArrowUpRight,
	Plus,
} from 'lucide-react'
import { FeatureExplorer } from './FeatureExplorer'
import { GlareHover } from './GlareHover'
import { Sky } from './Sky'
import { Landscape } from './Landscape'

const questions = [
	{
		title: 'Khách xem được gì?',
		answer:
			'Bạn có thể đọc bảng tin, xem bộ đề, lịch thi và thành tích. Để làm bài luyện hoặc đăng ký thi, bạn cần đăng nhập.',
	},
	{
		title: 'Đăng ký dự thi thế nào?',
		answer:
			'Đăng nhập bằng tài khoản sinh viên, mở mục Cuộc thi và chọn kỳ thi đang nhận đăng ký. Kiểm tra điều kiện dự thi, chọn “Đăng ký” rồi xác nhận thể lệ.',
	},
	{
		title: 'Khi nào có điểm thi?',
		answer:
			'Bạn có thể xem biên nhận ngay sau khi nộp bài. Khi ban tổ chức công bố điểm, mở lại kỳ thi và chọn “Xem kết quả”.',
	},
	{
		title: 'Cách tạo tài khoản?',
		answer:
			'Dùng tài khoản Google hoặc đăng ký bằng email. Nếu chọn email, hãy nhập mã xác thực được gửi đến hộp thư của bạn.',
	},
	{
		title: 'Luyện lại câu sai thế nào?',
		answer:
			'Mở bộ đề trong mục Ôn luyện, chọn câu cần luyện và thử giải lại trước khi đối chiếu với lời giải.',
	},
	{
		title: 'Cần giữ kín thông tin gì?',
		answer:
			'Khách có thể đọc bảng tin. Bạn nên kiểm tra nội dung trước khi đăng và giữ kín mật khẩu, mã xác thực cùng thông tin liên hệ cá nhân.',
	},
]

function Introduction() {
	return (
		<section className="landing-hero">
			<div className="landing-summit" aria-hidden="true">
				<Landscape scene="summit" />
			</div>
			<div className="landing-inner">
				<h1>
					<span className="summit-kicker">Chinh phục kỳ thi</span>{' '}
					<span className="summit-title">Olympic</span> <em>sinh viên</em>
				</h1>
				<p>Luyện đề và thi thử cùng sinh viên Trường Đại học Mỏ – Địa chất.</p>
				<div className="landing-actions">
					<Button asChild variant="platform">
						<a className="landing-cta" href="#kham-pha">
							<GlareHover />
							Làm thử một câu <ArrowDown />
						</a>
					</Button>
					<Button asChild variant="platform">
						<Link to="/register">
							<GlareHover />
							Tạo tài khoản <ArrowRight />
						</Link>
					</Button>
				</div>
			</div>
		</section>
	)
}

function Finish() {
	return (
		<section id="dang-ky" className="closing">
			<Landscape scene="stars" />
			<h2>Luyện đề và đăng ký dự thi</h2>
			<div className="landing-actions">
				<Button asChild variant="platform">
					<Link className="landing-cta" to="/register">
						<GlareHover />
						Tạo tài khoản <ArrowRight />
					</Link>
				</Button>
				<Button asChild variant="platform">
					<Link to="/contests">Xem lịch thi</Link>
				</Button>
			</div>
		</section>
	)
}

function Questions() {
	const groups = [
		['Tài khoản', [0, 3, 5]],
		['Ôn luyện và thi', [4, 1, 2]],
	] as const
	return (
		<section id="hoi-dap" className="questions">
			<Landscape scene="ridge" />

			<div className="measure">
				<h2>Câu hỏi thường gặp</h2>
				<div className="groups">
					{groups.map(([label, ids]) => (
						<section key={label}>
							<h3>{label}</h3>
							<Accordion type="single" collapsible>
								{ids.map((i) => (
									<AccordionItem
										value={questions[i].title}
										key={questions[i].title}
									>
										<AccordionTrigger>
											{questions[i].title}
											<Plus />
										</AccordionTrigger>
										<AccordionContent>
											<p>{questions[i].answer}</p>
										</AccordionContent>
									</AccordionItem>
								))}
							</Accordion>
						</section>
					))}
				</div>
			</div>
		</section>
	)
}

export function LandingPage() {
	return (
		<div className="landing" id="dau-trang">
			<Sky />
			<Introduction />
			<div className="landing-journey">
				<FeatureExplorer />
				<Questions />
				<Finish />
			</div>
			<footer className="base-links">
				<div className="measure">
					<div className="institution">
						<h3 className="foot-brand">
							<img src="/mark.svg" width="48" height="48" alt="" />
							HUMG Olympic
						</h3>
						<a href="https://humg.edu.vn/">
							Trường Đại học Mỏ – Địa chất <ArrowUpRight />
						</a>
						<p>18 Phố Viên, Đông Ngạc, Hà Nội</p>
						<Link to="/humg">Tin HUMG</Link>
					</div>
					<div>
						<h3>Khám phá</h3>
						<Link to="/home">Bảng tin</Link>
						<Link to="/practice">Thư viện bộ đề</Link>
						<Link from="/" href="/practice?view=notes">
							Tài liệu ôn tập
						</Link>
						<Link to="/teams">Đội tuyển</Link>
					</div>
					<div>
						<h3>Hỗ trợ</h3>
						<Link to="/login">Đăng nhập</Link>
						<Link to="/forgot-password">Quên mật khẩu</Link>
						<a href="#hoi-dap">Hỏi đáp</a>
					</div>
				</div>
				<div className="measure legal">
					<small>© HUMG Olympic</small>
					<a href="#dau-trang">
						Về đầu trang <ArrowUp />
					</a>
				</div>
			</footer>
		</div>
	)
}
