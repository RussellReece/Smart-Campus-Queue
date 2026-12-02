import { MemoryRouter, Route, Routes } from 'react-router'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TrackQueue from '../../pages/public/TrackQueue.jsx'
import * as queueService from '../../services/queueService.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('TrackQueue demo mode notice (P1-3)', () => {
  it('menampilkan catatan mode demo localStorage saat kode tidak ditemukan di mode demo', () => {
    vi.spyOn(queueService, 'getQueueStatus').mockReturnValue({
      ok: false,
      status: 404,
      message: 'Kode lacak tidak ditemukan.',
    })

    render(
      <MemoryRouter initialEntries={['/track/ZZZZ9999']}>
        <Routes>
          <Route path="/track/:code" element={<TrackQueue />} />
        </Routes>
      </MemoryRouter>,
    )

    const note = screen.getByRole('note')
    expect(note.textContent).toContain(
      'Mode demo: data tersimpan di browser ini; kode dari perangkat atau browser lain tidak akan ditemukan sampai Backend tersedia.',
    )
  })
})
