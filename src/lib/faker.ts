// Tiny deterministic faker based on id as seed
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const first = ['John', 'Jane', 'Alex', 'Sam', 'Priya', 'Arnav', 'Asha', 'Liam', 'Noah', 'Mia']
const last = ['Doe', 'Sharma', 'Patel', 'Singh', 'Kim', 'Chen', 'Garcia', 'Brown', 'Miller', 'Wilson']
const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com']
const adders: string[] = ['Kartikey Mishra', 'Admin', 'Bot', 'System']

export function makeCustomer(id: number) {
  const rnd = mulberry32(id)
  const fn = first[Math.max(0, Math.min(first.length - 1, Math.floor(rnd() * first.length)))]!
  const ln = last[Math.max(0, Math.min(last.length - 1, Math.floor(rnd() * last.length)))]!
  const name = `${fn} ${ln}`
  const phone = `+91${String(Math.floor(rnd() * 1_000_000_000)).padStart(9, '0')}`
  const email = `${fn.toLowerCase()}.${ln.toLowerCase()}${Math.floor(rnd() * 100)}@${
    domains[Math.max(0, Math.min(domains.length - 1, Math.floor(rnd() * domains.length)))]!
  }`
  const score = Math.floor(rnd() * 100)
  const daysAgo = Math.floor(rnd() * 400)
  const ms = Date.now() - daysAgo * 24 * 60 * 60 * 1000 - Math.floor(rnd() * 86400000)
  const lastMessageAt = new Date(ms).toISOString()
  const addedBy = adders[Math.max(0, Math.min(adders.length - 1, Math.floor(rnd() * adders.length)))]!
  const avatar = avatarForInitials((fn[0] ?? 'A') + (ln[0] ?? 'B'))
  return { id, name, phone, email, score, lastMessageAt, addedBy, avatar }
}

function avatarForInitials(initials: string) {
  const bg = '#f39019'
  const fg = '#ffffff'
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'>
    <rect width='100%' height='100%' rx='16' ry='16' fill='${bg}'/>
    <text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Inter,Arial' font-size='14' font-weight='600' fill='${fg}'>${initials}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
