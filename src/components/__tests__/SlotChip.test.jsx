import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SlotChip from '../ui/SlotChip.jsx'

afterEach(() => {
  cleanup()
})

describe('SlotChip component', () => {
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
})
