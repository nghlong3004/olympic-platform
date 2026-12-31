import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarPlus } from 'lucide-react'
import { eventCalendar, eventPhase, notice } from '../data/olympiad'
import './olympiad.css'

export function OlympiadSchedule() {
	const [today, update] = useState(Date.now)
	useEffect(() => {
		// Align the next update to midnight in Vietnam. Refresh on return from sleep.
		let timer: number
		function sync() {
			const now = Date.now()
			update(now)
			clearTimeout(timer)
			timer = window.setTimeout(
				sync,
				86_400_000 - ((now + 7 * 3_600_000) % 86_400_000),
			)
		}
		sync()
		document.addEventListener('visibilitychange', sync)
		return () => {
			window.clearTimeout(timer)
			document.removeEventListener('visibilitychange', sync)
		}
	}, [])
	const phase = eventPhase(today)
	return (
		<section
			className="olympiad-schedule"
			aria-label="Lịch Olympic Toán sinh viên 2027"
		>
			<div className="preview-bar">
				<strong>Trường Đại học Quảng Nam</strong>
			</div>
			{typeof phase === 'number' && <p className="olympiad-target">Đến ngày tập trung</p>}
			<p className="olympiad-phase">
				{typeof phase === 'number' ? (
					<>
						Còn <b>{phase}</b> ngày
					</>
				) : (
					phase
				)}
			</p>
			<p className="olympiad-dates">29/03 – 03/04/2027</p>
			<details>
				<summary>Các mốc cần nhớ</summary>
				<dl>
					<div>
						<dt>01/01 – 12/03</dt>
						<dd>Các trường đăng ký danh sách dự thi</dd>
					</div>
					<div>
						<dt>29/03</dt>
						<dd>Các đoàn đăng ký tại điểm thi</dd>
					</div>
					<div>
						<dt>30/03 – 02/04</dt>
						<dd>Khai mạc, thi, chấm thi và xét giải</dd>
					</div>
					<div>
						<dt>03/04</dt>
						<dd>Tổng kết và trao giải</dd>
					</div>
				</dl>
			</details>
			<div className="olympiad-links">
				{phase !== 'Đã kết thúc' && (
					<a href={eventCalendar(today)} download="Olympic-Toan-2027.ics">
						<CalendarPlus />
						Thêm vào lịch
					</a>
				)}
				<a href={notice} target="_blank" rel="noreferrer">
					Thông báo số 1 · Hội Toán học Việt Nam <ArrowUpRight />
				</a>
			</div>
		</section>
	)
}
