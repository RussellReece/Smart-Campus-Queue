export default function Stepper({ steps = [], current = 0 }) {
  return (
    <ol className="stepper" aria-label="Tahapan">
      {steps.map((step, idx) => {
        const stateClass =
          idx < current ? ' is-done' : idx === current ? ' is-active' : ''
        return (
          <li key={step} className={`stepper-item${stateClass}`}>
            <span className="num">{String(idx + 1).padStart(2, '0')}</span>
            <span>{step}</span>
          </li>
        )
      })}
    </ol>
  )
}
