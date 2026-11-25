import { getAdapter } from './adapters/index.js'

// SEQ-5 langkah 8-12; FR-ADM-07
export function getLetters() {
  const res = getAdapter().getLetters()
  return res.ok ? res.data : []
}

// SEQ-5 langkah 2-7; FR-STU-13
export function createLetter({ type, purpose, studentId, studentName, nim }) {
  return getAdapter().submitLetter({
    type,
    purpose,
    student_id: studentId,
    student_name: studentName,
    nim,
  })
}

// SEQ-5; FR-STU-14
export function resubmitLetter(id, updatedPurpose) {
  return getAdapter().resubmitLetter(id, { purpose: updatedPurpose })
}

// SEQ-5; FR-STU-14
export function cancelLetterByStudent(id) {
  return getAdapter().cancelLetterByStudent(id)
}

// SEQ-5 langkah 13-18; FR-ADM-08
export function updateLetterStatus(id, status, note = '') {
  return getAdapter().updateLetterStatus(id, { status, note })
}
