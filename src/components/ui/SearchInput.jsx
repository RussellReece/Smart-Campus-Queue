import { Search, X } from 'lucide-react'

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Cari...',
  ariaLabel = 'Cari',
  className = '',
}) {
  return (
    <div className={`sc-search-wrap ${className}`.trim()}>
      <Search size={15} className="sc-search-icon" aria-hidden="true" />
      <input
        type="search"
        className="sc-search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="sc-search-clear"
          onClick={() => onChange('')}
          aria-label="Hapus pencarian"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}
