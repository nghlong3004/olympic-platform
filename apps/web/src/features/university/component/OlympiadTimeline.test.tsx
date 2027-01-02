// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { readPublicDataJson } from '@/test/publicDataHandlers'
import { parseOlympiadSchedule } from '../data/olympiad'
import { OlympiadTimeline } from './OlympiadTimeline'

const schedule = parseOlympiadSchedule(readPublicDataJson('olympiad.json'))

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

it('opens the applicable event and keeps calendar progress independent of selection', async () => {
	const user = userEvent.setup()
	const { container } = render(
		<OlympiadTimeline
			schedule={schedule}
			today={Date.parse('2027-03-31T00:00:00+07:00')}
			initialIndex={2}
		/>,
	)
	const elapsed = container.querySelector<HTMLElement>('.timeline-elapsed')
	const before = elapsed?.style.width
	expect(before).toBeTruthy()
	expect(container.querySelectorAll('.timeline-now')).toHaveLength(1)
	expect(container.querySelector('.timeline-today')).toBeNull()
	expect(screen.getByRole('status').textContent).toContain('Đang diễn ra')
	expect(screen.getByRole('status').textContent).toContain(
		'Hôm nay 31/03 (giờ Việt Nam)',
	)
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Khai mạc và thi',
	)
	expect(screen.getByRole('tabpanel').textContent).toContain(
		'chấm bài và xét giải',
	)
	expect(
		screen.getByRole('heading', { level: 4, name: 'Khai mạc kỳ thi' }),
	).toBeTruthy()

	await user.click(screen.getByRole('tab', { name: /Trao giải/ }))
	expect(screen.getByRole('tabpanel').textContent).toContain(
		'Tổng kết và trao giải',
	)
	expect(elapsed?.style.width).toBe(before)

	await user.keyboard('{ArrowLeft}')
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Khai mạc và thi',
	)
	expect(elapsed?.style.width).toBe(before)
})

it('updates the initial event and progress at date rollover and preserves an explicit selection', async () => {
	const user = userEvent.setup()
	const today = Date.parse('2027-03-31T00:00:00+07:00')
	const next = Date.parse('2027-04-03T00:00:00+07:00')
	const { container, rerender } = render(
		<OlympiadTimeline schedule={schedule} today={today} initialIndex={2} />,
	)
	const elapsed = container.querySelector<HTMLElement>('.timeline-elapsed')
	const initialWidth = elapsed?.style.width
	rerender(
		<OlympiadTimeline schedule={schedule} today={next} initialIndex={3} />,
	)
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Trao giải',
	)
	expect(elapsed?.style.width).not.toBe(initialWidth)
	expect(screen.getByRole('status').textContent).toContain('03/04')

	await user.click(screen.getByRole('tab', { name: /Tập trung/ }))
	rerender(
		<OlympiadTimeline
			schedule={schedule}
			today={next + 86_400_000}
			initialIndex={3}
		/>,
	)
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Tập trung',
	)
	expect(elapsed?.style.width).toBe('100%')
	expect(screen.getByRole('status').textContent).toContain('Đã kết thúc')
})

it('clamps progress at both ends and keeps a single progress dot on boundary dates', () => {
	const cases = [
		['2026-12-31T12:00:00+07:00', 0, 0, 'Còn 88 ngày'],
		['2027-01-01T00:00:00+07:00', 0, 0, 'Còn 87 ngày'],
		['2027-03-29T00:00:00+07:00', 1, (1 / 3.5) * 100, 'Đang diễn ra'],
		['2027-04-03T12:00:00+07:00', 3, (3 / 3.5) * 100, 'Đang diễn ra'],
		['2027-04-04T00:00:00+07:00', 3, 100, 'Đã kết thúc'],
		['2027-05-01T12:00:00+07:00', 3, 100, 'Đã kết thúc'],
	] as const

	for (const [iso, index, expectedPercent, expectedStatus] of cases) {
		const { container, unmount } = render(
			<OlympiadTimeline
				schedule={schedule}
				today={Date.parse(iso)}
				initialIndex={index}
			/>,
		)
		const elapsed = container.querySelector<HTMLElement>('.timeline-elapsed')
		expect(Number.parseFloat(elapsed?.style.width ?? ''), iso).toBeCloseTo(
			expectedPercent,
			3,
		)
		expect(container.querySelectorAll('.timeline-now'), iso).toHaveLength(1)
		expect(screen.getByRole('status').textContent, iso).toContain(
			expectedStatus,
		)
		unmount()
	}
})

it('animates once on viewport entry when motion is allowed and skips entry delay under reduced motion', () => {
	let callback: IntersectionObserverCallback | undefined
	const disconnect = vi.fn()
	const observe = vi.fn()
	class MockObserver {
		constructor(cb: IntersectionObserverCallback) {
			callback = cb
		}
		observe = observe
		disconnect = disconnect
		unobserve = vi.fn()
	}
	vi.stubGlobal('IntersectionObserver', MockObserver)
	vi.stubGlobal(
		'matchMedia',
		vi.fn().mockReturnValue({ matches: false }),
	)

	const date = Date.parse('2027-03-31T00:00:00+07:00')
	const { container, rerender, unmount } = render(
		<OlympiadTimeline schedule={schedule} today={date} initialIndex={2} />,
	)
	const elapsed = container.querySelector<HTMLElement>('.timeline-elapsed')
	expect(observe).toHaveBeenCalledTimes(1)
	expect(elapsed?.style.width).toBe('0%')

	act(() => {
		callback?.(
			[{ isIntersecting: true } as IntersectionObserverEntry],
			{} as IntersectionObserver,
		)
	})
	expect(disconnect).toHaveBeenCalled()
	expect(observe).toHaveBeenCalledTimes(1)
	expect(Number.parseFloat(elapsed?.style.width ?? '')).toBeCloseTo(
		(2.25 / 3.5) * 100,
		3,
	)

	rerender(
		<OlympiadTimeline
			schedule={schedule}
			today={Date.parse('2027-04-03T00:00:00+07:00')}
			initialIndex={3}
		/>,
	)
	expect(Number.parseFloat(elapsed?.style.width ?? '')).toBeCloseTo(
		(3 / 3.5) * 100,
		3,
	)
	unmount()

	vi.stubGlobal(
		'matchMedia',
		vi.fn().mockReturnValue({ matches: true }),
	)
	const reduced = render(
		<OlympiadTimeline schedule={schedule} today={date} initialIndex={2} />,
	)
	expect(
		Number.parseFloat(
			reduced.container.querySelector<HTMLElement>('.timeline-elapsed')?.style
				.width ?? '',
		),
	).toBeCloseTo((2.25 / 3.5) * 100, 3)
})
