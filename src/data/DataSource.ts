import type { Customer, SortDir, SortKey } from '../types/customer'

type MsgIn =
  | { type: 'init' }
  | { type: 'setSearch'; query: string }
  | { type: 'setSort'; key: SortKey; dir: SortDir }
  | { type: 'getCount' }
  | { type: 'getRows'; offset: number; limit: number }

type MsgOut =
  | { type: 'ready' }
  | { type: 'count'; value: number }
  | { type: 'rows'; rows: Customer[] }

export class DataSource {
  #worker: Worker
  #ready = false
  constructor() {
    this.#worker = new Worker(new URL('./workers/dataWorker.ts', import.meta.url), {
      type: 'module',
    })
  }
  async init() {
    if (this.#ready) return
    await new Promise<void>((resolve) => {
      const onMsg = (e: MessageEvent<MsgOut>) => {
        if (e.data.type === 'ready') {
          this.#worker.removeEventListener('message', onMsg as any)
          this.#ready = true
          resolve()
        }
      }
      this.#worker.addEventListener('message', onMsg as any)
      this.#worker.postMessage({ type: 'init' } satisfies MsgIn)
    })
  }
  async getCount() {
    return new Promise<number>((resolve) => {
      const onMsg = (e: MessageEvent<MsgOut>) => {
        if (e.data.type === 'count') {
          this.#worker.removeEventListener('message', onMsg as any)
          resolve(e.data.value)
        }
      }
      this.#worker.addEventListener('message', onMsg as any)
      this.#worker.postMessage({ type: 'getCount' } satisfies MsgIn)
    })
  }
  async getRows(offset: number, limit: number) {
    return new Promise<Customer[]>((resolve) => {
      const onMsg = (e: MessageEvent<MsgOut>) => {
        if (e.data.type === 'rows') {
          this.#worker.removeEventListener('message', onMsg as any)
          resolve(e.data.rows)
        }
      }
      this.#worker.addEventListener('message', onMsg as any)
      this.#worker.postMessage({ type: 'getRows', offset, limit } satisfies MsgIn)
    })
  }
  setSearch(query: string) {
    this.#worker.postMessage({ type: 'setSearch', query } satisfies MsgIn)
  }
  setSort(key: SortKey, dir: SortDir) {
    this.#worker.postMessage({ type: 'setSort', key, dir } satisfies MsgIn)
  }
  dispose() {
    this.#worker.terminate()
  }
}

