import { AlertTriangle, ArrowRight, Bell, Info } from 'lucide-react'
import { Link } from 'react-router'

let bannerActionSeq = 0

const SEVERITY_META = {
  urgent: {
    label: 'Mendesak',
    role: 'alert',
    live: 'assertive',
    Icon: AlertTriangle,
    className: 'is-urgent',
  },
  warning: {
    label: 'Perlu perhatian',
    role: 'status',
    live: 'polite',
    Icon: Bell,
    className: 'is-warning',
  },
  info: {
    label: 'Informasi',
    role: 'status',
    live: 'polite',
    Icon: Info,
    className: 'is-info',
  },
}

export default function AttentionBanner({ items = [] }) {
  if (!Array.isArray(items) || items.length === 0) return null

  return (
    <section className="attention-banner-stack" aria-label="Pemberitahuan penting">
      {items.map((item) => {
        const meta = SEVERITY_META[item.severity] || SEVERITY_META.warning
        const Icon = meta.Icon
        return (
          <div
            key={item.id}
            className={`attention-banner ${meta.className}`}
            role={meta.role}
            aria-live={meta.live}
          >
            <div className="attention-banner-body">
              <div className="attention-banner-head">
                <span className="attention-banner-badge">
                  <Icon size={14} aria-hidden="true" />
                  <span>{meta.label}</span>
                </span>
                <strong className="attention-banner-title">{item.title}</strong>
              </div>
              {item.description && (
                <p className="attention-banner-desc">{item.description}</p>
              )}
            </div>
            {item.actionLabel && item.actionTo && (
              <Link
                className={`button button-sm ${
                  item.severity === 'urgent' ? 'button-primary' : 'button-outline'
                } attention-banner-cta`}
                to={item.actionTo}
                state={{ actionTrigger: ++bannerActionSeq }}
              >
                {item.actionLabel} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        )
      })}
    </section>
  )
}
