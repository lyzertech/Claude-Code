import {
  useLayoutEffect,
  useRef,
  useState,
  useEffect,
  RefObject,
  CSSProperties,
  MouseEvent,
} from 'react'
import { usePathname } from 'next/navigation'
import Icon, { IconName } from './Icon'
import { useApp } from '@/components/providers/AppProvider'
import { CHILD_MENUS } from '@/lib/childMenus'

interface RailItem {
  id: string
  icon: IconName
  label: string
}

const RAIL: RailItem[] = [
  { id: 'overview', icon: 'category', label: 'Dashboard' },
  // { id: 'schedule', icon: 'calendar', label: 'Schedule' },
  // { id: 'messages', icon: 'mail', label: 'Messages' },
  // { id: 'invoices', icon: 'note', label: 'Invoices' },
  // { id: 'contacts', icon: 'users', label: 'Contacts' },
  // { id: 'savings', icon: 'layers', label: 'Savings' },
  // { id: 'settings', icon: 'gear', label: 'Settings' },
  { id: 'finance', icon: 'card', label: 'Finance' },
  { id: 'monitoring', icon: 'chart', label: 'Monitoring' },
  { id: 'vehicle', icon: 'car', label: 'Vehicle' },
  { id: 'crm', icon: 'users', label: 'CRM' },
  { id: 'design', icon: 'layers', label: 'Design' },
  { id: 'chat', icon: 'chat', label: 'Chat' },
  { id: 'products', icon: 'layers', label: 'Products' },
]

// Get parent route from pathname (e.g., /invoices/pending -> invoices)
function getParentRoute(pathname: string): string {
  const route = pathname.split('/')[1] || 'overview'
  return route
}

const centre = (el: HTMLElement): { x: number; y: number } => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

/** Slides a group's highlight onto whichever button matches `selector`. */
function useIndicator(
  selector: string,
): [RefObject<HTMLDivElement | null>, RefObject<HTMLSpanElement | null>] {
  const group = useRef<HTMLDivElement>(null)
  const ind = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const place = () => {
      const btn = group.current?.querySelector(selector) as HTMLElement | null
      const el = ind.current
      if (!el) return
      if (!btn) {
        el.style.opacity = '0'
        el.style.scale = '0.4'
        return
      }
      el.style.opacity = '1'
      el.style.scale = '1'
      el.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`
    }
    place()
    const ro = new ResizeObserver(place)
    if (group.current) ro.observe(group.current)
    return () => ro.disconnect()
  }, [selector])
  return [group, ind]
}

export default function SideRail() {
  const { view, go, theme, switchTheme, openModal } = useApp()
  const pathname = usePathname()
  const currentParent = getParentRoute(pathname)
  const [mounted, setMounted] = useState(false)

  // Use currentParent for active state to keep sidebar active when child is selected
  const activeView = currentParent

  useEffect(() => {
    setMounted(true)
  }, [])

  const [themeGroup, themeInd] = useIndicator(
    mounted ? `[data-mode="${theme}"]` : '[data-mode="none"]',
  )
  const [navGroup, navInd] = useIndicator(`[data-rail="${activeView}"]`)
  const [footGroup, footInd] = useIndicator(`[data-rail="${activeView}"]`)

  return (
    <aside className="rail" aria-label="Sections">
      <div className="rail-group theme-group" ref={themeGroup}>
        <span className="rail-ind" ref={themeInd} />
        {[
          { mode: 'light', icon: 'sun' as IconName, label: 'Light mode' },
          { mode: 'dark', icon: 'moon' as IconName, label: 'Dark mode' },
        ].map((m, i) => {
          const isActive = mounted && theme === m.mode
          return (
            <button
              key={m.mode}
              type="button"
              data-mode={m.mode}
              className={`rail-btn ${isActive ? 'on' : ''}`}
              style={{ '--i': i } as CSSProperties}
              aria-pressed={mounted ? isActive : false}
              aria-label={m.label}
              data-tip={m.label}
              onClick={(e: MouseEvent<HTMLButtonElement>) =>
                switchTheme(m.mode, centre(e.currentTarget))
              }
            >
              <Icon
                name={m.icon}
                size={22}
                className={m.mode === 'light' ? 'sun-ic' : 'moon-ic'}
              />
            </button>
          )
        })}
      </div>

      <nav className="rail-group main-group" ref={navGroup}>
        <span className="rail-ind" ref={navInd} />
        {RAIL.map((r, i) => {
          const isActive = activeView === r.id
          return (
            <button
              key={r.id}
              type="button"
              data-rail={r.id}
              data-tip={r.label}
              className={`rail-btn ${isActive ? 'on' : ''}`}
              style={{ '--i': i + 2 } as CSSProperties}
              aria-label={r.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => go(r.id)}
              suppressHydrationWarning
            >
              <Icon name={r.icon} size={22} />
            </button>
          )
        })}
      </nav>

      <div className="rail-group foot-group" ref={footGroup}>
        <span className="rail-ind" ref={footInd} />
        <button
          type="button"
          data-rail="help"
          data-tip="Help Center"
          className={`rail-btn ${activeView === 'help' ? 'on' : ''}`}
          style={{ '--i': 10 } as CSSProperties}
          aria-label="Help Center"
          onClick={() => go('help')}
        >
          <Icon name="help" size={22} />
        </button>
        <button
          type="button"
          data-tip="Log out"
          className="rail-btn"
          style={{ '--i': 11 } as CSSProperties}
          aria-label="Log out"
          onClick={() => openModal('logout')}
        >
          <Icon name="logout" size={22} />
        </button>
      </div>
    </aside>
  )
}
