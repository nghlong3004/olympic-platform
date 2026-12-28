import { describe, expect, it } from 'vitest'
import { countdown, format, validNumber } from './shared'

describe('exam controls', () => {
	it('accepts finite decimal values', () => {
		for (const s of ['-2,5', '0', '.5', '+3.5', '1e-4'])
			expect(validNumber(s)).toBe(true)
		for (const s of ['', 'Infinity', '0x2', 'NaN', '2.5,7', '1e500'])
			expect(validNumber(s)).toBe(false)
	})
	it('rounds up and clamps at expiry', () => {
		expect(countdown(-900)).toBe('00:00:00')
		expect(countdown(59001)).toBe('00:01:00')
		expect(countdown(3661000)).toBe('01:01:01')
	})
	it('renders Vietnam date and time across the day boundary', () => {
		const s = format('2026-01-01T18:00:00Z')
		expect(s).toContain('02/01/2026')
		expect(s).toContain('01:00')
	})
})
