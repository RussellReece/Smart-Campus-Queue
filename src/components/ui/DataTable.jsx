import EmptyState from './EmptyState.jsx'
import ErrorState from './ErrorState.jsx'
import LoadingState from './LoadingState.jsx'

export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  error = '',
  onRetry,
  actionError = '',
  onDismissActionError,
  emptyTitle = 'Tidak ada data',
  emptyDescription = 'Data yang Anda cari belum tersedia.',
  emptyIllustration,
  emptyAction,
  ariaLabel = 'Tabel data, dapat digeser horizontal',
  footer,
}) {
  if (loading) {
    return <LoadingState lines={4} />
  }

  if (error) {
    return (
      <ErrorState
        illustration={emptyIllustration}
        title="Gagal memuat data tabel"
        description={error}
        onRetry={onRetry}
      />
    )
  }

  if (!data.length) {
    return (
      <EmptyState
        illustration={emptyIllustration}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    )
  }

  return (
    <>
      {actionError && (
        <div className="inline-error table-action-error" role="alert">
          <span>{actionError}</span>
          {onDismissActionError && (
            <button
              type="button"
              className="button button-outline button-sm"
              onClick={onDismissActionError}
            >
              Tutup
            </button>
          )}
        </div>
      )}
      <div className="scroll" tabIndex={0} role="region" aria-label={ariaLabel}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const isNum = Boolean(col.numeric || col.align === 'right')
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`data-table-sticky-th${isNum ? ' cell-numeric' : ''}`}
                  >
                    {col.label}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={row[keyField] ?? idx}>
                {columns.map((col) => {
                  const isNum = Boolean(col.numeric || col.align === 'right')
                  return (
                    <td
                      key={col.key}
                      className={isNum ? 'cell-numeric' : undefined}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && <div className="table-footer">{footer}</div>}
    </>
  )
}
