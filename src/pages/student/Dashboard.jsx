import { ArrowRight, Bell, CalendarDays, FileText, Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  KalenderIllustration,
  SuratIllustration,
} from '../../assets/illustrations/Illustrations.jsx'
import AppointmentCard from '../../components/ui/AppointmentCard.jsx'
import AttentionBanner from '../../components/ui/AttentionBanner.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getAppointments } from '../../services/appointmentService.js'
import { getLetters } from '../../services/letterService.js'
import { getNotifications } from '../../services/notificationService.js'
import { formatReadableToday, formatTimeShort } from '../../utils/clock.js'

function loadStudentSummary() {
  const appointments = getAppointments()
  const letters = getLetters()
  const notifications = getNotifications()
  return { appointments, letters, notifications }
}

function buildStudentAttentionItems(appointments, letters) {
  const items = []

  const readyLetters = letters.filter((l) => l.status === 'ready_for_pickup')
  for (const letter of readyLetters) {
    items.push({
      id: `stu-ready-${letter.id}`,
      severity: 'warning',
      title: `Surat siap diambil (${letter.id})`,
      description: `${letter.type} sudah siap diambil di loket Tata Usaha.`,
      actionLabel: 'Ambil antrean Tata Usaha',
      actionTo: `/queue?service=tu&ref=${encodeURIComponent(letter.id)}`,
    })
  }

  const revisionLetters = letters.filter((l) => l.status === 'revision')
  for (const letter of revisionLetters) {
    items.push({
      id: `stu-rev-${letter.id}`,
      severity: 'urgent',
      title: `Surat perlu revisi (${letter.id})`,
      description: letter.note || `${letter.type} memerlukan perbaikan sebelum diproses kembali.`,
      actionLabel: 'Kirim ulang',
      actionTo: `/student/letters?aksi=kirim-ulang&surat=${encodeURIComponent(letter.id)}`,
    })
  }

  const cancelledByLecturer = appointments.filter((a) => a.status === 'cancelled_by_lecturer')
  for (const appt of cancelledByLecturer) {
    items.push({
      id: `stu-cancel-${appt.id}`,
      severity: 'urgent',
      title: `Appointment ${appt.id} dibatalkan dosen`,
      description: `${appt.lecturer_name} membatalkan jadwal ${appt.date} ${appt.time} WIB.${appt.cancel_reason ? ` Alasan: ${appt.cancel_reason}` : ''}`,
      actionLabel: 'Booking ulang',
      actionTo: '/student/booking',
    })
  }

  return items
}

