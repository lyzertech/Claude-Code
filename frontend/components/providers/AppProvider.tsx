'use client'

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { usePathname, useRouter } from 'next/navigation'

// @ts-ignore - will convert to TS later
import { liquidSwitch } from '@/lib/themeTransition'
// @ts-ignore
import { localIso, money, uid } from '@/lib/format'
// @ts-ignore
import * as seed from '@/data/seed'

interface AppContextType {
  view: string
  params: Record<string, any>
  go: (id: string, p?: Record<string, any>) => void
  booting: boolean
  theme: string
  switchTheme: (next: string, origin?: { x: number; y: number }) => void
  accent: string
  setAccent: (accent: string) => void
  reduceMotion: boolean
  setReduceMotion: (reduce: boolean) => void
  replayIntro: () => void
  user: any
  setUser: (user: any) => void
  currency: string
  setCurrency: (currency: string) => void
  balance: number
  setBalance: (balance: number | ((prev: number) => number)) => void
  balancesByCurrency: Record<string, number>
  wallets: any[]
  setWallets: (wallets: any[] | ((prev: any[]) => any[])) => void
  setWalletStatus: (id: string, status: string) => void
  refreshFinanceData: () => Promise<void>
  activities: any[]
  addActivity: (row: any) => void
  updateActivity: (keys: string[], patch: any) => void
  removeActivities: (keys: string[]) => void
  cards: any[]
  setCards: (cards: any[] | ((prev: any[]) => any[])) => void
  spend: any
  setSpend: (spend: any | ((prev: any) => any)) => void
  notifications: any[]
  setNotifications: (notifications: any[] | ((prev: any[]) => any[])) => void
  contacts: any[]
  setContacts: (contacts: any[] | ((prev: any[]) => any[])) => void
  conversations: any[]
  setConversations: (conversations: any[] | ((prev: any[]) => any[])) => void
  invoices: any[]
  setInvoices: (invoices: any[] | ((prev: any[]) => any[])) => void
  events: any[]
  setEvents: (events: any[] | ((prev: any[]) => any[])) => void
  goals: any[]
  setGoals: (goals: any[] | ((prev: any[]) => any[])) => void
  autosave: any
  setAutosave: (autosave: any) => void
  offers: any[]
  setOffers: (offers: any[] | ((prev: any[]) => any[])) => void
  points: any
  setPoints: (points: any) => void
  banks: any[]
  setBanks: (banks: any[] | ((prev: any[]) => any[])) => void
  sessions: any[]
  setSessions: (sessions: any[] | ((prev: any[]) => any[])) => void
  security: any
  setSecurity: (security: any | ((prev: any) => any)) => void
  prefs: any
  setPrefs: (prefs: any | ((prev: any) => any)) => void
  sendMoney: (data: { to: string; amount: number; note?: string; logo?: string }) => void
  requestMoney: (data: { from: string; amount: number; note?: string }) => void
  toast: (title: string, body: string, opts?: any) => void
  toasts: any[]
  dismissToast: (id: string) => void
  openModal: (type: string, payload?: any) => void
  modal: { type: string; payload?: any } | null
  closeModal: () => void
  openPalette: () => void
  paletteOpen: boolean
  closePalette: () => void
  signOut: () => void
  signedOut: boolean
  signIn: () => void
}

const AppContext = createContext<AppContextType | null>(null)

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

