import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, FileText, UsersRound } from 'lucide-react'
import { Link } from 'react-router'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { queueData } from '../../mocks/queueData.js'
import { formatReadableToday } from '../../utils/clock.js'

const TODAY_LABEL = formatReadableToday('en-US').toUpperCase()

const weeklyBars = [
  { day: 'MON', value: 54 }, { day: 'TUE', value: 77 }, { day: 'WED', value: 63 },
  { day: 'THU', value: 92 }, { day: 'FRI', value: 70 }, { day: 'SAT', value: 34 }, { day: 'SUN', value: 23 },
]

export default function Dashboard() {
  const today = TODAY_LABEL

  return (
    <>
      <PageHeader eyebrow={today} title="Good morning, Jordan." description="A clear view of today’s campus services and student requests." action={<button className="button button-outline"><CalendarDays size={16} /> Today <span>⌄</span></button>} />
      <div className="dashboard-stats admin-stats">
        <article className="stat-card"><span className="stat-label">ANTREAN AKTIF</span><strong>12</strong><small>Lintas layanan</small></article>
        <article className="stat-card"><span className="stat-label">RATA-RATA TUNGGU</span><strong>14 <em>mnt</em></strong><small>Estimasi layanan</small></article>
        <article className="stat-card"><span className="stat-label">APPOINTMENT HARI INI</span><strong>08</strong><small>5 terkonfirmasi</small></article>
        <article className="stat-card"><span className="stat-label">PENGAJUAN SURAT</span><strong>06</strong><small>2 perlu ditinjau</small></article>
      </div>
      <div className="admin-dashboard-grid">
        <section className="content-card chart-card"><div className="card-heading"><div><span className="eyebrow">CAMPUS ACTIVITY</span><h2>Service volume</h2></div><button className="select-small">This week <span>⌄</span></button></div><div className="chart-summary"><strong>246</strong><span>students served this week <i>+12.8%</i></span></div><div className="bar-chart" aria-label="Weekly service volume chart">{weeklyBars.map((bar) => <div className="chart-column" key={bar.day}><div className="chart-bar-track"><span style={{ height: `${bar.value}%` }} /></div><small>{bar.day}</small></div>)}</div></section>
        <section className="content-card service-health-card"><div className="card-heading"><div><span className="eyebrow">LIVE RIGHT NOW</span><h2>Service health</h2></div><span className="live-tag"><i /> LIVE</span></div><div className="service-health-list"><div><span className="health-mark health-green"><UsersRound size={16} /></span><span><strong>Academic advising</strong><small>Student Success · Room 204</small></span><strong className="health-wait">12 <small>min</small></strong></div><div><span className="health-mark health-yellow"><FileText size={16} /></span><span><strong>Student records</strong><small>Administration · Desk 1</small></span><strong className="health-wait">8 <small>min</small></strong></div><div><span className="health-mark health-pink"><UsersRound size={16} /></span><span><strong>Financial aid</strong><small>Student Services · Desk 3</small></span><StatusBadge>Closed</StatusBadge></div></div><Link className="card-bottom-link" to="/admin/queue">Manage queue <ArrowRight size={14} /></Link></section>
        <section className="content-card admin-queue-card"><div className="card-heading"><div><span className="eyebrow">UP NEXT</span><h2>Queue overview</h2></div><Link className="card-arrow-link" to="/admin/queue">See queue <ArrowRight size={14} /></Link></div><div className="mini-queue-list">{queueData.slice(0, 3).map((person) => <div key={person.number}><span className="mini-ticket">{person.number}</span><span className="mini-person"><strong>{person.name}</strong><small>{person.service}</small></span><StatusBadge>{person.status}</StatusBadge></div>)}</div></section>
        <section className="content-card admin-todo-card"><div className="card-heading"><div><span className="eyebrow">NEEDS A LOOK</span><h2>Quick follow-ups</h2></div><span className="todo-count">2</span></div><Link className="todo-row" to="/admin/letters"><span className="todo-mark">!</span><span><strong>Letter requests need review</strong><small>2 requests have been waiting since yesterday</small></span><ArrowUpRight size={15} /></Link><Link className="todo-row" to="/admin/appointments"><span className="todo-mark todo-mark-blue">•</span><span><strong>Appointments to confirm</strong><small>3 students are waiting for confirmation</small></span><ArrowUpRight size={15} /></Link></section>
      </div>
    </>
  )
}