export default function Dashboard() {
  const [state, setState] = useState(() => {
    try {
      const data = loadStudentSummary()
      return { loading: false, error: '', ...data }
    } catch {
      return {
        loading: false,
        error: 'Gagal memuat ringkasan data portal mahasiswa.',
        appointments: [],
        letters: [],
        notifications: [],
      }
    }
  })

  const refreshSummary = useCallback(() => {
    try {
      const data = loadStudentSummary()
      setState({ loading: false, error: '', ...data })
    } catch {
      setState((s) => ({
        ...s,
        loading: false,
        error: 'Gagal memuat ringkasan data portal mahasiswa.',
      }))
    }
  }, [])

  usePolling(refreshSummary, 10000, true, { syncStorageWhenHidden: true })

  useEffect(() => {
    window.addEventListener('smartcampus-notifications-updated', refreshSummary)
    return () => window.removeEventListener('smartcampus-notifications-updated', refreshSummary)
  }, [refreshSummary])

  function handleRetry() {
    setState((s) => ({ ...s, loading: true, error: '' }))
    refreshSummary()
  }

  const today = formatReadableToday('id-ID').toUpperCase()
  const attentionItems = buildStudentAttentionItems(state.appointments, state.letters)
  const activeAppointments = state.appointments
    .filter((a) => a.status === 'confirmed')
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
  const nextAppointment = activeAppointments[0] || null

  const sortedLetters = [...state.letters].sort((a, b) =>
    String(b.created_at || '').localeCompare(String(a.created_at || '')),
  )
  const latestLetter = sortedLetters[0] || null

  const unreadNotifications = state.notifications.filter((n) => !n.read_at && !n.read)
  const latestUnread = unreadNotifications[0] || null

  return (
    <>
      <PageHeader
        eyebrow={today}
        title="Ringkasan Portal Mahasiswa"
        description="Pantau jadwal bimbingan aktif, status surat terakhir, dan notifikasi Anda."
        action={
          <Link className="button button-primary" to="/student/booking">
            <Plus size={17} /> Booking dosen
          </Link>
        }
      />

      {state.loading ? (
        <Card className="content-card">
          <LoadingState lines={4} />
        </Card>
      ) : state.error ? (
        <Card className="content-card">
          <ErrorState
            illustration={<KalenderIllustration />}
            title="Gagal memuat dashboard mahasiswa"
            description={state.error}
            onRetry={handleRetry}
          />
        </Card>
      ) : (
        <div className="portal-sections-stack">
          <AttentionBanner items={attentionItems} />

          <section className="content-card" aria-label="Appointment aktif berikutnya">
            <div className="card-heading">
              <div>
                <span className="eyebrow">JADWAL BIMBINGAN AKTIF</span>
                <h2>Appointment Berikutnya</h2>
              </div>
              <Link className="card-arrow-link" to="/student/appointments">
                Lihat semua ({state.appointments.length}) <ArrowRight size={14} />
              </Link>
            </div>

            <div className="portal-card-body">
              {nextAppointment ? (
                <AppointmentCard
                  appointmentId={nextAppointment.id}
                  date={nextAppointment.date}
                  time={nextAppointment.time}
                  lecturerName={nextAppointment.lecturer_name}
                  topic={nextAppointment.topic}
                  status={nextAppointment.status}
                >
                  <div className="card-inline-actions">
                    <Link className="button button-outline button-sm" to="/student/appointments">
                      Kelola appointment <ArrowRight size={14} />
                    </Link>
                  </div>
                </AppointmentCard>
              ) : (
                <EmptyState
                  illustration={<KalenderIllustration />}
                  title="Belum ada appointment aktif"
                  description="Anda belum memiliki jadwal konsultasi dosen yang terkonfirmasi."
                  action={
                    <Link className="button button-outline" to="/student/booking">
                      <CalendarDays size={16} /> Booking dosen
                    </Link>
                  }
                />
              )}
            </div>
          </section>

          <div className="dashboard-lower-grid">
            <section className="content-card" aria-label="Status surat terakhir">
              <div className="card-heading">
                <div>
                  <span className="eyebrow">LAYANAN SURAT</span>
                  <h2>Status Surat Terakhir</h2>
                </div>
                <Link className="card-arrow-link" to="/student/letters">
                  Lihat riwayat <ArrowRight size={14} />
                </Link>
              </div>

              <div className="portal-card-body">
                {latestLetter ? (
                  <div className="summary-block-box">
                    <div className="summary-block-head">
                      <strong>
                        {latestLetter.type} ({latestLetter.id})
                      </strong>
                      <StatusBadge status={latestLetter.status} />
                    </div>
                    <p className="summary-block-copy">{latestLetter.purpose}</p>
                    {latestLetter.note && (
                      <p className="summary-block-note">Catatan Admin: {latestLetter.note}</p>
                    )}
                    <div className="card-inline-actions">
                      <Link className="button button-outline button-sm" to="/student/letters">
                        Buka halaman surat <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <EmptyState
                    illustration={<SuratIllustration />}
                    title="Belum ada pengajuan surat"
                    description="Ajukan surat keterangan aktif kuliah atau dokumen akademik lainnya."
                    action={
                      <Link className="button button-outline" to="/student/letters">
                        <FileText size={16} /> Ajukan surat
                      </Link>
                    }
                  />
                )}
              </div>
            </section>

            <section className="content-card" aria-label="Notifikasi belum dibaca">
              <div className="card-heading">
                <div>
                  <span className="eyebrow">NOTIFIKASI IN-APP</span>
                  <h2>Notifikasi Belum Dibaca</h2>
                </div>
                <span className="tabular-nums notif-count-pill">
                  <Bell size={14} aria-hidden="true" /> {unreadNotifications.length}
                </span>
              </div>

              <div className="portal-card-body">
                {latestUnread ? (
                  <div className="summary-block-box">
                    <div className="summary-block-head">
                      <strong>{latestUnread.title}</strong>
                      <span className="tabular-nums summary-block-time">
                        {formatTimeShort(latestUnread.created_at)}
                      </span>
                    </div>
                    <p className="summary-block-copy">{latestUnread.message}</p>
                    <div className="card-inline-actions">
                      <Link className="button button-outline button-sm" to="/student/appointments">
                        Lihat appointment
                      </Link>
                      <Link className="button button-outline button-sm" to="/student/letters">
                        Lihat surat
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="summary-block-box">
                    <strong>Semua notifikasi sudah dibaca</strong>
                    <p className="summary-block-copy">
                      Pemberitahuan pemanggilan tiket, perubahan surat, dan jadwal bimbingan akan
                      tampil di sini.
                    </p>
                    <div className="card-inline-actions">
                      <Link className="button button-outline button-sm" to="/queue">
                        Ambil antrean
                      </Link>
                      <Link className="button button-outline button-sm" to="/student/booking">
                        Booking dosen
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  )
}
