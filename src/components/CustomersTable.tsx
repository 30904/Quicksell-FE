import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Customer, SortDir, SortKey } from '../types/customer'
import { VirtualTable } from './VirtualTable'

export function CustomersTable({
  sortKey,
  sortDir,
  onToggleSort,
  dataApi,
  version,
}: {
  sortKey: SortKey
  sortDir: SortDir
  onToggleSort: (k: SortKey) => void
  dataApi: { getCount: () => Promise<number>; getRows: (offset: number, limit: number) => Promise<Customer[]> }
  version?: string
}) {

  const [count, setCount] = useState(0)
  const [visibleRows, setVisibleRows] = useState<Customer[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [allIds, setAllIds] = useState<number[]>([])

  useEffect(() => {
    async function fetchAll() {
      const total = await dataApi.getCount();
      setCount(total);
      const ids: number[] = [];
      let offset = 0;
      const pageSize = 1000;
      while (offset < total) {
        // eslint-disable-next-line no-await-in-loop
        const rows = await dataApi.getRows(offset, Math.min(pageSize, total - offset));
        ids.push(...rows.map(r => r.id));
        offset += pageSize;
      }
      setAllIds(ids);
    }
    fetchAll();
  }, [dataApi, version])

  // Helper to check if all dataset rows are selected
  const allSelected = useMemo(() =>
    allIds.length > 0 && allIds.every(id => selectedIds.has(id)),
    [allIds, selectedIds]
  );
  const someSelected = useMemo(() =>
    allIds.some(id => selectedIds.has(id)),
    [allIds, selectedIds]
  );

  // Handler for header checkbox (select/deselect all customers in current dataset)
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(allIds));
    } else {
      setSelectedIds(new Set());
    }
  }

  // Handler for row checkbox
  const handleSelectRow = (id: number, checked: boolean) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev)
      if (checked) newSet.add(id)
      else newSet.delete(id)
      return newSet
    })
  }

  // Render header cell
  const headerCell = (key: SortKey, label: string) => (
    <th className={`th sortable ${sortKey === key ? 'active' : ''}`} onClick={() => onToggleSort(key)}>
      {label}
      {sortKey === key && <span className={`sortArrow ${sortDir}`}></span>}
    </th>
  )

  // Render row function, now receives selection state
  const renderRow = useCallback((c: Customer) => (
    <tr className="tr" key={c.id}>
      <td className="td selectCol">
        <input
          type="checkbox"
          aria-label={`select ${c.name}`}
          checked={selectedIds.has(c.id)}
          onChange={e => handleSelectRow(c.id, e.target.checked)}
        />
      </td>
      <td className="td">
        <div className="cust">
          <img src={c.avatar} alt="" className="avatar" />
          <div className="custInfo">
            <div className="name">{c.name}</div>
            <div className="sub">{c.phone}</div>
          </div>
        </div>
      </td>
      <td className="td mono">{c.score}</td>
      <td className="td mono">{c.email}</td>
      <td className="td mono" style={{ paddingLeft: 24 }}>{formatDateTime(c.lastMessageAt)}</td>
      <td className="td">{c.addedBy}</td>
    </tr>
  ), [selectedIds])

  // VirtualTable callback to update visible rows
  const handleRowsRendered = useCallback((rows: Customer[]) => {
    setVisibleRows(rows)
  }, [])

  return (
    <div className="tableWrap">
      <table className="table">
        <thead className="thead sticky">
          <tr>
            <th className="th selectCol">
              <input
                type="checkbox"
                aria-label="select all"
                checked={allSelected}
                ref={el => {
                  if (el) el.indeterminate = !allSelected && someSelected
                }}
                onChange={handleSelectAll}
              />
            </th>
            <th className="th customerCol" onClick={() => onToggleSort('name')}>
              Customer
              {sortKey === 'name' && <span className={`sortArrow ${sortDir}`}></span>}
            </th>
            <th className="th scoreCol" onClick={() => onToggleSort('score')}>
              Score
              {sortKey === 'score' && <span className={`sortArrow ${sortDir}`}></span>}
            </th>
            {headerCell('email', 'Email')}
            <th className="th lastMsgCol" style={{ paddingLeft: 24 }} onClick={() => onToggleSort('lastMessageAt')}>
              Last message sent at
              {sortKey === 'lastMessageAt' && <span className={`sortArrow ${sortDir}`}></span>}
            </th>
            <th className={`th addedByCol sortable ${sortKey === 'addedBy' ? 'active' : ''}`} onClick={() => onToggleSort('addedBy')}>
              <span className="hdrIconWrap"><img className="hdrIcon" src="/src/assets/icons/test_user-3.svg" alt="" aria-hidden="true" /></span>
              <span>Added by</span>
              {sortKey === 'addedBy' && <span className={`sortArrow ${sortDir}`}></span>}
            </th>
          </tr>
        </thead>
      </table>
      <VirtualTable
        rowHeight={56}
        overscan={8}
        total={count}
        renderRow={renderRow}
        fetchRows={dataApi.getRows}
        onRowsRendered={handleRowsRendered}
      />
    </div>
  )
}

function formatDateTime(iso: string) {
  const d = new Date(iso)
  return d.toLocaleString(undefined, { month: 'long', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
