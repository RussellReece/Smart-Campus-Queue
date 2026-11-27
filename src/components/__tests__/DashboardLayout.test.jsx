import { MemoryRouter, Route, Routes } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DashboardLayout from '../DashboardLayout.jsx'
import { ROLE_NAVIGATION } from '../../constants/navigation.js'
import * as authService from '../../services/authService.js'

afterEach(() => {
  cleanup()
  document.body.style.overflow = ''
  vi.restoreAllMocks()
})

describe('DashboardLayout navigation & logout actions', () => {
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

    const homeLink = screen.getByRole('link', { name: 'Kembali ke beranda' })
    expect(homeLink.getAttribute('href')).toBe('/')

    const logoutBtn = screen.getByRole('button', { name: 'Keluar dari akun' })
    fireEvent.click(logoutBtn)
    expect(clearSpy).not.toHaveBeenCalled()
    expect(screen.getByText('Keluar dari Sesi?')).toBeDefined()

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

    expect(screen.queryByRole('button', { name: 'Buka menu akun' })).toBeNull()

    const moreBtn = screen.getByRole('button', { name: /Lainnya/i })
    moreBtn.focus()
    fireEvent.click(moreBtn)

    const sheetDialog = screen.getByRole('dialog', { name: 'Semua Menu Admin' })
    const sheetMenuLinks = sheetDialog.querySelectorAll('.sheet-menu-group a')
    expect(sheetMenuLinks).toHaveLength(7)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Semua Menu Admin' })).toBeNull()
    expect(document.activeElement).toBe(moreBtn)
  })
})
