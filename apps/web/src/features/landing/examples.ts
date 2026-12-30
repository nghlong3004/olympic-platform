export const problems = [
	{
		subject: 'Đại số',
		question: 'Phương trình x² − 5x + 6 = 0 có tập nghiệm nào?',
		answers: ['{1, 6}', '{2, 3}', '{−2, −3}'],
		correct: 1,
		hint: 'Tổng hai nghiệm bằng 5.',
		solution: '(x − 2)(x − 3) = 0.',
	},
	{
		subject: 'Giải tích',
		question: 'Đạo hàm của f(x) = x³ tại x = 2 bằng bao nhiêu?',
		answers: ['6', '8', '12'],
		correct: 2,
		hint: 'Đạo hàm của x³ là 3x².',
		solution: '3 × 2² = 12.',
	},
	{
		subject: 'Tiếng Anh',
		question: 'If I ___ you, I would join the team.',
		answers: ['were', 'am', 'will be'],
		correct: 0,
		hint: 'Đây là một giả định ở hiện tại.',
		solution: '“If I were you” dùng để đưa ra lời khuyên.',
	},
]

export const sampleRanking = [
	{ id: 'A', name: 'Sinh viên A', score: 1620 },
	{ id: 'B', name: 'Sinh viên B', score: 1580 },
	{ id: 'C', name: 'Sinh viên C', score: 1580 },
]

export const contests = [
	{
		name: 'Đại số tuyến tính',
		date: '16/01/2027',
		time: '08:00',
		minutes: 90,
		deadline: '14/01/2027',
		format: 'Thi cấp trường',
	},
	{
		name: 'Giải tích',
		date: '23/01/2027',
		time: '10:00',
		minutes: 120,
		deadline: '21/01/2027',
		format: 'Thi thử',
	},
	{
		name: 'Tiếng Anh',
		date: '30/01/2027',
		time: '14:00',
		minutes: 60,
		deadline: '28/01/2027',
		format: 'Thi thử',
	},
]

export const activity = [
	{ label: 'Sinh viên', value: '1.240' },
	{ label: 'Bộ đề', value: '350' },
	{ label: 'Kỳ thi', value: '24' },
	{ label: 'Giải thưởng', value: '86' },
]

export const awards = [
	{
		name: 'Đội Đại số HUMG',
		award: 'Giải Nhất · Đại số tuyến tính',
		level: 'Đồng đội cấp trường',
		quote:
			'Mỗi tuần, cả đội chọn một bài khó rồi mỗi người trình bày một cách giải. Có hôm bọn mình tìm ra ba cách khác nhau.',
	},
	{
		name: 'Mai An',
		award: 'Giải Nhì · Giải tích',
		level: 'Cá nhân cấp trường',
		quote:
			'Mình ghi lại những câu làm sai khi thi thử. Một tuần sau, mình giải lại mà không nhìn lời giải cũ.',
	},
]
