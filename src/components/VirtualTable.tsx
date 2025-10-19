import { useEffect, useMemo, useRef, useState } from 'react'
import type { Customer } from '../types/customer'

type Props = {
  total: number
  rowHeight: number
  overscan?: number
  fetchRows: (offset: number, limit: number) => Promise<Customer[]>
  renderRow: (row: Customer) => JSX.Element
  onRowsRendered?: (rows: Customer[]) => void
}

export function VirtualTable({ total, rowHeight, overscan = 8, fetchRows, renderRow, onRowsRendered }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewportH, setViewportH] = useState(0)
  const [cache, setCache] = useState<Map<number, Customer[]>>(new Map())

  const rowsPerPage = 30

  useEffect(() => {
    const el = containerRef.current!
    const onScroll = () => setScrollTop(el.scrollTop)
    const onResize = () => setViewportH(el.clientHeight)
    onResize()
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  // Ensure first page is fetched immediately so initial rows show up.
  useEffect(() => {
    if (!cache.has(0)) {
      ;(async () => {
        const rows = await fetchRows(0, rowsPerPage)
        setCache(new Map(cache).set(0, rows))
      })()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const effectiveVH = viewportH || rowHeight * 12
  const visibleCount = Math.ceil(effectiveVH / rowHeight) + overscan * 2
  const endIndex = Math.min(total, startIndex + visibleCount)

  const pageStart = Math.floor(startIndex / rowsPerPage) * rowsPerPage
  const pageEnd = Math.min(total, Math.ceil(endIndex / rowsPerPage) * rowsPerPage)

  useEffect(() => {
    let cancelled = false
    const pages: number[] = []
    for (let i = pageStart; i < pageEnd; i += rowsPerPage) pages.push(i)
    const toFetch = pages.filter((p) => !cache.has(p))
    if (toFetch.length === 0) return
    ;(async () => {
      const newCache = new Map(cache)
      for (const p of toFetch) {
        const rows = await fetchRows(p, rowsPerPage)
        if (!cancelled) newCache.set(p, rows)
      }
      if (!cancelled) setCache(newCache)
    })()
    return () => {
      cancelled = true
    }
  }, [pageStart, pageEnd, rowsPerPage, fetchRows])

  const items = useMemo(() => {
    const out: Customer[] = []
    for (let i = pageStart; i < pageEnd; i += rowsPerPage) {
      const chunk = cache.get(i)
      if (chunk) out.push(...chunk)
    }
    const sliceStart = Math.max(0, startIndex - pageStart)
    const sliceEnd = sliceStart + (endIndex - startIndex)
    return out.slice(sliceStart, sliceEnd)
  }, [cache, pageStart, pageEnd, startIndex, endIndex, rowsPerPage])

  const paddingTop = startIndex * rowHeight
  const paddingBottom = Math.max(0, (total - endIndex) * rowHeight)

  // Notify parent of visible rows
  useEffect(() => {
    if (onRowsRendered) {
      onRowsRendered(items)
    }
  }, [items])

  return (
    <div className="virtualContainer" ref={containerRef}>
      <table className="table">
        <tbody>
          <tr style={{ height: paddingTop }} />
          {items.map(renderRow)}
          <tr style={{ height: paddingBottom }} />
        </tbody>
      </table>
    </div>
  )
}
