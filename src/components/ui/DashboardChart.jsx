import { Table2, BarChart3 } from 'lucide-react'
import { useId, useState } from 'react'
import { STATUS_MAP } from '../../constants/status.js'

function ChartFigure({ title, subtitle, ariaSummary, tableHeaders, tableRows, emptyMessage, children }) {
  const [showTable, setShowTable] = useState(false)
  const tableId = useId()
  const isEmpty = !Array.isArray(tableRows) || tableRows.length === 0

  return (
    <figure className="chart-figure">
      <div className="chart-figure-head">
        <figcaption className="chart-caption">
          <strong className="chart-title">{title}</strong>
          {subtitle && <span className="chart-subtitle">{subtitle}</span>}
        </figcaption>
        {!isEmpty && (
          <button
            type="button"
            className="button button-outline button-sm chart-toggle-btn"
            aria-expanded={showTable}
            aria-controls={tableId}
            onClick={() => setShowTable((prev) => !prev)}
          >
            {showTable ? (
              <>
                <BarChart3 size={14} aria-hidden="true" /> Lihat sebagai grafik
              </>
            ) : (
              <>
                <Table2 size={14} aria-hidden="true" /> Lihat sebagai tabel
              </>
            )}
          </button>
        )}
      </div>

      {isEmpty ? (
        <p className="chart-empty-note">{emptyMessage || 'Belum ada data untuk ditampilkan.'}</p>
      ) : showTable ? (
        <div id={tableId} className="chart-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {tableHeaders.map((header) => (
                  <th key={header} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, idx) => (
                <tr key={row.key || idx}>
                  {row.cells.map((cell, cellIdx) => (
                    <td key={cellIdx} className={cellIdx > 0 ? 'tabular-nums' : undefined}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-canvas" role="img" aria-label={ariaSummary}>
          {children}
        </div>
      )}
    </figure>
  )
}

export function Tickets7DaysChart({ data = [] }) {
  const uid = useId()
  const tuPatternId = `pat-tu-${uid}`
  const hasAny = data.some((d) => d.total > 0)
  const maxVal = Math.max(1, ...data.map((d) => d.total))
  const total7Days = data.reduce((sum, d) => sum + d.total, 0)
  const totalPmb = data.reduce((sum, d) => sum + d.pmb, 0)
  const totalTu = data.reduce((sum, d) => sum + d.tu, 0)

  const tableRows = hasAny
    ? data.map((d) => ({
        key: d.date,
        cells: [`${d.label} (${d.date})`, d.pmb, d.tu, d.total],
      }))
    : []

  const chartW = 560
  const chartH = 210
  const padTop = 24
  const padBottom = 34
  const padLeft = 28
  const padRight = 12
  const innerW = chartW - padLeft - padRight
  const innerH = chartH - padTop - padBottom
  const colW = data.length > 0 ? innerW / data.length : innerW
  const barW = Math.min(40, colW * 0.56)

  return (
    <ChartFigure
      title="Tiket 7 hari terakhir per layanan"
      subtitle="Gabungan riwayat 6 hari seed demo dan antrean hari ini"
      ariaSummary={`Grafik tiket 7 hari terakhir: total ${total7Days} tiket, terdiri dari ${totalPmb} Informasi PMB dan ${totalTu} Tata Usaha.`}
      tableHeaders={['Tanggal', 'Informasi PMB', 'Tata Usaha', 'Total']}
      tableRows={tableRows}
      emptyMessage="Belum ada data tiket 7 hari terakhir."
    >
      <div className="chart-legend" aria-hidden="true">
        <span className="chart-legend-item">
          <span className="legend-swatch swatch-pmb" /> Informasi PMB ({totalPmb})
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch swatch-tu" /> Tata Usaha ({totalTu})
        </span>
      </div>
      <svg className="chart-svg" viewBox={`0 0 ${chartW} ${chartH}`} aria-hidden="true">
        <defs>
          <pattern id={tuPatternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--color-teal)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-card)" strokeWidth="2" />
          </pattern>
        </defs>
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + innerH * (1 - ratio)
          const val = Math.round(maxVal * ratio)
          return (
            <g key={ratio}>
              <line x1={padLeft} y1={y} x2={chartW - padRight} y2={y} stroke="var(--color-line)" strokeDasharray="3 3" />
              <text x={padLeft - 6} y={y + 4} textAnchor="end" className="chart-axis-text">
                {val}
              </text>
            </g>
          )
        })}
        {data.map((d, idx) => {
          const x = padLeft + idx * colW + (colW - barW) / 2
          const pmbH = (d.pmb / maxVal) * innerH
          const tuH = (d.tu / maxVal) * innerH
          const otherH = ((d.other || 0) / maxVal) * innerH
          const yPmb = padTop + innerH - pmbH
          const yTu = yPmb - tuH
          const yOther = yTu - otherH
          const yTop = yOther
          return (
            <g key={d.date}>
              {d.pmb > 0 && (
                <rect x={x} y={yPmb} width={barW} height={pmbH} fill="var(--color-cobalt)" rx="2" />
              )}
              {d.tu > 0 && (
                <rect x={x} y={yTu} width={barW} height={tuH} fill={`url(#${tuPatternId})`} rx="2" />
              )}
              {d.other > 0 && (
                <rect x={x} y={yOther} width={barW} height={otherH} fill="var(--color-ink-muted)" rx="2" />
              )}
              <text x={x + barW / 2} y={Math.max(14, yTop - 6)} textAnchor="middle" className="chart-val-text">
                {d.total}
              </text>
              <text x={x + barW / 2} y={chartH - 10} textAnchor="middle" className="chart-axis-text">
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
    </ChartFigure>
  )
}

const STATUS_PATTERN_CLASS = {
  waiting: 'bar-tone-neutral',
  called: 'bar-tone-call',
  serving: 'bar-tone-cobalt',
  completed: 'bar-tone-success',
  skipped: 'bar-tone-warning',
  cancelled: 'bar-tone-danger',
  submitted: 'bar-tone-neutral',
  processing: 'bar-tone-cobalt',
  revision: 'bar-tone-warning',
  ready_for_pickup: 'bar-tone-teal',
  rejected: 'bar-tone-danger',
  cancelled_by_student: 'bar-tone-muted',
}

export function TodayStatusChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0)
  const maxVal = Math.max(1, ...data.map((item) => item.count))
  const summaryParts = data
    .filter((item) => item.count > 0)
    .map((item) => `${STATUS_MAP[item.status]?.label || item.status} ${item.count}`)

  const tableRows =
    total > 0
      ? data.map((item) => ({
          key: item.status,
          cells: [
            STATUS_MAP[item.status]?.label || item.status,
            item.count,
            `${Math.round((item.count / total) * 100)}%`,
          ],
        }))
      : []

  return (
    <ChartFigure
      title="Sebaran status tiket hari ini"
      subtitle={`Total ${total} tiket operasional hari ini`}
      ariaSummary={
        total > 0
          ? `Sebaran status tiket hari ini (${total} tiket): ${summaryParts.join(', ')}.`
          : 'Belum ada tiket hari ini.'
      }
      tableHeaders={['Status', 'Jumlah', 'Persentase']}
      tableRows={tableRows}
      emptyMessage="Belum ada tiket antrean tercatat hari ini."
    >
      <div className="hbar-list" aria-hidden="true">
        {data.map((item) => {
          const pct = Math.round((item.count / maxVal) * 100)
          const share = total > 0 ? Math.round((item.count / total) * 100) : 0
          const label = STATUS_MAP[item.status]?.label || item.status
          const tone = STATUS_PATTERN_CLASS[item.status] || 'bar-tone-neutral'
          return (
            <div key={item.status} className="hbar-row">
              <div className="hbar-meta">
                <span className="hbar-label">{label}</span>
                <span className="hbar-value tabular-nums">
                  {item.count} ({share}%)
                </span>
              </div>
              <div className="hbar-track">
                <div className={`hbar-fill ${tone}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </ChartFigure>
  )
}

export function WaitServiceChart({ data = [] }) {
  const hasSamples = data.some((d) => d.sample_count > 0)
  const maxMin = Math.max(
    1,
    ...data.flatMap((d) => [d.avg_wait_minutes || 0, d.avg_service_minutes || 0])
  )

  const summaryParts = data.map(
    (d) => `${d.service_name}: tunggu ${d.avg_wait_minutes} menit, layanan ${d.avg_service_minutes} menit`
  )

  const tableRows = hasSamples
    ? data.map((d) => ({
        key: d.service_id,
        cells: [d.service_name, `${d.avg_wait_minutes} mnt`, `${d.avg_service_minutes} mnt`, d.sample_count],
      }))
    : []

  return (
    <ChartFigure
      title="Rata-rata waktu tunggu & durasi layanan"
      subtitle="Perbandingan menit per layanan (berdasarkan tiket dengan waktu lengkap)"
      ariaSummary={
        hasSamples
          ? `Rata-rata waktu tunggu dan durasi layanan: ${summaryParts.join('; ')}.`
          : 'Belum ada data durasi tunggu dan layanan.'
      }
      tableHeaders={['Layanan', 'Rata-rata tunggu', 'Durasi layanan', 'Sampel']}
      tableRows={tableRows}
      emptyMessage="Belum ada sampel waktu tunggu dan durasi layanan."
    >
      <div className="chart-legend" aria-hidden="true">
        <span className="chart-legend-item">
          <span className="legend-swatch swatch-pmb" /> Waktu tunggu (mnt)
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch swatch-tu" /> Durasi layanan (mnt)
        </span>
      </div>
      <div className="dual-bar-list" aria-hidden="true">
        {data.map((d) => {
          const waitPct = Math.round(((d.avg_wait_minutes || 0) / maxMin) * 100)
          const svcPct = Math.round(((d.avg_service_minutes || 0) / maxMin) * 100)
          return (
            <div key={d.service_id} className="dual-bar-group">
              <div className="dual-bar-head">
                <strong>{d.service_name}</strong>
                <span className="tabular-nums">{d.sample_count} sampel</span>
              </div>
              <div className="dual-bar-item">
                <span className="dual-bar-tag">Tunggu</span>
                <div className="hbar-track">
                  <div className="hbar-fill bar-tone-cobalt" style={{ width: `${waitPct}%` }} />
                </div>
                <span className="dual-bar-num tabular-nums">{d.avg_wait_minutes} mnt</span>
              </div>
              <div className="dual-bar-item">
                <span className="dual-bar-tag">Layanan</span>
                <div className="hbar-track">
                  <div className="hbar-fill bar-tone-teal" style={{ width: `${svcPct}%` }} />
                </div>
                <span className="dual-bar-num tabular-nums">{d.avg_service_minutes} mnt</span>
              </div>
            </div>
          )
        })}
      </div>
    </ChartFigure>
  )
}

export function Appointments14DaysChart({ data = [] }) {
  const uid = useId()
  const cancelPatternId = `pat-cancel-${uid}`
  const total14 = data.reduce((sum, d) => sum + d.total, 0)
  const maxVal = Math.max(1, ...data.map((d) => d.total))

  const tableRows =
    total14 > 0
      ? data.map((d) => ({
          key: d.date,
          cells: [`${d.label} (${d.date})`, d.confirmed, d.completed, d.cancelled, d.total],
        }))
      : []

  const chartW = 560
  const chartH = 200
  const padTop = 24
  const padBottom = 34
  const padLeft = 26
  const padRight = 10
  const innerW = chartW - padLeft - padRight
  const innerH = chartH - padTop - padBottom
  const colW = data.length > 0 ? innerW / data.length : innerW
  const barW = Math.min(22, colW * 0.65)

  return (
    <ChartFigure
      title="Appointment 14 hari ke depan"
      subtitle={`Total ${total14} sesi terjadwal dalam 14 hari mendatang`}
      ariaSummary={
        total14 > 0
          ? `Grafik appointment 14 hari ke depan: total ${total14} appointment.`
          : 'Belum ada appointment dalam 14 hari ke depan.'
      }
      tableHeaders={['Tanggal', 'Terkonfirmasi', 'Selesai', 'Dibatalkan', 'Total']}
      tableRows={tableRows}
      emptyMessage="Belum ada appointment terjadwal dalam 14 hari ke depan."
    >
      <div className="chart-legend" aria-hidden="true">
        <span className="chart-legend-item">
          <span className="legend-swatch swatch-pmb" /> Terkonfirmasi
        </span>
        <span className="chart-legend-item">
          <span className="legend-swatch swatch-danger" /> Dibatalkan
        </span>
      </div>
      <svg className="chart-svg" viewBox={`0 0 ${chartW} ${chartH}`} aria-hidden="true">
        <defs>
          <pattern id={cancelPatternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="var(--color-danger)" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-card)" strokeWidth="2" />
          </pattern>
        </defs>
        {[0, 1].map((ratio) => {
          const y = padTop + innerH * (1 - ratio)
          const val = Math.round(maxVal * ratio)
          return (
            <g key={ratio}>
              <line x1={padLeft} y1={y} x2={chartW - padRight} y2={y} stroke="var(--color-line)" strokeDasharray="3 3" />
              <text x={padLeft - 6} y={y + 4} textAnchor="end" className="chart-axis-text">
                {val}
              </text>
            </g>
          )
        })}
        {data.map((d, idx) => {
          const x = padLeft + idx * colW + (colW - barW) / 2
          const activeCount = d.confirmed + d.completed
          const activeH = (activeCount / maxVal) * innerH
          const cancelH = (d.cancelled / maxVal) * innerH
          const yActive = padTop + innerH - activeH
          const yCancel = yActive - cancelH
          return (
            <g key={d.date}>
              {activeCount > 0 && (
                <rect x={x} y={yActive} width={barW} height={activeH} fill="var(--color-cobalt)" rx="2" />
              )}
              {d.cancelled > 0 && (
                <rect x={x} y={yCancel} width={barW} height={cancelH} fill={`url(#${cancelPatternId})`} rx="2" />
              )}
              {d.total > 0 && (
                <text x={x + barW / 2} y={Math.max(14, yCancel - 5)} textAnchor="middle" className="chart-val-text">
                  {d.total}
                </text>
              )}
              {idx % 2 === 0 && (
                <text x={x + barW / 2} y={chartH - 10} textAnchor="middle" className="chart-axis-text">
                  {d.label}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </ChartFigure>
  )
}

export function LettersStatusChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0)
  const maxVal = Math.max(1, ...data.map((item) => item.count))
  const summaryParts = data
    .filter((item) => item.count > 0)
    .map((item) => `${STATUS_MAP[item.status]?.label || item.status} ${item.count}`)

  const tableRows =
    total > 0
      ? data.map((item) => ({
          key: item.status,
          cells: [STATUS_MAP[item.status]?.label || item.status, item.count],
        }))
      : []

  return (
    <ChartFigure
      title="Pengajuan surat per status"
      subtitle={`Total ${total} pengajuan surat tercatat`}
      ariaSummary={
        total > 0
          ? `Sebaran pengajuan surat (${total} surat): ${summaryParts.join(', ')}.`
          : 'Belum ada pengajuan surat.'
      }
      tableHeaders={['Status surat', 'Jumlah']}
      tableRows={tableRows}
      emptyMessage="Belum ada pengajuan surat tercatat."
    >
      <div className="hbar-list" aria-hidden="true">
        {data.map((item) => {
          const pct = Math.round((item.count / maxVal) * 100)
          const label = STATUS_MAP[item.status]?.label || item.status
          const tone = STATUS_PATTERN_CLASS[item.status] || 'bar-tone-neutral'
          return (
            <div key={item.status} className="hbar-row">
              <div className="hbar-meta">
                <span className="hbar-label">{label}</span>
                <span className="hbar-value tabular-nums">{item.count}</span>
              </div>
              <div className="hbar-track">
                <div className={`hbar-fill ${tone}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </ChartFigure>
  )
}
