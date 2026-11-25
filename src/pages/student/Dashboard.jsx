import { ArrowRight, CalendarDays, Clock3, FileText, Plus, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { appointments } from '../../mocks/appointmentData.js'
import { daysUntilDate, formatDateParts, formatReadableToday } from '../../utils/clock.js'

const TODAY_LABEL = formatReadableToday('id-ID').toUpperCase()

export default function Dashboard() {
  const nextAppointment = appointments[0]
  const today = TODAY_LABEL
  const daysUntil = daysUntilDate(nextAppointment.date)
  const dateParts = formatDateParts(nextAppointment.date, 'id-ID')

  return (
    <>
      <PageHeader eyebrow={today} title="Selamat pagi, Andi." description="Berikut ringkasan aktivitas kampusmu hari ini." action={<Link className="button button-primary" to="/student/booking"><Plus size={17} /> Book a meeting</Link>} />
      <section className="welcome-banner"><div className="welcome-copy"><span><Sparkles size={14} /> PORTAL MAHASISWA</span><h2>Ringkasan jadwal hari ini.</h2><p>Pantau jadwal bimbingan dan status pengajuan surat Anda.</p><Link to="/student/booking">Jadwalkan bimbingan <ArrowRight size={15} /></Link></div></section>
      <div className="dashboard-stats">
        <article className="stat-card"><span className="stat-label">APPOINTMENT MENDATANG</span><strong>02</strong><small>{daysUntil === 0 ? 'Jadwal hari ini' : `${daysUntil} hari lagi`}</small></article>
        <article className="stat-card"><span className="stat-label">RIWAYAT SELESAI</span><strong>04</strong><small>Semester berjalan</small></article>
        <article className="stat-card"><span className="stat-label">PENGAJUAN SURAT</span><strong>01</strong><small>1 surat sedang diproses</small></article>
      </div>
      <div className="dashboard-lower-grid">
        <section className="content-card next-appointment-card">
          <div className="card-heading"><div><span className="eyebrow">COMING UP NEXT</span><h2>Your next appointment</h2></div><Link className="card-arrow-link" to="/student/appointments">See all <ArrowRight size={14} /></Link></div>
          <div className="appointment-feature"><div className="date-tile"><span>{dateParts.month}</span><strong>{dateParts.day}</strong><small>{dateParts.weekday}</small></div><div className="appointment-feature-copy"><h3>{nextAppointment.subject}</h3><span>{nextAppointment.person} · {nextAppointment.type}</span><div className="appointment-time"><Clock3 size={14} /> {nextAppointment.time} <span>·</span> In person</div></div><StatusBadge>{nextAppointment.status}</StatusBadge></div>
        </section>
        <section className="content-card quick-actions-card">
          <div className="card-heading"><div><span className="eyebrow">GET AHEAD</span><h2>Quick actions</h2></div></div>
          <div className="quick-action-list"><Link to="/student/booking"><span className="quick-action-icon"><CalendarDays size={17} /></span><span><strong>Book an appointment</strong><small>Find time with a lecturer</small></span><ArrowRight size={15} /></Link><Link to="/student/letters"><span className="quick-action-icon quick-action-green"><FileText size={17} /></span><span><strong>Request a letter</strong><small>Enrollment, transcripts & more</small></span><ArrowRight size={15} /></Link></div>
        </section>
      </div>
    </>
  )
}
