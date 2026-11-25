import { getAdapter } from './adapters/index.js'

export function getAppointments() {
  const res = getAdapter().getAppointments()
  return res.ok ? res.data : []
}

// SEQ-3 langkah 7-19; FR-STU-02..06
export function createAppointment({
  slotId,
  studentId = 'STU-001',
  studentName = 'Andi Pratama',
  nim = '2023010012',
  lecturerId,
  lecturerName,
  date,
  time,
  topic,
  notes = '',
  type = 'Academic advising',
}) {
  return getAdapter().createAppointment({
    slot_id: slotId,
    student_id: studentId,
    student_name: studentName,
    nim,
    lecturer_id: lecturerId,
    lecturer_name: lecturerName,
    date,
    time,
    topic,
    notes,
    type,
  })
}

// SEQ-3 langkah 20-28; FR-STU-12
export function cancelAppointmentByStudent(id) {
  return getAdapter().cancelByStudent(id)
}

// SEQ-3/SEQ-4; FR-LEC-05
export function cancelAppointmentByLecturer(id, reason) {
  return getAdapter().cancelByLecturer(id, reason)
}

export function completeAppointment(id) {
  return getAdapter().completeAppointment(id)
}

// SEQ-3 note; FR-STU-11
export function rescheduleAppointment(id, newDate, newTime) {
  return getAdapter().rescheduleAppointment(id, { date: newDate, time: newTime })
}
