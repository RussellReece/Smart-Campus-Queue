import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Field from '../ui/Field.jsx'

afterEach(() => {
  cleanup()
})

describe('Field component', () => {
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
})
