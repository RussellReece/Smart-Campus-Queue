import { ArrowRight, CalendarDays } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { KalenderIllustration } from '../../assets/illustrations/Illustrations.jsx'
import AppointmentCard from '../../components/ui/AppointmentCard.jsx'
import AttentionBanner from '../../components/ui/AttentionBanner.jsx'
import Card from '../../components/ui/Card.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getAppointments } from '../../services/appointmentService.js'
import { getDemoUser } from '../../services/authService.js'
import { getLecturerAvailability } from '../../services/availabilityService.js'
import { getPreviousLoginAt } from '../../services/notificationSessionService.js'
import { formatReadableToday, todayDateString } from '../../utils/clock.js'

function getActiveLecturerId() {
  const user = getDemoUser()
  return user?.role === 'lecturer' && user.id ? user.id : 'LEC-001'
}

function loadLecturerData() {
  const lecturerId = getActiveLecturerId()
  const appointments = getAppointments()
  const availability = getLecturerAvailability(lecturerId)
  const previousLoginAt = getPreviousLoginAt('lecturer')
  return { lecturerId, appointments, availability, previousLoginAt }
}

function buildLecturerAttentionItems(appointments, previousLoginAt, lecturerId = 'LEC-001') {
  const newBookings = appointments.filter((appt) => {
    if (appt.status !== 'confirmed') return false
    if (appt.lecturer_id && appt.lecturer_id !== lecturerId) return false
    const createdAt = appt.status_history?.[0]?.at || appt.created_at || ''
    if (!createdAt || !previousLoginAt) return false
    return Date.parse(createdAt) > Date.parse(previousLoginAt)
  })

  if (newBookings.length === 0) return []

  const first = newBookings[0]
  return [
    {
      id: `lec-new-bookings-${newBookings.length}`,
      severity: 'warning',
      title: `${newBookings.length} booking baru sejak login terakhir`,
      description:
        newBookings.length === 1
          ? `${first.student_name} menjadwalkan konsultasi pada ${first.date} pukul ${first.time} WIB.`
          : `Terbaru: ${first.student_name} pada ${first.date} pukul ${first.time} WIB dan ${newBookings.length - 1} lainnya.`,
      actionLabel: 'Lihat appointment',
      actionTo: '/lecturer/appointments',
    },
  ]
}

