// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import App from './App.tsx'

it('renders the app with a named React documentation link that isolates the new tab', () => {
  render(<App />)

  const link = screen.getByRole('link', { name: 'Learn React' })
  expect(link.getAttribute('href')).toBe('https://react.dev/')
  expect(link.getAttribute('target')).toBe('_blank')
  expect(link.getAttribute('rel')?.split(/\s+/)).toContain('noopener')
})
