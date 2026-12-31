import { mathSamples } from './mathSamples.ts'
export { mathSamples, proceedings, type Sample } from './mathSamples.ts'

const algebra = mathSamples['Đại số tuyến tính']
const calculus = mathSamples['Giải tích']

export const guides = [
	{
		id: 'ma-tran',
		subject: 'ALG',
		topic: 'Ma trận',
		setId: 'catalog-v1-alg-01',
		title: 'Ma trận và định thức',
		goal: 'Tính định thức, nhận ra ma trận suy biến và tìm nghịch đảo.',
		formula: 'det A = ad − bc',
		method: [
			'Với ma trận có hai hàng (a, b) và (c, d), lấy tích đường chéo chính trừ tích đường chéo phụ. Dấu của định thức cho biết phép biến đổi có đảo hướng hay không.',
			'Đổi chỗ hai hàng làm định thức đổi dấu. Cộng vào một hàng bội của hàng khác giữ nguyên định thức. Nếu đưa được về dạng tam giác, hãy nhân các phần tử trên đường chéo chính.',
			'Ma trận vuông khả nghịch khi và chỉ khi định thức khác 0. Để kiểm tra nhanh một nghịch đảo dự đoán, nhân hai ma trận và so sánh với ma trận đơn vị.',
		],
		example: 'Ma trận A có hai hàng (3, 2) và (6, 5). A có nghịch đảo không?',
		steps: [
			'Trừ hai lần hàng thứ nhất khỏi hàng thứ hai. Hàng mới là (0, 1).',
			'Ma trận tam giác có định thức 3 × 1 = 3. Phép biến đổi vừa dùng giữ nguyên định thức.',
			'Vì det A = 3 ≠ 0, A có nghịch đảo. Kiểm tra trực tiếp cũng được 3 × 5 − 2 × 6 = 3.',
		],
		pitfall:
			'Nhân cả một hàng với k làm định thức nhân với k. Đừng quên hệ số này khi khử hàng.',
		questions: [algebra[0], algebra[2], algebra[4], algebra[7]],
	},
	{
		id: 'khong-gian',
		subject: 'ALG',
		topic: 'Hệ phương trình',
		setId: 'catalog-v1-alg-02',
		title: 'Hệ tuyến tính và không gian nghiệm',
		goal: 'Đọc số cột trụ, tìm ẩn tự do và liên hệ với hình học vectơ.',
		formula: 'dim ker A = n − rank A',
		method: [
			'Với n ẩn, viết hệ dưới dạng Ax = b. Khử từng cột để đưa ma trận mở rộng về dạng bậc thang. Một hàng 0 = c với c khác 0 báo hiệu hệ vô nghiệm.',
			'Đếm cột trụ trong ma trận hệ số để tìm hạng. Với hệ thuần nhất, mỗi ẩn tự do cho một tham số độc lập. Các nghiệm tạo thành một không gian vectơ.',
			'Điều kiện Av = λv với v khác 0 tương đương (A − λI)v = 0. Để tìm giá trị riêng, hãy tìm λ khiến hệ này có nghiệm khác 0.',
		],
		example:
			'Tìm số chiều và một cơ sở của tập nghiệm hệ x + y + z = 0 và y − z = 0.',
		steps: [
			'Từ phương trình thứ hai suy ra y = z. Thế vào phương trình thứ nhất được x = −2z.',
			'Đặt z = t. Mọi nghiệm đều có dạng t(−2, 1, 1) với t thực.',
			'Một cơ sở là {(−2, 1, 1)}. Hệ có 3 ẩn và 2 cột trụ nên số chiều bằng 3 − 2 = 1.',
		],
		pitfall:
			'Không lấy số phương trình thay cho hạng. Hai phương trình tỉ lệ chỉ tạo ra một điều kiện độc lập.',
		questions: [algebra[1], algebra[3], algebra[5], algebra[6]],
	},
	{
		id: 'gioi-han',
		subject: 'CAL',
		topic: 'Giới hạn',
		setId: 'catalog-v1-cal-01',
		title: 'Giới hạn và chuỗi số',
		goal: 'Xét tính liên tục, khử dạng vô định và rút gọn tổng từng phần.',
		formula: 'Sₙ = a₁ + ⋯ + aₙ',
		method: [
			'Muốn kiểm tra tính liên tục tại một điểm, so sánh giới hạn trái, giới hạn phải và giá trị hàm số. Cả ba phải tồn tại và bằng nhau.',
			'Khi thế trực tiếp được 0/0, thử phân tích nhân tử, nhân liên hợp hoặc dùng giới hạn cơ bản. Chỉ khử nhân tử trên lân cận mà nhân tử đó khác 0.',
			'Với chuỗi, hãy viết ra tổng n số hạng đầu. Nếu số hạng là hiệu hai biểu thức kế tiếp, các số hạng ở giữa triệt tiêu. Sau cùng mới cho n tiến ra vô hạn.',
		],
		example: 'Tìm tổng vô hạn 1/(1 × 2) + 1/(2 × 3) + 1/(3 × 4) + …',
		steps: [
			'Tách 1/[k(k + 1)] = 1/k − 1/(k + 1).',
			'Cộng từ k = 1 đến n. Các phân số ở giữa triệt tiêu, còn Sₙ = 1 − 1/(n + 1).',
			'Khi n tăng vô hạn, 1/(n + 1) tiến tới 0. Chuỗi hội tụ và tổng bằng 1.',
		],
		pitfall:
			'Số hạng tiến về 0 là điều kiện cần. Chuỗi điều hòa 1 + 1/2 + 1/3 + … vẫn phân kỳ.',
		questions: [calculus[1], calculus[2], calculus[5], calculus[6]],
	},
	{
		id: 'dao-ham',
		subject: 'CAL',
		topic: 'Đạo hàm và tích phân',
		setId: 'catalog-v1-cal-02',
		title: 'Đạo hàm và tích phân',
		goal: 'Tìm tiếp tuyến, xét cực trị và dùng đối xứng để tính tích phân.',
		formula: 'F′(x) = f(x)',
		method: [
			'Đạo hàm tại điểm tiếp xúc là hệ số góc của tiếp tuyến. Muốn tìm tiếp tuyến song song với một đường thẳng, giải phương trình đạo hàm bằng hệ số góc rồi kiểm tra hai đường phân biệt.',
			'Khi tìm cực trị tuyệt đối trên đoạn đóng, so sánh giá trị hàm tại hai đầu mút, các điểm có đạo hàm bằng 0 và các điểm trong đoạn mà đạo hàm không tồn tại.',
			'Nếu F là nguyên hàm của hàm liên tục f, tích phân từ a đến b bằng F(b) − F(a). Đổi biến t = a + b − x giúp ghép hai giá trị đối xứng qua trung điểm.',
		],
		example:
			'Với f(x) = x(2 − x) trên [0, 2], tìm giá trị lớn nhất và diện tích dưới đồ thị.',
		steps: [
			'Giải f′(x) = 2 − 2x = 0 được x = 1. Hai đầu mút cho giá trị 0, còn f(1) = 1.',
			'Vì f không âm trên đoạn, diện tích bằng tích phân của f. Chọn nguyên hàm F(x) = x² − x³/3.',
			'Diện tích bằng F(2) − F(0) = 4 − 8/3 = 4/3.',
		],
		pitfall:
			'Khi hàm đổi dấu, tích phân có thể triệt tiêu một phần. Muốn tính diện tích, hãy chia đoạn tại các điểm đổi dấu và tích phân giá trị tuyệt đối.',
		questions: [calculus[0], calculus[4], calculus[3], calculus[7]],
	},
]
export type Guide = (typeof guides)[number]
export function findGuide(id: string | null) {
	return guides.find((guide) => guide.id === id)
}
export function guidePath(guide: Guide, set?: string) {
	const params = new URLSearchParams({
		view: 'notes',
		subject: guide.subject,
		guide: guide.id,
	})
	if (set !== undefined) params.set('set', set)
	return '/practice?' + params
}
export const pdfPath = (guide: Guide, sheet = false) =>
	`/study/${guide.id}${sheet ? '-phieu' : ''}.pdf`
export { papers } from './papers.ts'