const stored = (key: string, fallback: string) => {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode — preferences just will not persist */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  /* ---------- appearance ---------- */
  const [theme, setTheme] = useState(() => stored('vertix-theme', 'light'))
  const [accent, setAccent] = useState(() => stored('vertix-accent', 'orange'))
  const [reduceMotion, setReduceMotion] = useState(() => stored('vertix-motion', 'full') === 'reduced')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    store('vertix-theme', theme)
  }, [theme])

  useLayoutEffect(() => {
    document.documentElement.dataset.accent = accent
    store('vertix-accent', accent)
  }, [accent])

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = reduceMotion ? 'reduced' : 'full'
    store('vertix-motion', reduceMotion ? 'reduced' : 'full')
  }, [reduceMotion])

  const switchTheme = useCallback(
    (next: string, origin?: { x: number; y: number }) => {
      if (next === theme) return
      const x = origin?.x ?? window.innerWidth / 2
      const y = origin?.y ?? 0
      liquidSwitch(x, y, () => {
        document.documentElement.dataset.theme = next
        flushSync(() => setTheme(next))
      })
    },
    [theme],
  )

  /* ---------- intro choreography ---------- */
  const [bootKey, setBootKey] = useState(0)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 3200)
    return () => window.clearTimeout(t)
  }, [bootKey])

  /* ---------- routing ---------- */
  const pathname = usePathname()
  const router = useRouter()
  const [view, setView] = useState('overview')
  const [params, setParams] = useState({})

  const go = useCallback((id: string, p: Record<string, any> = {}) => {
    setParams(p)
    setView(id)
    const route = id === 'overview' ? '/' : `/${id}`
    router.push(route)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [router])

  // Sync view with pathname
  useEffect(() => {
    const viewId = pathname === '/' ? 'overview' : pathname.slice(1)
    setView(viewId)
  }, [pathname])

  /* ---------- data ---------- */
  const [user, setUser] = useState(seed.USER)
  const [currency, setCurrency] = useState('IDR')
  const [balance, setBalance] = useState(seed.BALANCE_USD)
  const [balancesByCurrency, setBalancesByCurrency] = useState<Record<string, number>>({})
  const [wallets, setWallets] = useState(seed.WALLETS)
  const [activities, setActivities] = useState(seed.ACTIVITIES)
  const [cards, setCards] = useState(seed.CARDS)
  const [spend, setSpend] = useState(seed.SPEND)

  // Currency mapping for flags and symbols
  const CURRENCY_MAP: Record<string, { flag: string; symbol: string }> = {
    USD: { flag: 'us', symbol: '$' },
    EUR: { flag: 'eu', symbol: '€' },
    GBP: { flag: 'gb', symbol: '£' },
    JPY: { flag: 'jp', symbol: '¥' },
    IDR: { flag: 'id', symbol: 'Rp' },
    AUD: { flag: 'au', symbol: 'A$' },
    CAD: { flag: 'ca', symbol: 'C$' },
    CNY: { flag: 'cn', symbol: '¥' },
  }

  const refreshFinanceData = useCallback(async () => {
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await fetch(`${API_BASE_URL}/api/finance/accounts`)
      if (!response.ok) throw new Error('Failed to fetch finance data')
      const { data: accounts } = await response.json()

      const fetchedCards: any[] = accounts
        .map((account: any) => {
          if (account.account_type !== 'credit_card') return null
          let details: any = {}
          try { if (account.description) details = JSON.parse(account.description) } catch (e) { /* ignore */ }
          return {
            id: account.id.toString(),
            skin: account.color || details.skin || 'ocean',
            holder: account.name,
            number: account.account_number || '•••• •••• •••• ••••',
            exp: details.exp || '12/31',
            cvv: details.cvv || '•••',
            status: account.is_active ? 'Active' : 'Inactive',
            frozen: !account.is_active,
            controls: details.controls || { online: true, contactless: false, atm: false, abroad: false }
          }
        })
        .filter((card: any) => card != null)

      if (fetchedCards.length > 0) setCards(fetchedCards)

      const currencyInfo = (currency: string) => CURRENCY_MAP[currency] || { flag: 'us', symbol: '$' }
      const fetchedWallets = accounts.map((account: { id: string; name: string; currency: string; balance: string; is_active: boolean }) => ({
        id: account.id.toString(),
        code: account.name,
        flag: currencyInfo(account.currency).flag,
        symbol: currencyInfo(account.currency).symbol,
        amount: Number(account.balance),
        limit: Number(account.balance),
        status: account.is_active ? 'active' : 'inactive'
      }))
      if (fetchedWallets.length > 0) setWallets(fetchedWallets)

      const totals = accounts.reduce((result: Record<string, number>, account: { is_active: boolean; currency: string; balance: string }) => {
        if (account.is_active) result[account.currency] = (result[account.currency] || 0) + Number(account.balance)
        return result
      }, {} as Record<string, number>)
      setBalancesByCurrency(totals)
      setBalance(totals.USD || 0)
    } catch (error) {
      console.error('Failed to fetch finance data from database:', error)
    }
  }, [])

  useEffect(() => {
    refreshFinanceData().catch(() => {})
  }, [refreshFinanceData])
  const [notifications, setNotifications] = useState(seed.NOTIFICATIONS)
  const [contacts, setContacts] = useState(seed.CONTACTS)
  const [conversations, setConversations] = useState(seed.CONVERSATIONS)
  const [invoices, setInvoices] = useState(seed.INVOICES)
  const [events, setEvents] = useState(seed.EVENTS)
  const [goals, setGoals] = useState(seed.GOALS)
  const [autosave, setAutosave] = useState(seed.AUTOSAVE)
  const [offers, setOffers] = useState(seed.OFFERS)
  const [points, setPoints] = useState({ total: 12480, log: seed.POINTS_LOG })
  const [banks, setBanks] = useState(seed.BANKS)
  const [sessions, setSessions] = useState(seed.SESSIONS)
  const [security, setSecurity] = useState({ twoFactor: true, biometric: true, alerts: true })
  const [prefs, setPrefs] = useState({
    language: 'English (US)',
    timezone: 'Asia/Dhaka (GMT+6)',
    dateFormat: '17 Apr, 2026',
    weekStart: 'Monday',
    notify: {
      emailTx: true,
      emailReport: true,
      emailPromo: false,
      pushTx: true,
      pushSecurity: true,
      pushReminders: true,
      smsSecurity: true,
      smsLarge: false,
    },
  })

  /* ---------- toasts ---------- */
  const [toasts, setToasts] = useState<any[]>([])
  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback(
    (title: string, body: string, opts: any = {}) => {
      const id = uid()
      setToasts((t) => [...t.slice(-3), { id, title, body, ...opts }])
      window.setTimeout(() => dismissToast(id), opts.ms ?? 3400)
    },
    [dismissToast],
  )

  /* ---------- modals & overlays ---------- */
  const [modal, setModal] = useState<{ type: string; payload?: any } | null>(null)
  const openModal = useCallback((type: string, payload: any = {}) => setModal({ type, payload }), [])
  const closeModal = useCallback(() => setModal(null), [])
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [signedOut, setSignedOut] = useState(false)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  /* ---------- actions ---------- */
  const nextInvoiceId = useCallback(
    (list: any[]) => {
      const max = Math.max(...list.map((a) => Number(a.id.replace(/\D/g, '')) || 0))
      return `INV_${String(max + 1).padStart(6, '0')}`
    },
    [],
  )

  const addActivity = useCallback(
    (row: any) =>
      setActivities((list) => [
        { key: uid(), id: nextInvoiceId(list), date: localIso(), category: 'Transfer', ...row },
        ...list,
      ]),
    [nextInvoiceId],
  )

  const sendMoney = useCallback(
    ({ to, amount, note, logo = 'send' }: { to: string; amount: number; note?: string; logo?: string }) => {
      setBalance((b) => b - amount)
      setSpend((s: any) => ({ ...s, spent: s.spent + amount }))
      addActivity({ title: `Transfer to ${to}`, logo, price: amount, status: 'Completed', dir: 'out', note })
      setNotifications((n) => [
        { id: uid(), icon: 'arrowUpRight', tone: 'accent', title: `You sent ${money(amount)}`, body: `To ${to}`, time: 'Just now', unread: true },
        ...n,
      ])
      toast('Transfer sent', `${money(amount)} is on its way to ${to}.`, { icon: 'send' })
    },
    [addActivity, toast],
  )

  const requestMoney = useCallback(
    ({ from, amount, note }: { from: string; amount: number; note?: string }) => {
      addActivity({ title: `Request from ${from}`, logo: 'request', price: amount, status: 'Pending', dir: 'in', note })
      toast('Request sent', `${from} will get a request for ${money(amount)}.`, { icon: 'arrowDown' })
    },
    [addActivity, toast],
  )

  const updateActivity = useCallback(
    (keys: string[], patch: any) => setActivities((list) => list.map((a) => (keys.includes(a.key) ? { ...a, ...patch } : a))),
    [],
  )

  const removeActivities = useCallback((keys: string[]) => setActivities((list) => list.filter((a) => !keys.includes(a.key))), [])

  const setWalletStatus = useCallback(
    (id: string, status: string) => {
      setWallets((w) => w.map((x) => (x.id === id ? { ...x, status } : x)))
      const w = wallets.find((x) => x.id === id)
      toast(
        `${w?.code} wallet ${status === 'active' ? 'activated' : 'deactivated'}`,
        status === 'active' ? 'You can send and receive in this currency again.' : 'Incoming payments will be held until you reactivate it.',
        { icon: status === 'active' ? 'check' : 'lock' }
      )
    },
    [wallets, toast],
  )

  const signOut = useCallback(() => {
    setModal(null)
    setSignedOut(true)
  }, [])

  const signIn = useCallback(() => {
    setSignedOut(false)
    setBooting(true)
    setBootKey((k) => k + 1)
    go('overview')
  }, [go])

  const replayIntro = useCallback(() => {
    setBooting(true)
    setBootKey((k) => k + 1)
    go('overview')
  }, [go])

  const ctx = useMemo(
    () => ({
      view,
      params,
      go,
      booting,
      theme,
      switchTheme,
      accent,
      setAccent,
      reduceMotion,
      setReduceMotion,
      replayIntro,
      user,
      setUser,
      currency,
      setCurrency,
      balance,
      setBalance,
      balancesByCurrency,
      wallets,
      setWallets,
      setWalletStatus,
      refreshFinanceData,
      activities,
      addActivity,
      updateActivity,
      removeActivities,
      cards,
      setCards,
      spend,
      setSpend,
      notifications,
      setNotifications,
      contacts,
      setContacts,
      conversations,
      setConversations,
      invoices,
      setInvoices,
      events,
      setEvents,
      goals,
      setGoals,
      autosave,
      setAutosave,
      offers,
      setOffers,
      points,
      setPoints,
      banks,
      setBanks,
      sessions,
      setSessions,
      security,
      setSecurity,
      prefs,
      setPrefs,
      sendMoney,
      requestMoney,
      toast,
      toasts,
      dismissToast,
      openModal,
      modal,
      closeModal,
      openPalette: () => setPaletteOpen(true),
      paletteOpen,
      closePalette: () => setPaletteOpen(false),
      signOut,
      signedOut,
      signIn,
    }),
    [
      view, params, go, booting, theme, switchTheme, accent, reduceMotion, replayIntro, user, currency, balance, balancesByCurrency, wallets,
      setWalletStatus, refreshFinanceData, activities, addActivity, updateActivity, removeActivities, cards, spend, notifications, contacts,
      conversations, invoices, events, goals, autosave, offers, points, banks, sessions, security, prefs, sendMoney,
      requestMoney, toast, toasts, dismissToast, openModal, modal, closeModal, paletteOpen, signOut, signedOut, signIn,
    ],
  )

  return <AppContext.Provider value={ctx}>{children}</AppContext.Provider>
}
