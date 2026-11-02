const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export { MONTHS, DAYS }

export const money = (n: number, symbol: string = '$', dp: number = 2): string => {
  const sign = n < 0 ? '-' : ''
  return (
    sign +
    symbol +
    Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })
  )
}

export const whole = (n: number, symbol: string = '$'): string => money(n, symbol, 0)

export const compact = (n: number, symbol: string = '$'): string => {
  const a = Math.abs(n)
  if (a >= 1e6) return `${symbol}${(n / 1e6).toFixed(1).replace(/\.0$/, '')}m`
  if (a >= 1e3) return `${symbol}${(n / 1e3).toFixed(1).replace(/\.0$/, '')}k`
  return `${symbol}${n}`
}

const two = (n: number): string => String(n).padStart(2, '0')

export const clock = (d: Date): string => {
  const h = d.getHours() % 12 || 12
  return `${two(h)}:${two(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`
}

/** 17 Apr, 2026 03:45 PM — the format the design uses in Recent Activities. */
export const stamp = (iso: string): string => {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.getFullYear()} ${clock(d)}`
}

export const shortDate = (iso: string): string => {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`
}

export const isoDay = (d: Date): string => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`

export const localIso = (d: Date = new Date()): string => `${isoDay(d)}T${two(d.getHours())}:${two(d.getMinutes())}`

export const uid = (): string => Math.random().toString(36).slice(2, 9)

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

export const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))
