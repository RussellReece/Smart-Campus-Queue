import fs from 'node:fs'
import path from 'node:path'
import { useRef, useState } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DashboardLayout from '../DashboardLayout.jsx'
import Navbar from '../Navbar.jsx'
import BoardPanggil from '../ui/BoardPanggil.jsx'
import Field from '../ui/Field.jsx'
import Sheet from '../ui/Sheet.jsx'
import SlotChip from '../ui/SlotChip.jsx'
import TicketCard from '../ui/TicketCard.jsx'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'
import * as authService from '../../services/authService.js'

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
  vi.restoreAllMocks()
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

    lastBtn.focus()
    expect(document.activeElement).toBe(lastBtn)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: false })
    expect(document.activeElement).toBe(closeBtn)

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

describe('navigation.js & DashboardLayout role navigation rules', () => {
  it('8. navigation.js: Student dan Lecturer masing-masing 4 item; Admin 7 item (3 di bottom-nav) dan tidak ada duplikasi daftar menu di layout', () => {
    expect(ROLE_NAVIGATION.student.menus).toHaveLength(4)
    expect(ROLE_NAVIGATION.student.menus.filter((m) => m.inBottomNav)).toHaveLength(4)
    expect(ROLE_NAVIGATION.student.sheetTrigger).toBe('topbar-burger')

    expect(ROLE_NAVIGATION.lecturer.menus).toHaveLength(4)
    expect(ROLE_NAVIGATION.lecturer.menus.filter((m) => m.inBottomNav)).toHaveLength(4)
    expect(ROLE_NAVIGATION.lecturer.sheetTrigger).toBe('topbar-burger')

    expect(ROLE_NAVIGATION.admin.menus).toHaveLength(7)
    expect(ROLE_NAVIGATION.admin.menus.filter((m) => m.inBottomNav)).toHaveLength(3)
    expect(ROLE_NAVIGATION.admin.sheetTrigger).toBe('bottom-more')

    // Verify StudentLayout, LecturerLayout, AdminLayout import ROLE_NAVIGATION rather than duplicating menu arrays
    for (const layoutFile of ['StudentLayout.jsx', 'LecturerLayout.jsx', 'AdminLayout.jsx']) {
      const content = fs.readFileSync(path.join('src/layouts', layoutFile), 'utf8')
      expect(content).toContain('ROLE_NAVIGATION')
      expect(content).not.toContain('const menus = [')
    }
  })

  it('9. Tombol "Keluar" membuka ConfirmationDialog; setelah konfirmasi memanggil clearDemoUser dan berpindah halaman; "Kembali ke beranda" adalah link ke "/"', () => {
    const clearSpy = vi.spyOn(authService, 'clearDemoUser')

    render(
      <MemoryRouter initialEntries={['/student/dashboard']}>
        <Routes>
          <Route
            path="/student/*"
            element={
              <DashboardLayout
                title={ROLE_NAVIGATION.student.title}
                menus={ROLE_NAVIGATION.student.menus}
                userName="Andi Pratama"
                role="student"
              />
            }
          />
          <Route path="/student/login" element={<div>Halaman Login Mahasiswa</div>} />
        </Routes>
      </MemoryRouter>,
    )

    // "Kembali ke beranda" is an anchor link to "/"
    const homeLink = screen.getByRole('link', { name: 'Kembali ke beranda' })
    expect(homeLink.getAttribute('href')).toBe('/')

    // Clicking "Keluar dari akun" opens ConfirmationDialog without calling clearDemoUser yet
    const logoutBtn = screen.getByRole('button', { name: 'Keluar dari akun' })
    fireEvent.click(logoutBtn)
    expect(clearSpy).not.toHaveBeenCalled()
    expect(screen.getByText('Keluar dari Sesi?')).toBeDefined()

    // Confirming logout calls clearDemoUser and navigates to login
    const confirmBtn = screen.getByRole('button', { name: 'Ya, Keluar' })
    fireEvent.click(confirmBtn)
    expect(clearSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Halaman Login Mahasiswa')).toBeDefined()
  })

  it('10. Admin: tidak ada burger di topbar; tombol "Lainnya" membuka Sheet berisi 7 menu, Esc menutup, dan fokus kembali ke tombol "Lainnya"', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <DashboardLayout
          title={ROLE_NAVIGATION.admin.title}
          menus={ROLE_NAVIGATION.admin.menus}
          userName="Jordan Davis"
          role="admin"
        />
      </MemoryRouter>,
    )

    // No topbar burger for Admin
    expect(screen.queryByRole('button', { name: 'Buka menu akun' })).toBeNull()

    // Bottom-nav has 3 primary items + "Lainnya"
    const moreBtn = screen.getByRole('button', { name: /Lainnya/i })
    moreBtn.focus()
    fireEvent.click(moreBtn)

    const sheetDialog = screen.getByRole('dialog', { name: 'Semua Menu Admin' })
    const sheetMenuLinks = sheetDialog.querySelectorAll('.sheet-menu-group a')
    expect(sheetMenuLinks).toHaveLength(7)

    // Escape closes Sheet and returns focus to "Lainnya"
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Semua Menu Admin' })).toBeNull()
    expect(document.activeElement).toBe(moreBtn)
  })
})

