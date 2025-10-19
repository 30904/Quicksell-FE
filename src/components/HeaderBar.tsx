import { useEffect, useRef, useState } from 'react'
import doubletickLogo from '../assets/Doubletick Logo.png'
import { FiltersDropdown } from './FiltersDropdown'
import { debounce } from '../lib/debounce'

export function HeaderBar({ total, onSearch }: { total: number; onSearch: (q: string) => void }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const debounced = useRef(debounce((v: string) => onSearch(v), 250))

  useEffect(() => {
    debounced.current(value)
  }, [value])

  return (
    <header className="header">
      <div className="logoTitle" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 0 }}>
  <img src={doubletickLogo} alt="DoubleTick Logo" style={{ width: 140, height: 32, marginBottom: 4, marginLeft: 16, marginTop: 16 }} />
  <hr style={{ width: '100%', margin: '6px 0 16px 0', border: 'none', borderBottom: '2px solid #e5e7eb' }} />
        <div className="titleRow">
          <span className="title" style={{ marginLeft: 16 }}>All Customers</span>
          <span className="countBadge">{total.toLocaleString()}</span>
        </div>
        <hr style={{ width: '100%', margin: '16px 0 16px 0', border: 'none', borderBottom: '2px solid #e5e7eb' }} />
      </div>
      <div className="actions">
        <div className="search">
          <input
            type="search"
            placeholder="Search Customers"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <div className="filters">
          <button className="filtersBtn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            <img src="/src/assets/icons/test_Filter.svg" alt="" aria-hidden="true" className="btnIcon" />
            <span>Add Filters</span>
          </button>
          {open && <FiltersDropdown onClose={() => setOpen(false)} />}
        </div>
      </div>
    </header>
  )
}
