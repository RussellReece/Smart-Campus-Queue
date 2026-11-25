import EmptyState from './EmptyState.jsx'

export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  emptyTitle = 'Tidak ada data',
  emptyDescription = 'Data yang Anda cari belum tersedia.',
  ariaLabel = 'Tabel, bisa digeser',
  footer,
}) {
  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <>
      <div className="scroll" tabIndex={0} role="region" aria-label={ariaLabel}>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={row[keyField] ?? idx}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && <div className="table-footer">{footer}</div>}
    </>
  )
}
