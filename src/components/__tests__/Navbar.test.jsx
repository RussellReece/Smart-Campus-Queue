import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Navbar from '../Navbar.jsx'

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

describe('Navbar mobile burger attributes', () => {
  it('7. Burger Navbar memiliki aria-expanded dan aria-controls yang sesuai', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>,
    )

    const burger = screen.getByRole('button', { name: 'Buka menu navigasi' })
    expect(burger.getAttribute('aria-expanded')).toBe('false')
    expect(burger.getAttribute('aria-controls')).toBe('navigation-sheet')

    fireEvent.click(burger)
    expect(burger.getAttribute('aria-expanded')).toBe('true')
    const dialog = screen.getByRole('dialog', { name: 'Menu Navigasi' })
    expect(dialog.id).toBe('navigation-sheet')
  })
})
