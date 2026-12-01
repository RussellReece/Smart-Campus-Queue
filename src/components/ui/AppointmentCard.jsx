import StatusBadge from './StatusBadge.jsx'

export default function AppointmentCard({
  appointmentId,
  date,
  time,
  lecturerName,
  personLabel = 'DOSEN PEMBIMBING',
  topic,
  status = 'confirmed',
  children,
}) {
  return (
    <article className="sc-card appointment-card" aria-label={`Appointment ${appointmentId}`}>
      <div className="appointment-card-head">
        <span className="eyebrow">JADWAL KONSULTASI · {date}</span>
        <StatusBadge status={status} />
      </div>

      <div className="appointment-card-main">
        <div className="appointment-card-time num">{time} WIB</div>
        <div className="appointment-card-meta">
          <div>
            <span className="eyebrow">ID APPOINTMENT</span>
            <strong className="appointment-card-id">{appointmentId}</strong>
          </div>
          <div>
            <span className="eyebrow">{personLabel}</span>
            <strong>{lecturerName}</strong>
          </div>
          {topic && (
            <div>
              <span className="eyebrow">TOPIK KONSULTASI</span>
              <span>{topic}</span>
            </div>
          )}
        </div>
      </div>

      {children}
    </article>
  )
}
