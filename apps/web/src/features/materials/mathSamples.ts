// Page numbers refer to PDF pages, including the cover. These are original short
// exercises based on the cited problems, not official multiple-choice papers.
export const proceedings =
	'https://www.vms.org.vn/storage/attachments/OTSH2024_Ky_yeu_1741825181.pdf'

export type Sample = {
	question: string
	answers: [string, string, string]
	correct: 0 | 1 | 2
	hint: string
	solution: string
	page: number
	source: string
}

export const mathSamples = {
	'Đại số tuyến tính': [
		{
			question:
				'Ma trận có hai hàng (0, 2) và (1, 0). Định thức bằng bao nhiêu?',
			answers: ['2', '−2', '0'],
			correct: 1,
			hint: 'Lấy tích đường chéo chính trừ tích đường chéo phụ.',
			solution: 'Định thức bằng 0 × 0 − 2 × 1 = −2.',
			page: 19,
			source: 'Bảng B, bài 2',
		},
		{
			question:
				'Ma trận A có 4 cột và hạng 3. Không gian nghiệm của Ax = 0 có số chiều bằng bao nhiêu?',
			answers: ['1', '3', '4'],
			correct: 0,
			hint: 'Số chiều cần tìm bằng số ẩn trừ số cột trụ.',
			solution: 'Theo định lý hạng và số chiều hạt nhân, ta được 4 − 3 = 1.',
			page: 17,
			source: 'Bảng A, bài 1c',
		},
		{
			question:
				'Nếu tổng các phần tử trên mỗi hàng của ma trận vuông A đều bằng 0 thì det(A) bằng bao nhiêu?',
			answers: ['−1', '1', '0'],
			correct: 2,
			hint: 'Thử nhân A với vectơ cột có mọi tọa độ bằng 1.',
			solution:
				'Vectơ toàn số 1 khác 0 và thuộc hạt nhân của A. Vì vậy A suy biến.',
			page: 21,
			source: 'Bảng B, bài 5a',
		},
		{
			question:
				'Hai vectơ đơn vị u, v hợp góc 120°. Độ dài của u + v bằng bao nhiêu?',
			answers: ['0', '1', '√3'],
			correct: 1,
			hint: 'Khai triển bình phương độ dài bằng tích vô hướng.',
			solution: 'Bình phương độ dài bằng 1 + 1 + 2 cos 120° = 1.',
			page: 32,
			source: 'HUMG, đề xuất 4.2',
		},
		{
			question: 'Cho N² = 0. Ma trận nào là nghịch đảo của I − N?',
			answers: ['I + N', 'N', '−I'],
			correct: 0,
			hint: 'Dùng hằng đẳng thức hiệu hai bình phương.',
			solution: '(I − N)(I + N) = I − N² = I.',
			page: 29,
			source: 'Đề xuất 1.5',
		},
		{
			question:
				'Hai mặt phẳng phân biệt cùng đi qua gốc tọa độ trong ℝ³. Giao của chúng có số chiều bằng bao nhiêu?',
			answers: ['0', '2', '1'],
			correct: 2,
			hint: 'Tổng hai không gian con này là toàn bộ ℝ³.',
			solution:
				'Công thức số chiều cho 2 + 2 − 3 = 1. Giao là một đường thẳng.',
			page: 31,
			source: 'Đề xuất 4.1',
		},
		{
			question:
				'Cho A(x, y) = (2y, x). Giá trị riêng dương của A bằng bao nhiêu?',
			answers: ['1', '√2', '2'],
			correct: 1,
			hint: 'Tìm λ sao cho A(x, y) = λ(x, y) với (x, y) khác (0, 0).',
			solution: 'Đa thức đặc trưng là λ² − 2. Nghiệm dương là √2.',
			page: 19,
			source: 'Bảng B, bài 2a',
		},
		{
			question:
				'Ma trận A cấp 3 có phần tử hàng i, cột j bằng số ước dương chung của i và j. Tính det(A).',
			answers: ['1', '2', '4'],
			correct: 0,
			hint: 'Viết ba hàng rồi trừ hàng đầu khỏi hai hàng còn lại.',
			solution:
				'Ba hàng là (1, 1, 1), (1, 2, 1), (1, 1, 2). Khử cột đầu cho ma trận tam giác có đường chéo (1, 1, 1).',
			page: 30,
			source: 'HUMG, đề xuất 2.1',
		},
	],
	'Giải tích': [
		{
			question:
				'Đồ thị y = 3x² có tiếp tuyến song song với đường thẳng y = 2x − 1 tại hoành độ nào?',
			answers: ['0', '2/3', '1/3'],
			correct: 2,
			hint: 'Hai đường thẳng song song có cùng hệ số góc.',
			solution: 'Đạo hàm của 3x² là 6x. Giải 6x = 2 được x = 1/3.',
			page: 22,
			source: 'Bảng A, bài 3',
		},
		{
			question:
				'Cho f(x) = x² + b khi x ≤ 0 và f(x) = eˣ khi x > 0. Giá trị nào của b giúp f liên tục tại 0?',
			answers: ['1', '0', '−1'],
			correct: 0,
			hint: 'So sánh f(0) với giới hạn bên phải tại 0.',
			solution:
				'Khi x tiến tới 0 từ bên phải, eˣ tiến tới 1. Vậy f(0) = b = 1.',
			page: 21,
			source: 'Bảng A, bài 2a',
		},
		{
			question: 'Dãy tổng 1 − 1/1! + 1/2! − 1/3! + … hội tụ đến đâu?',
			answers: ['0', '1/e', 'e'],
			correct: 1,
			hint: 'Nhận dạng khai triển Maclaurin của hàm mũ.',
			solution: 'Thay x = −1 vào chuỗi của eˣ thu được e⁻¹ = 1/e.',
			page: 21,
			source: 'Bảng A, bài 1c',
		},
		{
			question:
				'Nếu f liên tục trên [0, 1] và f(x) + f(1 − x) = 1 thì tích phân của f từ 0 đến 1 bằng bao nhiêu?',
			answers: ['0', '1', '1/2'],
			correct: 2,
			hint: 'Đổi biến t = 1 − x rồi cộng hai cách viết của tích phân.',
			solution:
				'Hai số hạng có cùng tích phân I. Tích phân của 1 trên [0, 1] bằng 1 nên 2I = 1.',
			page: 24,
			source: 'Bảng B, bài 5a',
		},
		{
			question: 'Giá trị nhỏ nhất của 3x² − 2x + 1 trên ℝ bằng bao nhiêu?',
			answers: ['2/3', '1/3', '1'],
			correct: 0,
			hint: 'Hoàn thành bình phương hoặc tìm điểm đạo hàm bằng 0.',
			solution: 'Ta có 3(x − 1/3)² + 2/3 ≥ 2/3. Dấu bằng xảy ra khi x = 1/3.',
			page: 23,
			source: 'Bảng B, bài 3',
		},
		{
			question: 'Tổng vô hạn 1/2! + 2/3! + 3/4! + … bằng bao nhiêu?',
			answers: ['1/2', '1', '2'],
			correct: 1,
			hint: 'Viết k/(k + 1)! thành hiệu hai phân số.',
			solution:
				'Vì k/(k + 1)! = 1/k! − 1/(k + 1)! nên tổng n số hạng là 1 − 1/(n + 1)!, tiến tới 1.',
			page: 36,
			source: 'Đề xuất 1.2',
		},
		{
			question: 'Cho f(x) = e⁻ˣ. Tích phân của f² từ 0 đến +∞ bằng bao nhiêu?',
			answers: ['1', '2', '1/2'],
			correct: 2,
			hint: 'Bình phương f trước khi tìm nguyên hàm.',
			solution:
				'Tích phân từ 0 đến b bằng (1 − e⁻²ᵇ)/2. Khi b tăng vô hạn, kết quả tiến tới 1/2.',
			page: 22,
			source: 'Bảng A, bài 5a',
		},
		{
			question:
				'Trên miền x² + y² + z² + v² ≤ 1, giá trị lớn nhất của x² + y² − z² − v² là bao nhiêu?',
			answers: ['0', '1', '2'],
			correct: 1,
			hint: 'So sánh biểu thức với tổng bốn bình phương.',
			solution: 'Biểu thức không vượt quá 1 và đạt 1 tại (1, 0, 0, 0).',
			page: 42,
			source: 'HUMG, đề xuất 5.5',
		},
	],
} satisfies Record<string, Sample[]>