export default function LecturerDashboard() {
  const [state, setState] = useState(() => {
    try {
      const data = loadLecturerData()
      return { loading: false, error: '', ...data }
    } catch {
      return {
        loading: false,
        error: 'Gagal memuat data jadwal bimbingan dosen.',
        appointments: [],
        availability: { rules: [], exceptions: [], slots: [] },
      }
    }
  })

  const refreshData = useCallback(() => {
    try {
      const data = loadLecturerData()
      setState({ loading: false, error: '', ...data })
    } catch {
      setState((s) => ({
        ...s,
        loading: false,
        error: 'Gagal memuat data jadwal bimbingan dosen.',
      }))
    }
  }, [])

  usePolling(refreshData, 10000, true, { syncStorageWhenHidden: true })

  useEffect(() => {
    window.addEventListener('smartcampus-notifications-updated', refreshData)
    return () => window.removeEventListener('smartcampus-notifications-updated', refreshData)
  }, [refreshData])

  function handleRetry() {
    setState((s) => ({ ...s, loading: true, error: '' }))
    refreshData()
  }

  const todayIso = todayDateString()
  const todayReadable = formatReadableToday('id-ID').toUpperCase()
  const attentionItems = buildLecturerAttentionItems(
    state.appointments,
    state.previousLoginAt,
    state.lecturerId,
  )
  const confirmed = state.appointments
    .filter((a) => a.status === 'confirmed')
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))

  const todayAppointments = confirmed.filter((a) => a.date === todayIso)
  const upcomingAppointments = confirmed.filter((a) => a.date > todayIso)
  const nextAppointment = upcomingAppointments[0] || null

  const allSlots = state.availability?.slots || []
  const openSlots = allSlots.filter((s) => s.status === 'available' && s.date >= todayIso)
  const activeRules = (state.availability?.rules || []).filter((r) => r.is_active !== false)

  return (
    <>
      <PageHeader
        eyebrow={todayReadable}
        title="Ringkasan Portal Dosen"
        description="Pantau jadwal bimbingan hari ini, appointment berikutnya, dan slot konsultasi terbuka."
        action={
          <Link className="button button-primary" to="/lecturer/availability">
            <CalendarDays size={16} /> Atur ketersediaan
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
            title="Gagal memuat dashboard dosen"
            description={state.error}
            onRetry={handleRetry}
          />
        </Card>
      ) : (
        <div className="portal-sections-stack">
          <AttentionBanner items={attentionItems} />

          <div className="dashboard-lower-grid">
            <Card className="content-card">
              <div className="card-heading">
                <div>
                  <span className="eyebrow">JADWAL HARI INI ({todayIso})</span>
                  <h2>Bimbingan Hari Ini</h2>
                </div>
                <Link className="card-arrow-link" to="/lecturer/appointments">
                  Semua appointment <ArrowRight size={14} />
                </Link>
              </div>

              <div className="portal-card-body">
                {todayAppointments.length === 0 ? (
                  <EmptyState
                    illustration={<KalenderIllustration />}
                    title="Tidak ada bimbingan hari ini"
                    description="Belum ada sesi konsultasi yang terjadwal pada hari ini."
                    action={
                      <Link className="button button-outline" to="/lecturer/appointments">
                        Lihat semua appointment
                      </Link>
                    }
                  />
                ) : (
                  <div className="lecturer-appt-grid">
                    {todayAppointments.map((item) => (
                      <AppointmentCard
                        key={item.id}
                        appointmentId={item.id}
                        date={item.date}
                        time={item.time}
                        lecturerName={`${item.student_name} (NIM ${item.nim})`}
                        personLabel="MAHASISWA"
                        topic={item.topic}
                        status={item.status}
                      />
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card className="content-card">
              <div className="card-heading">
                <div>
                  <span className="eyebrow">SLOT KONSULTASI (4 MINGGU)</span>
                  <h2>Slot Terbuka</h2>
                </div>
                <Link className="card-arrow-link" to="/lecturer/availability">
                  Kelola slot <ArrowRight size={14} />
                </Link>
              </div>

              <div className="portal-card-body">
                <div className="summary-block-box">
                  <div className="lecturer-slots-summary">
                    <strong className="num lecturer-slots-number">{openSlots.length}</strong>
                    <span>slot tersedia dari {activeRules.length} aturan mingguan aktif</span>
                  </div>
                  <p className="summary-block-copy">
                    Mahasiswa dapat langsung memesan slot yang berstatus tersedia. Tambahkan
                    pengecualian libur bila Anda berhalangan hadir.
                  </p>
                  <div className="card-inline-actions">
                    <Link className="button button-outline button-sm" to="/lecturer/availability">
                      Atur aturan & libur <ArrowRight size={14} />
                    </Link>
                    <Link className="button button-outline button-sm" to="/lecturer/students">
                      Daftar mahasiswa bimbingan
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card className="content-card">
            <div className="card-heading">
              <div>
                <span className="eyebrow">AGENDA MENDATANG</span>
                <h2>Appointment Berikutnya</h2>
              </div>
              <Link className="card-arrow-link" to="/lecturer/appointments">
                Kelola ({confirmed.length} aktif) <ArrowRight size={14} />
              </Link>
            </div>

            <div className="portal-card-body">
              {nextAppointment ? (
                <AppointmentCard
                  appointmentId={nextAppointment.id}
                  date={nextAppointment.date}
                  time={nextAppointment.time}
                  lecturerName={`${nextAppointment.student_name} (NIM ${nextAppointment.nim})`}
                  personLabel="MAHASISWA"
                  topic={nextAppointment.topic}
                  status={nextAppointment.status}
                >
                  <div className="card-inline-actions">
                    <Link className="button button-outline button-sm" to="/lecturer/appointments">
                      Buka daftar appointment <ArrowRight size={14} />
                    </Link>
                  </div>
                </AppointmentCard>
              ) : (
                <EmptyState
                  illustration={<KalenderIllustration />}
                  title="Belum ada appointment mendatang"
                  description="Belum ada jadwal bimbingan baru setelah hari ini."
                  action={
                    <Link className="button button-outline" to="/lecturer/availability">
                      Periksa ketersediaan slot
                    </Link>
                  }
                />
              )}
            </div>
          </Card>
        </div>
      )}
    </>
  )
}
