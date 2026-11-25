import { useRef, useState } from 'react'
import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Navbar from '../Navbar.jsx'
import Sheet from '../ui/Sheet.jsx'

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
})

describe('Sheet & Navbar accessibility and keyboard behavior', () => {
  it('1. Saat dibuka, fokus pindah ke elemen pertama di dalam sheet', () => {
    render(
      <Sheet open={true} onClose={() => {}} title="Menu Uji">
        <a href="#item1">Item 1</a>
        <button type="button">Item 2</button>
      </Sheet>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Menu Uji' })
    const closeBtn = dialog.querySelector('.sheet-header button')
    expect(document.activeElement).toBe(closeBtn)
  })

  it('2. Tab dari elemen terakhir pindah ke elemen pertama; Shift+Tab sebaliknya', () => {
    render(
      <Sheet open={true} onClose={() => {}} title="Menu Uji">
        <a href="#item1">Item Pertama</a>
        <button type="button">Item Terakhir</button>
      </Sheet>,
    )

    const dialog = screen.getByRole('dialog', { name: 'Menu Uji' })
    const closeBtn = dialog.querySelector('.sheet-header button')
    const lastBtn = screen.getByRole('button', { name: 'Item Terakhir' })

    // Focus last element, press Tab -> wraps to first (closeBtn)
    lastBtn.focus()
    expect(document.activeElement).toBe(lastBtn)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: false })
    expect(document.activeElement).toBe(closeBtn)

    // Focus first element (closeBtn), press Shift+Tab -> wraps to last (lastBtn)
    closeBtn.focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(lastBtn)
  })

  it('3. Escape menutup sheet', () => {
    const onClose = vi.fn()
    render(
      <Sheet open={true} onClose={onClose} title="Menu Uji">
        <button type="button">Item</button>
      </Sheet>,
    )

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('4. Klik scrim menutup sheet', () => {
    const onClose = vi.fn()
    const { container } = render(
      <Sheet open={true} onClose={onClose} title="Menu Uji">
        <button type="button">Item</button>
      </Sheet>,
    )

    const scrim = container.querySelector('.sheet-scrim')
    expect(scrim).not.toBeNull()
    fireEvent.click(scrim)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('5. document.body.style.overflow = "hidden" saat terbuka dan kembali ke nilai awal setelah tertutup & unmount', () => {
    document.body.style.overflow = 'auto'
    const { rerender, unmount } = render(
      <Sheet open={true} onClose={() => {}} title="Menu Uji">
        <button type="button">Item</button>
      </Sheet>,
    )

    expect(document.body.style.overflow).toBe('hidden')

    rerender(
      <Sheet open={false} onClose={() => {}} title="Menu Uji">
        <button type="button">Item</button>
      </Sheet>,
    )
    expect(document.body.style.overflow).toBe('auto')

    rerender(
      <Sheet open={true} onClose={() => {}} title="Menu Uji">
        <button type="button">Item</button>
      </Sheet>,
    )
    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(document.body.style.overflow).toBe('auto')
  })

  it('6. Fokus kembali ke tombol burger setelah sheet ditutup', () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      const burgerRef = useRef(null)
      return (
        <div>
          <button ref={burgerRef} type="button" onClick={() => setOpen(true)}>
            Burger Trigger
          </button>
          <Sheet
            open={open}
            onClose={() => setOpen(false)}
            title="Menu Uji"
            returnFocusRef={burgerRef}
          >
            <button type="button" onClick={() => setOpen(false)}>
              Tutup dari dalam
            </button>
          </Sheet>
        </div>
      )
    }

    render(<Harness />)
    const burger = screen.getByRole('button', { name: 'Burger Trigger' })
    burger.focus()
    fireEvent.click(burger)

    expect(document.activeElement).not.toBe(burger)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.activeElement).toBe(burger)
  })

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
