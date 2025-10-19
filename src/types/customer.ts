export type Customer = {
  id: number
  name: string
  phone: string
  email: string
  score: number
  lastMessageAt: string // ISO
  addedBy: string
  avatar: string // data URL
}

export type SortKey = 'name' | 'email' | 'phone' | 'score' | 'lastMessageAt' | 'addedBy'
export type SortDir = 'asc' | 'desc'
