/// <reference lib="webworker" />
import { makeCustomer } from '../../lib/faker'
import type { Customer, SortDir, SortKey } from '../../types/customer'

type MsgIn =
  | { type: 'init' }
  | { type: 'setSearch'; query: string }
  | { type: 'setSort'; key: SortKey; dir: SortDir }
  | { type: 'getCount' }
  | { type: 'getRows'; offset: number; limit: number }

const TOTAL = 1_000_000

let search = ''
let sortKey: SortKey = 'name'
let sortDir: SortDir = 'asc'
let hasSort = false

// Index of candidate ids after search/sort. Start with identity sequence for lazy evaluation.
let index: Int32Array | null = null

function ensureIndex() {
  if (index) return
  index = new Int32Array(TOTAL)
  for (let i = 0; i < TOTAL; i++) index[i] = i + 1 // ids 1..TOTAL
  // Apply current search + sort
  applySearch()
  if (hasSort) applySort()
}

function applySearch() {
  if (!index) return
  if (!search) return // keep full index
  const q = search.toLowerCase()
  const buf = new Int32Array(TOTAL)
  let n = 0
  for (let i = 0; i < TOTAL; i++) {
    const id = i + 1
    const c = makeCustomer(id)
    if (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    ) {
      buf[n++] = id
    }
  }
  index = buf.slice(0, n)
}

function cmp(a: Customer, b: Customer) {
  let r = 0
  switch (sortKey) {
    case 'name':
    case 'email':
    case 'phone':
    case 'addedBy':
      r = a[sortKey].localeCompare(b[sortKey])
      break
    case 'score':
      r = a.score - b.score
      break
    case 'lastMessageAt':
      r = new Date(a.lastMessageAt).getTime() - new Date(b.lastMessageAt).getTime()
      break
  }
  return sortDir === 'asc' ? r : -r
}

function applySort() {
  if (!index) return
  // Sort by sampling pages to reduce memory pressure: convert to array for sort
  const arr = Array.from(index)
  arr.sort((ia, ib) => cmp(makeCustomer(ia), makeCustomer(ib)))
  index = Int32Array.from(arr)
}

function handleGetCount() {
  // Fast path when no search/sort: avoid building index
  if (!search && !hasSort && !index) {
    ;(self as any).postMessage({ type: 'count', value: TOTAL })
    return
  }
  ensureIndex()
  ;(self as any).postMessage({ type: 'count', value: index!.length })
}

function handleGetRows(offset: number, limit: number) {
  // Fast path when no search/sort: generate directly by offset
  if (!search && !hasSort && !index) {
    const slice: Customer[] = []
    const end = Math.min(TOTAL, offset + limit)
    for (let i = offset; i < end; i++) slice.push(makeCustomer(i + 1))
    ;(self as any).postMessage({ type: 'rows', rows: slice })
    return
  }
  ensureIndex()
  const slice: Customer[] = []
  const end = Math.min(index!.length, offset + limit)
  for (let i = offset; i < end; i++) {
    const id = index![i]!
    slice.push(makeCustomer(id))
  }
  ;(self as any).postMessage({ type: 'rows', rows: slice })
}

self.addEventListener('message', (e: MessageEvent<MsgIn>) => {
  const msg = e.data
  switch (msg.type) {
    case 'init':
      index = null
      search = ''
      hasSort = false
      ;(self as any).postMessage({ type: 'ready' })
      break
    case 'setSearch':
      search = msg.query
      index = null
      break
    case 'setSort':
      sortKey = msg.key
      sortDir = msg.dir
      hasSort = true
      // Apply sorting explicitly on current index (build if needed)
      ensureIndex()
      applySort()
      break
    case 'getCount':
      handleGetCount()
      break
    case 'getRows':
      handleGetRows(msg.offset, msg.limit)
      break
  }
})
