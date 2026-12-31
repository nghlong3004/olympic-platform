// Short multiple-choice adaptations. The original papers are free-response.
type Warmup = {
	source: string
	page: 1 | 2
	formula: string
	question: string
	answers: [string, string, string]
	correct: 0 | 1 | 2
	hint: string
	solution: string
}
const tex = String.raw
export const warmups = {
	ALG: [
		{
			source: 'B.5a',
			page: 2,
			formula: tex`A=\{1,2,\ldots,n\},\quad n\ge 1`,
			question:
				'Có bao nhiêu tập con của A có số phần tử chẵn, kể cả tập rỗng?',
			answers: ['2ⁿ', '2ⁿ⁻¹', '2ⁿ − 1'],
			correct: 1,
			hint: 'Ghép mỗi tập con với tập thu được khi thêm hoặc bỏ phần tử 1.',
			solution:
				'Trong mỗi cặp có một tập chẵn và một tập lẻ. Vậy đúng một nửa trong 2ⁿ tập con thỏa mãn.',
		},
		{
			source: 'A.3b',
			page: 2,
			formula: tex`\varphi(q)=q(X^2+X)-q(X^2)`,
			question:
				'Với đa thức q(X) = X, giá trị riêng tương ứng của ánh xạ φ là bao nhiêu?',
			answers: ['1', '0', '2'],
			correct: 0,
			hint: 'Thay q(t) = t vào cả hai số hạng.',
			solution: 'Ta có φ(q) = X² + X − X² = X = 1 · q(X).',
		},
		{
			source: 'A.1b',
			page: 1,
			formula: tex`x_1+x_2=200,\quad x_1=40+x_3+x_4`,
			question:
				'Các lưu lượng đều không âm. Tối đa bao nhiêu xe đi từ A đến C mỗi phút theo tuyến x₃?',
			answers: ['100', '200', '160'],
			correct: 2,
			hint: 'Thay x₁ vào phương trình đầu rồi dùng x₂, x₄ ≥ 0.',
			solution:
				'x₃ = 160 − x₂ − x₄ ≤ 160. Khi x₂ = x₄ = 0 và x₁ = 200, ta đạt 160.',
		},
		{
			source: 'A.5a',
			page: 2,
			formula: tex`\sigma^2=\mathrm{id},\quad |A|=2025`,
			question:
				'Một hoán vị σ của A như trên có ít nhất bao nhiêu điểm bất động?',
			answers: ['0', '1', '2'],
			correct: 1,
			hint: 'Mỗi phần tử không cố định phải ghép đôi với ảnh của nó.',
			solution:
				'2025 là số lẻ. Có thể ghép 2024 phần tử thành 1012 cặp và giữ nguyên phần tử cuối.',
		},
		{
			source: 'B.4a',
			page: 2,
			formula: tex`AB-BA=\begin{pmatrix}0&x\\-x&0\end{pmatrix}`,
			question:
				'Với x thực, khi nào có số nguyên dương n để (AB − BA)ⁿ là ma trận đơn vị?',
			answers: ['x = 0', 'x = ±2', 'x = ±1'],
			correct: 2,
			hint: 'Tính bình phương của ma trận rồi xét các lũy thừa chẵn.',
			solution:
				'Bình phương bằng −x²I. Lũy thừa lẻ có đường chéo bằng 0, còn lũy thừa chẵn chỉ có thể bằng I khi |x| = 1. Khi đó n = 4 thỏa mãn.',
		},
		{
			source: 'B.3a',
			page: 2,
			formula: tex`q(X^2+X)-q(X^2)=\lambda q(X)`,
			question: 'Nếu q là đa thức hằng khác 0 thì λ bằng bao nhiêu?',
			answers: ['−1', '0', '1'],
			correct: 1,
			hint: 'Hai giá trị của đa thức hằng luôn bằng nhau.',
			solution:
				'Vế trái bằng 0. Chia cả hai vế cho hằng số khác 0 ta được λ = 0.',
		},
		{
			source: 'B.2c',
			page: 2,
			formula: tex`A=\begin{pmatrix}1&2&2\\2&1&2\\2&2&1\end{pmatrix}`,
			question: 'Ma trận A có định thức bằng bao nhiêu?',
			answers: ['5', '−5', '4'],
			correct: 0,
			hint: 'Cộng cột thứ hai và thứ ba vào cột thứ nhất.',
			solution:
				'Cột đầu trở thành (5, 5, 5). Trừ hàng đầu khỏi hai hàng sau, ta được định thức 5 × (−1) × (−1) = 5.',
		},
		{
			source: 'A.4b1',
			page: 2,
			formula: tex`C=AB-BA,\quad A,B\in M_2(\mathbb R)`,
			question: 'Vết của ma trận C luôn bằng bao nhiêu?',
			answers: ['1', '2', '0'],
			correct: 2,
			hint: 'So sánh tổng các phần tử trên đường chéo của AB và BA.',
			solution: 'Vì tr(AB) = tr(BA), lấy hiệu hai vết cho tr(C) = 0.',
		},
	],
	CAL: [
		{
			source: 'A.2a',
			page: 1,
			formula: tex`xe^{-x}=\lambda,\quad 0<\lambda<\frac1e`,
			question: 'Phương trình có bao nhiêu nghiệm thực phân biệt?',
			answers: ['0', '1', '2'],
			correct: 2,
			hint: 'Xét dấu của đạo hàm (1 − x)e⁻ˣ ở hai phía của x = 1.',
			solution:
				'Hàm tăng từ 0 đến 1/e trên [0, 1], rồi giảm về 0. Có một nghiệm trên mỗi nhánh và không có nghiệm âm.',
		},
		{
			source: 'B.2b',
			page: 1,
			formula: tex`x_ne^{-x_n}=\frac1n,\quad 0<x_n<1`,
			question:
				'Khi n tiến tới vô cùng, giới hạn của n²(xₙ − 1/n) bằng bao nhiêu?',
			answers: ['1', '0', '1/2'],
			correct: 0,
			hint: 'Dùng nxₙ = exp(xₙ) và giới hạn của (eᵗ − 1)/t tại 0.',
			solution:
				'xₙ ≤ e/n nên xₙ → 0. Ta có nxₙ → 1 và n²(xₙ − 1/n) = nxₙ · (exp(xₙ) − 1)/xₙ → 1.',
		},
		{
			source: 'B.3b',
			page: 1,
			formula: tex`y=a\cosh(x/a),\quad a>0`,
			question:
				'Hai đầu cáp ở x = ±50. Độ võng bằng độ cao đầu cáp trừ đi bao nhiêu?',
			answers: ['0', 'a', '50'],
			correct: 1,
			hint: 'Điểm thấp nhất của đường dây nằm ở x = 0.',
			solution:
				'Vì cosh(0) = 1, điểm thấp nhất có độ cao a. Độ võng bằng a cosh(50/a) − a.',
		},
		{
			source: 'B.1a',
			page: 1,
			formula: tex`a_n=\prod_{k=1}^{n}\left(1+\frac1k\right)^{1/(k+1)}`,
			question:
				'Dùng ln(1 + t) < t với t > 0, ta được cận trên nào cho ln(aₙ)?',
			answers: ['0', '−1', '1'],
			correct: 2,
			hint: 'Lấy logarit để biến tích thành tổng rồi tách 1/[k(k + 1)].',
			solution:
				'Tổng các cận trên 1/k − 1/(k + 1) bằng 1 − 1/(n + 1), nhỏ hơn 1.',
		},
		{
			source: 'A.5a',
			page: 2,
			formula: tex`g(t)=\int_0^1 u(x)\sin(tx)\,dx`,
			question: 'Với u liên tục trên [0, 1], g(0) luôn bằng bao nhiêu?',
			answers: ['0', '1', '−1'],
			correct: 0,
			hint: 'Thay t = 0 vào biểu thức dưới dấu tích phân.',
			solution: 'Vì sin(0) = 0 nên hàm dưới dấu tích phân bằng 0 trên cả đoạn.',
		},
		{
			source: 'B.4c',
			page: 2,
			formula: tex`O(0,0),\ P(2025,1),\ Q(2026,0)`,
			question:
				'Diện tích tam giác OPQ dùng để chặn dưới diện tích dưới đồ thị là bao nhiêu?',
			answers: ['2025', '1013', '2026'],
			correct: 1,
			hint: 'Lấy OQ làm đáy và đọc chiều cao từ tung độ của P.',
			solution:
				'Đáy dài 2026, chiều cao bằng 1. Diện tích là 2026 × 1/2 = 1013.',
		},
		{
			source: 'B.5a',
			page: 2,
			formula: tex`f(t)=\int_0^1 \cos(tx)\,dx`,
			question:
				'Trong trường hợp u(x) = 1, đạo hàm bậc hai f″(0) bằng bao nhiêu?',
			answers: ['1/3', '0', '−1/3'],
			correct: 2,
			hint: 'Lấy đạo hàm hai lần theo t dưới dấu tích phân.',
			solution:
				'Đạo hàm bậc hai của cos(tx) theo t là −x²cos(tx). Tại t = 0, tích phân của −x² từ 0 đến 1 bằng −1/3.',
		},
		{
			source: 'A.2b',
			page: 1,
			formula: tex`x_ne^{-x_n}=\frac1n,\quad 0<x_n<1`,
			question:
				'Giới hạn của n³(xₙ − 1/n − 1/n²) khi n tiến tới vô cùng bằng bao nhiêu?',
			answers: ['3/2', '1', '1/2'],
			correct: 0,
			hint: 'Đặt t = 1/n. Khai triển xₙ = t exp(xₙ) đến bậc ba theo t.',
			solution:
				'Từ xₙ = O(t), thay lặp vào t(1 + xₙ + xₙ²/2 + O(xₙ³)) được xₙ = t + t² + 3t³/2 + O(t⁴).',
		},
	],
} satisfies Record<string, Warmup[]>
