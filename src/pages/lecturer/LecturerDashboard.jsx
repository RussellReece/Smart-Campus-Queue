import { ArrowRight, CalendarDays, Clock3, UsersRound } from 'lucide-react'
import { Link } from 'react-router'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { formatReadableToday } from '../../utils/clock.js'

const today = formatReadableToday('id-ID')

const todayAppointments = [
  { time: '10:30', student: 'Andi Pratama', topic: 'Perencanaan mata kuliah', status: 'Confirmed' },
  { time: '13:00', student: 'Siti Rahma', topic: 'Konsultasi tugas akhir', status: 'Pending' },
]

export default function LecturerDashboard() {
  return (
    <>
      <PageHeader
        eyebrow={today.toUpperCase()}
        title="Selamat datang, Dr. Budi."
        description="Ringkasan bimbingan dan jadwal Anda hari ini."
        action={<Link className="button button-outline" to="/lecturer/availability"><CalendarDays size={16} /> Atur jadwal</Link>}
      />
      <div className="dashboard-stats">
        <Card className="stat-card"><span className="stat-label">BIMBINGAN HARI INI</span><strong>02</strong><small>1 jadwal berikutnya pukul 10:30</small></Card>
        <Card className="stat-card"><span className="stat-label">PERMINTAAN MENUNGGU</span><strong>03</strong><small>Perlu ditinjau</small></Card>
        <Card className="stat-card"><span className="stat-label">MAHASISWA BIMBINGAN</span><strong>18</strong><small>Semester berjalan</small></Card>
      </div>
      <Card className="content-card">
        <div className="card-heading">
          <div><span className="eyebrow">JADWAL HARI INI</span><h2>Waktu untuk membimbing</h2></div>
          <Link className="card-arrow-link" to="/lecturer/appointments">Lihat semua <ArrowRight size={14} /></Link>
        </div>
        <div className="mini-queue-list">
          {todayAppointments.map((item) => (
            <div key={`${item.time}-${item.student}`}>
              <span className="mini-ticket">{item.time}</span>
              <span className="mini-person"><strong>{item.student}</strong><small>{item.topic}</small></span>
              <StatusBadge>{item.status}</StatusBadge>
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
