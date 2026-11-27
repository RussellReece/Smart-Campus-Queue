import { MemoryRouter, Route, Routes } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PortalLogin from '../ui/PortalLogin.jsx'
import * as authService from '../../services/authService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('PortalLogin authentication behavior', () => {
  it('15. Login salah menampilkan pesan error dan tidak memanggil setDemoUser', () => {
    const setSpy = vi.spyOn(authService, 'setDemoUser')

    render(
      <MemoryRouter initialEntries={['/student/login']}>
        <Routes>
          <Route path="/student/login" element={<PortalLogin role="student" />} />
          <Route path="/student/dashboard" element={<div>Student Dashboard Target</div>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Alamat Email'), {
      target: { value: 'salah@smartcampus.edu' },
    })
    fireEvent.change(screen.getByLabelText('Kata Sandi'), {
      target: { value: 'wrongpass' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Portal Mahasiswa/i }))

    expect(setSpy).not.toHaveBeenCalled()
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('Email atau kata sandi tidak cocok')
  })

  it('16. Login benar memanggil setDemoUser dan mengarahkan ke dashboard sesuai peran', () => {
    const setSpy = vi.spyOn(authService, 'setDemoUser').mockImplementation(() => {})

    render(
      <MemoryRouter initialEntries={['/lecturer/login']}>
        <Routes>
          <Route path="/lecturer/login" element={<PortalLogin role="lecturer" />} />
          <Route path="/lecturer/dashboard" element={<div>Lecturer Dashboard Target</div>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Alamat Email'), {
      target: { value: 'lecturer@smartcampus.test' },
    })
    fireEvent.change(screen.getByLabelText('Kata Sandi'), {
      target: { value: 'lecturer123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Portal Dosen/i }))

    expect(setSpy).toHaveBeenCalledTimes(1)
    expect(setSpy).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'lecturer' }),
    )
    expect(screen.getByText('Lecturer Dashboard Target')).toBeDefined()
  })
})
