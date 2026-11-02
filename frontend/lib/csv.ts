import { stamp } from './format'

interface ActivityRow {
  id: string
  title: string
  price: string
  status: string
  date: string
}

export const toCsv = (rows: ActivityRow[]): string => {
  const head = 'Order ID,Activity,Price,Status,Date'
  const body = rows.map((r) => [r.id, `"${r.title}"`, r.price, r.status, `"${stamp(r.date)}"`].join(','))
  return [head, ...body].join('\n')
}

/** Hand the browser a file to save. */
export const saveFile = (name: string, text: string, type: string = 'text/plain'): void => {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 500)
}
