export const queueData = [
  { number: 'Q-024', name: 'Sofia Chen', service: 'Academic advising', joined: '9:12 AM', status: 'In progress' },
  { number: 'Q-025', name: 'Noah Williams', service: 'Course registration', joined: '9:18 AM', status: 'Waiting' },
  { number: 'Q-026', name: 'Mia Patel', service: 'Academic advising', joined: '9:24 AM', status: 'Waiting' },
  { number: 'Q-027', name: 'Ethan Brooks', service: 'Student records', joined: '9:31 AM', status: 'Waiting' },
]

export const queueServices = [
  { id: 'pmb', name: 'Informasi PMB', location: 'Pusat layanan informasi kampus', wait: '10 min', waiting: 2, open: true },
  { id: 'tu', name: 'Tata Usaha', location: 'Gedung administrasi · Lantai 1', wait: '8 min', waiting: 1, open: true },
  { id: 'advising', name: 'Academic advising', location: 'Student Success Center · Room 204', wait: '12 min', waiting: 3, open: true },
  { id: 'records', name: 'Student records', location: 'Administration Building · Desk 1', wait: '8 min', waiting: 2, open: true },
  { id: 'finance', name: 'Financial aid', location: 'Student Services · Desk 3', wait: 'Closed', waiting: 0, open: false },
]
