import { useEffect, useMemo, useRef, useState } from 'react'
import { HeaderBar } from '../components/HeaderBar'
import { CustomersTable } from '../components/CustomersTable'
import { Loader } from '../components/Loader'
import { DataSource } from '../data/DataSource'
import type { SortDir, SortKey } from '../types/customer'

export function CustomersPage() {
  const dsRef = useRef<DataSource | null>(null)
  const [ready, setReady] = useState(false)
  const [count, setCount] = useState(0)
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  useEffect(() => {
    const ds = new DataSource()
    dsRef.current = ds
    ds.init().then(async () => {
      setReady(true)
      const c = await ds.getCount()
      setCount(c)
    })
    return () => {
      ds.dispose()
      dsRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!dsRef.current) return
    dsRef.current.setSearch(query)
    dsRef.current.getCount().then(setCount)
  }, [query])

  useEffect(() => {
    if (!dsRef.current) return
    dsRef.current.setSort(sortKey, sortDir)
    dsRef.current.getCount().then(setCount)
  }, [sortKey, sortDir])

  const onToggleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d: SortDir) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const dataApi = useMemo(() => ({
    async getCount() {
      return dsRef.current?.getCount() ?? Promise.resolve(0)
    },
    async getRows(offset: number, limit: number) {
      return dsRef.current?.getRows(offset, limit) ?? Promise.resolve([])
    },
  }), [])

  return (
    <div className="page">
      <HeaderBar total={count} onSearch={setQuery} />
      {!ready ? (
        <div className="centered"><Loader label="Generating 1,000,000 customers..." /></div>
      ) : (
  <CustomersTable sortKey={sortKey} sortDir={sortDir} onToggleSort={onToggleSort} dataApi={dataApi} version={`${query}|${sortKey}|${sortDir}`} />
      )}
    </div>
  )
}
