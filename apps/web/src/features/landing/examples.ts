export const sampleRanking = [
	{ id: 'A', name: 'Sinh viên A', score: 1620 },
	{ id: 'B', name: 'Sinh viên B', score: 1580 },
	{ id: 'C', name: 'Sinh viên C', score: 1580 },
]

export const tips = [
	{
		title: 'Hai hàng trùng nhau, sao định thức bằng 0?',
		body: 'Đổi chỗ hai hàng ấy, ma trận vẫn như cũ.',
		result: 'Nhưng định thức đổi dấu, nên det A = −det A = 0.',
	},
	{
		title: 'Làm thế nào để tính tổng 1 + 2 + … + n?',
		body: 'Viết tổng theo thứ tự ngược lại rồi cộng từng cặp cùng vị trí.',
		result: 'Mỗi cặp có tổng n + 1. Chia đôi kết quả, ta được n(n + 1)/2.',
	},
	{
		title: 'Vì sao tổng hai số lẻ là số chẵn?',
		body: 'Viết hai số dưới dạng 2a + 1 và 2b + 1 với a, b nguyên.',
		result: 'Tổng bằng 2(a + b + 1), nên chia hết cho 2.',
	},
]
