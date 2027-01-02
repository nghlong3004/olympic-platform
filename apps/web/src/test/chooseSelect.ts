import { fireEvent, screen } from '@testing-library/react'

export async function chooseSelect(
	label: string | RegExp,
	option: string | RegExp,
) {
	// Radix scrolls the active option into view. jsdom has no layout.
	if (!Element.prototype.scrollIntoView) {
		Object.defineProperty(Element.prototype, 'scrollIntoView', {
			configurable: true,
			value: () => {},
		})
	}
	fireEvent.keyDown(screen.getByRole('combobox', { name: label }), {
		key: 'Enter',
	})
	fireEvent.click(await screen.findByRole('option', { name: option }))
}
