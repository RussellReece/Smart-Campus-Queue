export default function SlotChip({
  label,
  status = 'available',
  selected = false,
  reason = '',
  onClick,
}) {
  const isDisabled = status === 'booked' || status === 'blocked' || status === 'past'

  let text = label
  if (status === 'booked') text = `✕ ${label} ${reason || 'dipesan'}`
  if (status === 'blocked') text = `⊘ ${label} ${reason || 'diblokir'}`
  if (status === 'past') text = `${label} (lewat)`

  return (
    <button
      type="button"
      className="slot-chip-btn"
      aria-pressed={selected}
      aria-disabled={isDisabled || undefined}
      disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
    >
      {text}
    </button>
  )
}
