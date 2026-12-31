// Run from apps/web with Playwright Chromium installed. No remote assets.
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { guides, proceedings } from '../src/features/materials/index.ts'

const style = `
@page { size: A4; margin:0 }
* {box-sizing:border-box}
body { margin:0; font:16px/1.55 "DejaVu Sans",sans-serif; color:#18334e }
section { height:296mm; padding:15mm 17mm; position:relative; break-after:page }
section:last-child {break-after:auto}
header,footer {display:flex; justify-content:space-between;align-items:center}
header {letter-spacing:1px;text-transform:uppercase;font-weight:bold;font-size:13px;border-bottom:1px solid #ccdceb; padding-bottom:12px}
footer {position:absolute;bottom:13mm;left:17mm;right:17mm;font-size:12px;border-top:1px solid #ccdceb;padding-top:12px}
h1,h2 {line-height:1.26;color:#10274c;letter-spacing:-.65px}
h1 {font-size:33px;margin:25px 0 8px}
h2 {font-size:21px;margin:24px 0 12px}
p {margin:9px 0}
aside {border-radius:12px;background:#eef5fa;margin-top:20px;padding:15px 20px}
aside b, header, a {color:var(--accent)}
article {margin-top:25px;border-top:1px solid #ccdceb;padding-top:14px}
li {margin-bottom:6px}
ol {padding-left:24px}
small {color:#476177;font-size:13px}
.options {display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0 30px}
.options span {border-radius:9px;border:1px solid #b5c9dd;padding:9px 12px}
.formula {font:italic 28px "DejaVu Serif";color:white;background:var(--accent);text-align:center;border-radius:12px;padding:14px;margin:18px 0}
`
function booklet(g, i, sheet) {
	const subject = g.subject === 'ALG' ? 'Đại số tuyến tính' : 'Giải tích'
	const page = (
		n,
		title,
		content,
	) => `<section style="--accent:${g.subject === 'ALG' ? '#1556a5' : '#076e6e'}">
	<header>HUMG Olympic <span>${subject} &nbsp; / &nbsp; 0${(i % 2) + 1}</span></header>
	<h1>${title}</h1>${content}
	<footer><span>Học liệu tự biên soạn · ${g.title}</span><b>0${n} / 0${sheet ? 2 : 3}</b></footer></section>`
	return `<!doctype html><html lang="vi"><meta charset="utf-8"><title>${g.title}</title><style>${style}</style>
	${page(
		1,
		g.title,
		`<p>${g.goal}</p><div class="formula">${g.formula}</div>
	${g.method.map((line) => `<p>${line}</p>`).join('')}
	<h2>Ví dụ có lời giải</h2><b>${g.example}</b>
	<ol>${g.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
	<aside><b>Lỗi thường gặp</b><p>${g.pitfall}</p></aside>`,
	)}
	${page(
		2,
		'Phiếu tự luyện',
		`<p>Chọn một đáp án cho mỗi câu. Ghi lại cách tính của bạn.</p>
	${g.questions
		.map(
			(q, k) => `<article><b>Câu ${k + 1}.</b> ${q.question}
	<div class="options">${q.answers.map((a, j) => `<span>${'ABC'[j]}. &nbsp; ${a}</span>`).join('')}</div></article>`,
		)
		.join('')}
	<small>Bài tập phỏng theo kỷ yếu Olympic Toán học sinh viên 2024. ${sheet ? '' : 'Nguồn từng câu ở trang sau.'}</small>`,
	)}
	${page(
		3,
		'Đối chiếu lời giải',
		`<p>Nhấn vào nguồn dưới mỗi lời giải để đọc bài toán gốc.</p>
	${g.questions
		.map(
			(
				q,
				k,
			) => `<article><b>Câu ${k + 1} &nbsp; · &nbsp; ${'ABC'[q.correct]}. ${q.answers[q.correct]}</b>
	<p>${q.solution}</p>
	<small><a href="${proceedings}#page=${q.page}">Kỷ yếu 2024 · ${q.source} · trang PDF ${q.page}</a></small></article>`,
		)
		.join('')}
	<aside>Thử giải lại các câu sai mà không nhìn đáp án. Đánh dấu bước đầu tiên bạn chưa tự làm được.</aside>`,
	)}
	</html>`
}
await mkdir('public/study', { recursive: true })
const browser = await chromium.launch()
try {
	const page = await browser.newPage()
	for (const [index, guide] of guides.entries()) {
		for (const sheet of [false, true]) {
			await page.setContent(booklet(guide, index, sheet))
			if (
				await page.evaluate(() =>
					Array.from(document.querySelectorAll('footer')).some(
						(el) =>
							el.previousElementSibling.getBoundingClientRect().bottom >=
							el.getBoundingClientRect().top,
					),
				)
			)
				throw Error('Page overflow: ' + guide.id)
			await page.pdf({
				pageRanges: sheet ? '1-2' : '1-3',
				path: `public/study/${guide.id}${sheet ? '-phieu' : ''}.pdf`,
				preferCSSPageSize: true,
				printBackground: true,
				tagged: true,
			})
		}
	}
} finally {
	await browser.close()
}
