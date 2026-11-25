import { useState } from 'react'
import { Check, Clock3, Lock, Plus, Unlock } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'

const initialSchedules = [
  {
    id: 'sch-1',
    lecturer: 'Dr. Budi Santoso',
    department: 'Informatika',
    day: 'Senin',
    date: '16',
    month: 'NOV',
    available: true,
    slots: [
      { time: '09:00 AM', status: 'Available' },
      { time: '10:30 AM', status: 'Booked' },
      { time: '01:00 PM', status: 'Blocked' },
    ],
  },
  {
    id: 'sch-2',
    lecturer: 'Dr. Jordan Lee',
    department: 'Computer Science',
    day: 'Selasa',
    date: '17',
    month: 'NOV',
    available: true,
    slots: [
      { time: '09:00 AM', status: 'Booked' },
      { time: '11:00 AM', status: 'Available' },
    ],
  },
  {
    id: 'sch-3',
    lecturer: 'Prof. Amara Okafor',
    department: 'Business & Economics',
    day: 'Rabu',
    date: '18',
    month: 'NOV',
    available: false,
    slots: [
      { time: '10:00 AM', status: 'Unavailable' },
      { time: '01:30 PM', status: 'Unavailable' },
    ],
  },
  {
    id: 'sch-4',
    lecturer: 'Dr. Daniel Reyes',
    department: 'Design & Media',
    day: 'Kamis',
    date: '19',
    month: 'NOV',
    available: true,
    slots: [
      { time: '09:30 AM', status: 'Available' },
      { time: '02:00 PM', status: 'Booked' },
    ],
  },
]

export default function ScheduleManagement() {
  const [schedules, setSchedules] = useState(initialSchedules)
  const [lecturerFilter, setLecturerFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  function toggleDay(id) {
    setError('')
    const target = schedules.find((item) => item.id === id)
    if (target?.available && target.slots.some((s) => s.status === 'Booked')) {
      setError(
        `Tidak dapat menutup jadwal ${target.lecturer} (${target.day}) secara diam-diam karena masih memiliki slot berstatus Booked. Batalkan appointment dengan alasan terlebih dahulu.`
      )
      return
    }
    setSchedules((current) =>
      current.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    )
    setNotice('Status ketersediaan jadwal dosen diperbarui.')
  }

  function toggleSlotBlock(scheduleId, slotTime) {
    setSchedules((current) =>
      current.map((item) => {
        if (item.id !== scheduleId) return item
        return {
          ...item,
          slots: item.slots.map((s) => {
            if (s.time !== slotTime || s.status === 'Booked') return s
            const nextStatus = s.status === 'Blocked' ? 'Available' : 'Blocked'
            return { ...s, status: nextStatus }
          }),
        }
      })
    )
    setNotice(`Status slot ${slotTime} diperbarui.`)
  }

  function addSlot(scheduleId) {
    setSchedules((current) =>
      current.map((item) => {
        if (item.id !== scheduleId) return item
        if (item.slots.some((s) => s.time === '04:00 PM')) return item
        return {
          ...item,
          available: true,
          slots: [...item.slots, { time: '04:00 PM', status: 'Available' }],
        }
      })
    )
    setNotice('Slot 04:00 PM berhasil ditambahkan.')
  }

  const filtered = schedules.filter(
    (s) => lecturerFilter === 'all' || s.lecturer === lecturerFilter
  )

  return (
    <>
      <PageHeader
        eyebrow="MANAJEMEN JADWAL DOSEN"
        title="Kelola Ketersediaan Seluruh Dosen"
        description="Pantau dan atur slot bimbingan yang tersedia, dibooking, tidak tersedia, atau diblokir."
        action={
          <div className="select-control">
            <select
              aria-label="Filter dosen"
              value={lecturerFilter}
              onChange={(e) => setLecturerFilter(e.target.value)}
            >
              <option value="all">Semua Dosen</option>
              {schedules.map((s) => (
                <option key={s.id} value={s.lecturer}>
                  {s.lecturer}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {notice && (
        <div className="inline-success" role="status">
          <Check size={16} /> {notice}
        </div>
      )}
      {error && (
        <div className="inline-error" role="alert">
          {error}
        </div>
      )}

      <div className="schedule-list">
        {filtered.map((item) => (
          <article
            className={`schedule-day content-card${!item.available ? ' day-unavailable' : ''}`}
            key={item.id}
          >
            <div className="schedule-date">
              <span>{item.month}</span>
              <strong>{item.date}</strong>
              <small>{item.day.slice(0, 3).toUpperCase()}</small>
            </div>
            <div className="schedule-slots">
              <div className="schedule-day-title">
                <div>
                  <h2>{item.lecturer}</h2>
                  <span>
                    {item.department} • {item.day}
                  </span>
                </div>
                <button
                  type="button"
                  className={`availability-toggle${item.available ? ' on' : ''}`}
                  aria-pressed={item.available}
                  aria-label={`Toggle jadwal ${item.lecturer}`}
                  onClick={() => toggleDay(item.id)}
                >
                  <i />
                </button>
              </div>
              {item.available && (
                <div className="slot-chip-list">
                  {item.slots.map((slot) => (
                    <span
                      key={slot.time}
                      className={`slot-chip${
                        slot.status === 'Booked'
                          ? ' slot-chip-booked'
                          : slot.status === 'Blocked'
                            ? ' slot-chip-blocked'
                            : ''
                      }`}
                    >
                      <Clock3 size={13} />
                      <span>{slot.time}</span>
                      <StatusBadge status={slot.status} />
                      {slot.status !== 'Booked' && (
                        <button
                          type="button"
                          onClick={() => toggleSlotBlock(item.id, slot.time)}
                          aria-label={
                            slot.status === 'Blocked'
                              ? `Buka blokir ${slot.time}`
                              : `Blokir ${slot.time}`
                          }
                          title={slot.status === 'Blocked' ? 'Buka blokir' : 'Blokir slot'}
                        >
                          {slot.status === 'Blocked' ? <Unlock size={13} /> : <Lock size={13} />}
                        </button>
                      )}
                    </span>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => addSlot(item.id)}
                  >
                    <Plus size={13} /> Tambah 04:00 PM
                  </Button>
                </div>
              )}
            </div>
            <div className={`day-status${item.available ? ' day-status-open' : ''}`}>
              <i /> {item.available ? 'Available' : 'Unavailable'}
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
