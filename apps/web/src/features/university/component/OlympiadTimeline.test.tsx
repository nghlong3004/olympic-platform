// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { OlympiadTimeline } from './OlympiadTimeline'

afterEach(cleanup)

it('opens the applicable event and keeps calendar progress independent of selection', async () => {
	const user = userEvent.setup()
	const { container } = render(
		<OlympiadTimeline
			today={Date.parse('2027-03-31T00:00:00+07:00')}
			initialIndex={2}
		/>,
	)
	const elapsed = container.querySelector<HTMLElement>('.timeline-elapsed')
	const before = elapsed?.style.width
	expect(before).toBeTruthy()
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Khai mạc và thi',
	)
	expect(screen.getByRole('tabpanel').textContent).toContain(
		'chấm bài và xét giải',
	)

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

it('updates the initial event at date rollover and preserves an explicit selection', async () => {
	const user = userEvent.setup()
	const today = Date.parse('2027-03-31T00:00:00+07:00')
	const next = Date.parse('2027-04-03T00:00:00+07:00')
	const { rerender } = render(
		<OlympiadTimeline today={today} initialIndex={2} />,
	)
	rerender(<OlympiadTimeline today={next} initialIndex={3} />)
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Trao giải',
	)

	await user.click(screen.getByRole('tab', { name: /Tập trung/ }))
	rerender(<OlympiadTimeline today={next + 86_400_000} initialIndex={3} />)
	expect(screen.getByRole('tab', { selected: true }).textContent).toContain(
		'Tập trung',
	)
})
