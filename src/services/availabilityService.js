import { getAdapter } from './adapters/index.js'

// SEQ-4 langkah 1-9; FR-LEC-01
export function getLecturerAvailability(lecturerId = 'LEC-001') {
  const res = getAdapter().getAvailability(lecturerId)
  return res.ok ? res.data : { rules: [], exceptions: [], slots: [] }
}

// SEQ-3 langkah 1-6; FR-STU-01
export function getAvailableSlots(lecturerId = 'LEC-001') {
  const res = getAdapter().getAvailableSlots(lecturerId)
  return res.ok ? res.data : []
}

// SEQ-4 langkah 10-18; FR-LEC-02
export function createAvailabilityRule(payload) {
  return getAdapter().createRule(payload)
}

// SEQ-4 langkah 19-23; FR-LEC-03
export function createAvailabilityException(dateStr) {
  return getAdapter().createException({ date: dateStr })
}

export function removeAvailabilityException(dateStr) {
  return getAdapter().removeException(dateStr)
}

// SEQ-4 langkah 24-34; FR-LEC-04
export function cancelBookedSlot(slotId, reason) {
  return getAdapter().cancelBookedSlot(slotId, reason)
}
