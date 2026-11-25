import { LoketIllustration } from '../../assets/illustrations/Illustrations.jsx'

export default function EmptyState({
  illustration,
  title = 'Belum ada data',
  description,
  action,
}) {
  return (
    <div className="empty-state">
      {illustration || <LoketIllustration />}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && <div>{action}</div>}
    </div>
  )
}