describe('Gelombang B UI Components: Field, SlotChip, BoardPanggil, TicketCard', () => {
  it('11. Field menampilkan pesan error validasi kode lacak dengan role="alert" dan id untuk aria-describedby', () => {
    const msg = 'Kode lacak 8 karakter, baru 5. Periksa kode di tiket, bukan nomor seperti P-012.'
    render(
      <Field id="track-code" label="Kode lacak" hint="Masukkan 8 karakter" error={msg}>
        <input id="track-code" aria-describedby="track-code-error" />
      </Field>,
    )

    const alert = screen.getByRole('alert')
    expect(alert.id).toBe('track-code-error')
    expect(alert.textContent).toBe(msg)
  })

  it('12. SlotChip mendukung 5 state (available, selected, booked, blocked, past); booked/blocked memuat teks alasan di dalam chip dan aria-disabled', () => {
    const onClick = vi.fn()
    const { rerender } = render(
      <SlotChip label="08:00" status="available" selected={false} onClick={onClick} />,
    )
    let btn = screen.getByRole('button')
    expect(btn.getAttribute('aria-pressed')).toBe('false')
    expect(btn.getAttribute('aria-disabled')).toBeNull()
    fireEvent.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(<SlotChip label="08:00" status="available" selected={true} onClick={onClick} />)
    btn = screen.getByRole('button')
    expect(btn.getAttribute('aria-pressed')).toBe('true')

    rerender(<SlotChip label="10:00" status="booked" reason="dipesan" onClick={onClick} />)
    btn = screen.getByRole('button')
    expect(btn.getAttribute('aria-disabled')).toBe('true')
    expect(btn.disabled).toBe(true)
    expect(btn.textContent).toContain('✕ 10:00 dipesan')

    rerender(<SlotChip label="11:00" status="blocked" reason="dosen rapat" onClick={onClick} />)
    btn = screen.getByRole('button')
    expect(btn.getAttribute('aria-disabled')).toBe('true')
    expect(btn.textContent).toContain('⊘ 11:00 dosen rapat')

    rerender(<SlotChip label="07:00" status="past" onClick={onClick} />)
    btn = screen.getByRole('button')
    expect(btn.getAttribute('aria-disabled')).toBe('true')
    expect(btn.textContent).toContain('07:00 (lewat)')
  })

  it('13. BoardPanggil merender nomor per karakter di dalam .flap dan memiliki aria-live="polite"', () => {
    const { container } = render(
      <BoardPanggil
        items={[{ id: '1', loket: 'Loket 1', service: 'Informasi PMB', number: 'P-012', status: 'called' }]}
        highlightIndex={0}
      />,
    )

    const liveRegion = container.querySelector('[aria-live="polite"]')
    expect(liveRegion).not.toBeNull()

    const flapChars = container.querySelectorAll('.flap > span')
    expect(flapChars).toHaveLength(5)
    expect([...flapChars].map((el) => el.textContent).join('')).toBe('P-012')
  })

  it('14. TicketCard merender display_number dan ticket_code secara terpisah', () => {
    const { container } = render(
      <TicketCard
        displayNumber="P-012"
        ticketCode="K7QM2XD9"
        serviceId="pmb"
        serviceName="Informasi PMB"
        status="waiting"
      />,
    )

    const numEl = container.querySelector('.ticket-card-number')
    const codeEl = container.querySelector('.ticket-code-val')
    expect(numEl?.textContent).toBe('P-012')
    expect(codeEl?.textContent).toBe('K7QM2XD9')
    expect(numEl).not.toBe(codeEl)
  })
})
