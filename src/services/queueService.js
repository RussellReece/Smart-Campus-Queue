import { getAdapter } from './adapters/index.js'

export const LAST_TRACK_CODE_KEY = 'smartcampus-last-track-code'

export function getLastTrackCode() {
  return localStorage.getItem(LAST_TRACK_CODE_KEY) || ''
}

export function setLastTrackCode(code) {
  if (code) localStorage.setItem(LAST_TRACK_CODE_KEY, String(code).toUpperCase())
}

// SEQ-1 langkah 2-6; FR-PUB-01
export function getActiveServices() {
  return getAdapter().getActiveServices()
}

// SEQ-1 langkah 9-20; FR-PUB-02..06, 10, 11, 15..17
export function createQueueTicket({
  serviceId,
  guestName,
  contact = '',
  letterRef = '',
  idempotencyKey = '',
}) {
  const res = getAdapter().createTicket({
    service_id: serviceId,
    guest_name: guestName,
    contact,
    letter_ref: letterRef,
    idempotency_key: idempotencyKey,
  })
  if (res.ok && res.data?.ticket_code) {
    setLastTrackCode(res.data.ticket_code)
  }
  return res
}

// SEQ-2 langkah 4-10; FR-PUB-08..11
export function findTicketByCode(code) {
  const res = getAdapter().getQueueStatus(code)
  return res.ok ? res.data : null
}

export function getQueueStatus(code) {
  return getAdapter().getQueueStatus(code)
}

export function getQueues() {
  const res = getAdapter().getQueues()
  return res.ok ? res.data : []
}

// SEQ-6 langkah 1-5; FR-ADM-13
export function getCounters() {
  const res = getAdapter().getCounters()
  return res.ok ? res.data : []
}

// SEQ-6; FR-ADM-13
export function createCounter(payload) {
  return getAdapter().createCounter(payload)
}

export function toggleCounter(id, isActive) {
  return getAdapter().toggleCounter(id, isActive)
}

// SEQ-6 langkah 7-17; FR-ADM-04, FR-ADM-14
export function callNextTicket(counterId) {
  return getAdapter().callNextTicket(counterId)
}

// SEQ-6 langkah 25-27; FR-ADM-05
export function recallTicket(id) {
  return getAdapter().recallTicket(id)
}

// SEQ-6 langkah 19-21; FR-ADM-05
export function startServingTicket(id) {
  return getAdapter().startServingTicket(id)
}

// SEQ-6 langkah 22-24; FR-ADM-05
export function completeTicket(id) {
  return getAdapter().completeTicket(id)
}

// SEQ-6 langkah 28-30; FR-ADM-05
export function skipTicket(id) {
  return getAdapter().skipTicket(id)
}

// SEQ-6 langkah 31-33; FR-ADM-05, FR-ADM-15
export function requeueTicket(id) {
  return getAdapter().requeueTicket(id)
}
