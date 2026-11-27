import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import TicketCard from '../ui/TicketCard.jsx'

afterEach(() => {
  cleanup()
})

describe('TicketCard component', () => {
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
