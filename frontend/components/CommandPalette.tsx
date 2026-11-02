import { useMemo, useState, KeyboardEvent, ChangeEvent } from 'react'
import Icon, { IconName } from './Icon'
import { ActivityLogo, Persona } from './Brand'
import { useApp } from '@/components/providers/AppProvider'
import { money } from '../lib/format'

interface View {
  id: string
  label: string
  icon: IconName
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  views: View[]
}

export default function CommandPalette({ open, onClose, views }: CommandPaletteProps) {
  if (!open) return null
  return <Palette onClose={onClose} views={views} />
}

interface Contact {
  id: string
  name: string
  handle: string
  hue?: number
}

interface Activity {
  key: string
  id: string
  title: string
  logo: string
  price: number
}

interface BaseResult {
  type: string
  key: string
  title: string
  meta: string
  run: () => void
}

interface PageResult extends BaseResult {
  type: 'Pages'
  icon: IconName
}

interface ActionResult extends BaseResult {
  type: 'Actions'
  icon: IconName
}

interface TransactionResult extends BaseResult {
  type: 'Transactions'
  logo: string
}

interface ContactResult extends BaseResult {
  type: 'Contacts'
  person: Contact
}

type SearchResult = PageResult | ActionResult | TransactionResult | ContactResult

interface PaletteProps {
  onClose: () => void
  views: View[]
}

function Palette({ onClose, views }: PaletteProps) {
  const { go, activities, contacts, openModal } = useApp()
  const [q, setQ] = useState('')
  const [cursor, setCursor] = useState(0)

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    const match = (s: string) => s.toLowerCase().includes(term)
    const pages: PageResult[] = views
      .filter((v) => !term || match(v.label) || match(v.id))
      .map((v) => ({ type: 'Pages' as const, key: `p-${v.id}`, icon: v.icon, title: v.label, meta: 'Go to page', run: () => go(v.id) }))
    const actions: ActionResult[] = [
      { title: 'Send money', icon: 'send' as IconName, run: () => openModal('transfer') },
      { title: 'Request money', icon: 'arrowDown' as IconName, run: () => openModal('request') },
      { title: 'Add a new card', icon: 'card' as IconName, run: () => openModal('addCard') },
    ]
      .filter((a) => !term || match(a.title))
      .map((a) => ({ type: 'Actions' as const, key: `a-${a.title}`, meta: 'Quick action', ...a }))
    const tx: TransactionResult[] = term
      ? (activities as Activity[])
          .filter((a) => match(a.title) || match(a.id))
          .slice(0, 5)
          .map((a) => ({
            type: 'Transactions' as const,
            key: `t-${a.key}`,
            logo: a.logo,
            title: a.title,
            meta: `${a.id} · ${money(a.price)}`,
            run: () => openModal('activity', { key: a.key }),
          }))
      : []
    const people: ContactResult[] = term
      ? (contacts as Contact[])
          .filter((c) => match(c.name) || match(c.handle))
          .slice(0, 4)
          .map((c) => ({ type: 'Contacts' as const, key: `c-${c.id}`, person: c, title: c.name, meta: c.handle, run: () => openModal('transfer', { to: c.name }) }))
      : []
    return [...actions, ...pages, ...tx, ...people]
  }, [q, views, activities, contacts, go, openModal])

  const active = Math.min(cursor, Math.max(0, results.length - 1))

  const pick = (r: SearchResult) => {
    onClose()
    r.run()
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setCursor((c) => Math.min(results.length - 1, c + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setCursor((c) => Math.max(0, c - 1))
    } else if (e.key === 'Enter' && results[active]) {
      pick(results[active])
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  let lastType: string | null = null
  return (
    <div className="modal-veil palette-veil" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search">
        <label className="palette-input">
          <Icon name="search" size={20} />
          <input
            autoFocus
            value={q}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setQ(e.target.value)
              setCursor(0)
            }}
            onKeyDown={onKey}
            placeholder="Search pages, transactions, people…"
          />
          <kbd>esc</kbd>
        </label>
        <div className="palette-list">
          {results.length === 0 ? <p className="palette-empty">No results for "{q}"</p> : null}
          {results.map((r, i) => {
            const head = r.type !== lastType ? r.type : null
            lastType = r.type
            return (
              <div key={r.key}>
                {head ? <h6>{head}</h6> : null}
                <button
                  type="button"
                  className={`palette-row ${i === active ? 'on' : ''}`}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => pick(r)}
                >
                  <span className="palette-ic">
                    {(r as TransactionResult).logo ? (
                      <ActivityLogo kind={(r as TransactionResult).logo} size={20} />
                    ) : (r as ContactResult).person ? (
                      <Persona name={(r as ContactResult).person.name} hue={(r as ContactResult).person.hue} size={26} />
                    ) : (
                      <Icon name={(r as PageResult | ActionResult).icon} size={18} />
                    )}
                  </span>
                  <span className="palette-txt">
                    <strong>{r.title}</strong>
                    <small>{r.meta}</small>
                  </span>
                  <Icon name="arrowRight" size={16} className="palette-go" />
                </button>
              </div>
            )
          })}
        </div>
        <footer className="palette-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
          <span>
            <kbd>⌘</kbd>
            <kbd>K</kbd> anywhere
          </span>
        </footer>
      </div>
    </div>
  )
}
