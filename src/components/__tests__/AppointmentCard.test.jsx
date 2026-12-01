import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import AppointmentCard from '../ui/AppointmentCard.jsx'

afterEach(() => {
  cleanup()
})

describe('AppointmentCard component', () => {
  it('tidak menampilkan "kode lacak" atau ticket_code; menampilkan id, tanggal, jam, dosen, topik, dan status', () => {
    const { container } = render(
      <AppointmentCard
        appointmentId="AP-1042"
        date="2026-11-27"
        time="10:30"
        lecturerName="Dr. Budi Santoso"
        topic="Perencanaan mata kuliah"
        status="confirmed"
      />,
    )

    const text = container.textContent || ''
    expect(text.toLowerCase()).not.toContain('kode lacak')
    expect(text.toLowerCase()).not.toContain('ticket_code')
    expect(container.querySelector('.ticket-code-val')).toBeNull()

    expect(screen.getByText('AP-1042')).toBeDefined()
    expect(text).toContain('2026-11-27')
    expect(text).toContain('10:30 WIB')
    expect(screen.getByText('Dr. Budi Santoso')).toBeDefined()
    expect(screen.getByText('Perencanaan mata kuliah')).toBeDefined()
    expect(container.querySelector('.status-badge')).not.toBeNull()
  })
})
