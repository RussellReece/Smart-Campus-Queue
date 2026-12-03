import { AlertTriangle, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { AntreanIllustration } from '../../assets/illustrations/Illustrations.jsx'
import Card from '../../components/ui/Card.jsx'
import {
  Appointments14DaysChart,
  LettersStatusChart,
  Tickets7DaysChart,
  TodayStatusChart,
  WaitServiceChart,
} from '../../components/ui/DashboardChart.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import LoadingState from '../../components/ui/LoadingState.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import usePolling from '../../hooks/usePolling.js'
import { getAdminDashboardSummary } from '../../services/dashboardService.js'
import { formatReadableToday, formatTimeShort } from '../../utils/clock.js'

function fetchSummary() {
  const res = getAdminDashboardSummary()
  if (!res || !res.ok) {
    throw new Error(res?.message || 'Gagal memuat ringkasan operasional Admin.')
  }
  return res.data
}

export default function Dashboard() {
  const [state, setState] = useState(() => {
    try {
      const summary = fetchSummary()
      return { loading: false, error: '', summary }
    } catch (err) {
      return {
        loading: false,
        error: err?.message || 'Gagal memuat ringkasan operasional Admin.',
        summary: null,
      }
    }
  })

  const reload = useCallback((showLoading = false) => {
    if (showLoading) {
      setState((prev) => ({ ...prev, loading: true, error: '' }))
    }
    try {
      const summary = fetchSummary()
      setState({ loading: false, error: '', summary })
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || 'Gagal memuat ringkasan operasional Admin.',
      }))
    }
  }, [])

  usePolling(() => reload(false), 10000, true)

  const todayLabel = formatReadableToday('id-ID').toUpperCase()
  const summary = state.summary
  const actionItems = summary?.action_items || []
  const todayStats = summary?.today_summary || {
    waiting_count: 0,
    serving_count: 0,
    completed_today_count: 0,
    avg_wait_minutes: null,
  }
  const charts = summary?.charts || {}

  return (
    <>
      <PageHeader
        eyebrow={todayLabel}
        title="Dashboard Operasional Admin"
        description="Pantau antrean loket, pengajuan surat, dan jadwal konsultasi lintas layanan."
        action={
          <button
            type="button"
            className="button button-outline button-sm"
            onClick={() => reload(true)}
          >
            <RefreshCw size={15} aria-hidden="true" /> Muat ulang
          </button>
        }
      />

      {state.loading ? (
        <Card className="content-card">
          <LoadingState lines={5} />
        </Card>
      ) : state.error ? (
        <Card className="content-card">
          <ErrorState
            illustration={<AntreanIllustration />}
            title="Gagal memuat dashboard Admin"
            description={state.error}
            onRetry={() => reload(true)}
          />
        </Card>
      ) : !summary || summary.is_empty ? (
        <Card className="content-card">
          <EmptyState
            illustration={<AntreanIllustration />}
            title="Belum ada data operasional"
            description="Data antrean, loket, surat, dan appointment masih kosong. Mulai dengan membuka loket atau mengelola layanan."
            action={
              <Link className="button button-primary" to="/admin/queues">
                Kelola antrean & loket <ArrowRight size={15} aria-hidden="true" />
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="admin-dashboard-stack">
          {/* 1. Panel Perlu tindakan (urutan pertama di ponsel & desktop) */}
          <section
            className="content-card admin-action-panel"
            aria-labelledby="admin-action-heading"
          >
            <div className="card-heading">
              <div>
                <span className="eyebrow">PRIORITAS OPERASIONAL</span>
                <h2 id="admin-action-heading">Perlu tindakan</h2>
              </div>
              <span className="admin-action-meta tabular-nums">
                {actionItems.length} item · Diperbarui {formatTimeShort(summary.generated_at)}
              </span>
            </div>

            {actionItems.length === 0 ? (
              <div className="admin-action-empty" role="status">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>Tidak ada yang perlu ditindak.</span>
              </div>
            ) : (
              <ul className="admin-action-list">
                {actionItems.map((item) => (
                  <li key={item.id} className="admin-action-row">
                    <Link
                      to={item.link}
                      className={`admin-action-link${item.severity === 'urgent' ? ' is-urgent' : ''}`}
                    >
                      <div className="admin-action-copy">
                        <div className="admin-action-title-row">
                          <span className="admin-action-tag">
                            <AlertTriangle size={13} aria-hidden="true" />
                            <span>{item.severity === 'urgent' ? 'Mendesak' : 'Tinjau'}</span>
                          </span>
                          <strong>{item.title}</strong>
                        </div>
                        <p>{item.detail}</p>
                      </div>
                      <span className="admin-action-cta">
                        {item.cta_label || 'Tindak lanjuti'} <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 2. Ringkasan hari ini (4 angka bermakna, tanpa ikon dekoratif / kartu pastel) */}
          <section aria-labelledby="admin-today-heading">
            <div className="admin-section-intro">
              <span className="eyebrow">KINERJA HARIAN</span>
              <h2 id="admin-today-heading">Ringkasan hari ini</h2>
            </div>
            <div className="admin-kpi-strip">
              <article className="admin-kpi-cell">
                <span className="admin-kpi-label">TIKET MENUNGGU</span>
                <strong className="num admin-kpi-value">{todayStats.waiting_count}</strong>
                <span className="admin-kpi-sub">Antrean menunggu panggilan</span>
              </article>
              <article className="admin-kpi-cell">
                <span className="admin-kpi-label">SEDANG DILAYANI</span>
                <strong className="num admin-kpi-value">{todayStats.serving_count}</strong>
                <span className="admin-kpi-sub">Aktif di loket saat ini</span>
              </article>
              <article className="admin-kpi-cell">
                <span className="admin-kpi-label">SELESAI HARI INI</span>
                <strong className="num admin-kpi-value">{todayStats.completed_today_count}</strong>
                <span className="admin-kpi-sub">Tiket telah dituntaskan</span>
              </article>
              <article className="admin-kpi-cell">
                <span className="admin-kpi-label">RATA-RATA WAKTU TUNGGU</span>
                <strong className="num admin-kpi-value">
                  {todayStats.avg_wait_minutes !== null ? (
                    <>
                      {todayStats.avg_wait_minutes} <em>mnt</em>
                    </>
                  ) : (
                    '—'
                  )}
                </strong>
                <span className="admin-kpi-sub">
                  {todayStats.avg_wait_minutes !== null
                    ? 'Dari tiket terpanggil hari ini'
                    : 'Belum ada sampel panggilan'}
                </span>
              </article>
            </div>
          </section>

          {/* 3. Lima grafik operasional SVG/CSS */}
          <section aria-labelledby="admin-charts-heading">
            <div className="admin-section-intro">
              <span className="eyebrow">ANALITIK LAYANAN</span>
              <h2 id="admin-charts-heading">Grafik Operasional</h2>
            </div>
            <div className="admin-charts-grid">
              <Tickets7DaysChart data={charts.tickets_last_7_days || []} />
              <TodayStatusChart data={charts.today_status_distribution || []} />
              <WaitServiceChart data={charts.wait_and_service_by_service || []} />
              <Appointments14DaysChart data={charts.appointments_next_14_days || []} />
              <LettersStatusChart data={charts.letters_by_status || []} />
            </div>
          </section>
        </div>
      )}
    </>
  )
}
