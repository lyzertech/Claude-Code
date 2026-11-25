'use client'

import { useEffect, useState } from 'react'
import Icon from '@/components/Icon'
import BankCard from '@/components/BankCard'
import ActivityTable from '@/components/ActivityTable'
import { Flag } from '@/components/Brand'
import { PnlChart } from '@/components/Charts'
import { CountUp, Delta, PageHead, Popover } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
import { money } from '@/lib/format'
import type { Activity } from '@/components/ActivityTable'
import { CURRENCIES, PNL, STATS } from '@/data/seed'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

function WalletCard({ w, i, delay }: { w: any; i: number; delay: number }) {
  const { setWalletStatus, go, openModal } = useApp()
  const [menu, setMenu] = useState(false)
  return (
    <div className={`wallet ${w.status} ${menu ? 'menu-open' : ''}`} style={{ '--w': i } as any}>
      <div className="w-head">
        <Flag code={w.flag} size={18} />
        <b>{w.code}</b>
        <button type="button" className="w-dots" onClick={() => setMenu((m) => !m)} aria-label={`${w.code} wallet options`}>
          <Icon name={menu ? 'close' : 'dotsV'} size={menu ? 14 : 16} stroke={menu ? 2 : 2.6} />
        </button>
      </div>
      <strong>
        <CountUp value={w.amount} format={(n: number) => money(n, w.symbol)} delay={delay + i * 80} duration={1200} />
      </strong>
      <small>Limit is {w.limit} a month</small>
      <em>{w.status === 'active' ? 'Active' : 'Inactive'}</em>

      <div className="w-menu" aria-hidden={!menu}>
        <button
          type="button"
          tabIndex={menu ? 0 : -1}
          onClick={() => {
            setMenu(false)
            setWalletStatus(w.id, w.status === 'active' ? 'inactive' : 'active')
          }}
        >
          <Icon name={w.status === 'active' ? 'lock' : 'check'} size={14} />
          {w.status === 'active' ? 'Deactivate' : 'Activate'}
        </button>
        <button
          type="button"
          tabIndex={menu ? 0 : -1}
          disabled={w.status !== 'active'}
          onClick={() => {
            setMenu(false)
            openModal('transfer')
          }}
        >
          <Icon name="send" size={14} />
          Send
        </button>
        <button type="button" tabIndex={menu ? 0 : -1} onClick={() => go('manage')}>
          <Icon name="gear" size={14} />
          Manage
        </button>
      </div>
    </div>
  )
}

export default function Finance() {
  const { user, currency, setCurrency, balance, balancesByCurrency, wallets, spend, cards, openModal, go, booting, modal } = useApp()
  const [transactions, setTransactions] = useState<Activity[]>([])
  const [totalIncome, setTotalIncome] = useState(0)
  const [totalExpenses, setTotalExpenses] = useState(0)
  const [hot, setHot] = useState('earnings')

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/api/finance/transactions/income-total`).then(r => r.json()).then(r => setTotalIncome(Number(r.data))),
      fetch(`${API_BASE_URL}/api/finance/transactions/expense-total`).then(r => r.json()).then(r => setTotalExpenses(Number(r.data))),
      fetch(`${API_BASE_URL}/api/finance/transactions`).then(r => r.json()).then((result) => {
        setTransactions(result.data.map((row: any) => ({
          key: String(row.id),
          id: String(row.id),
          title: row.description || row.category?.name || 'Transaction',
          logo: row.transaction_type === 'income' ? 'arrowDown' : 'transfer',
          price: Number(row.amount),
          currency: row.currency,
          status: 'Completed',
          date: row.transaction_date,
          dir: row.transaction_type === 'income' ? 'in' : 'out',
        })))
      }),
    ]).catch((error) => console.error('Failed to fetch finance transactions:', error))
  }, [modal?.type])
  const [curOpen, setCurOpen] = useState(false)
  const [flipped, setFlipped] = useState<string | null>(null)
  const cur = CURRENCIES[currency]
  const lead = booting ? 1050 : 250
  const pct = Math.min(100, (spend.spent / spend.limit) * 100)

  return (
    <>
      <PageHead title="Finance Overview" sub="Stay on top of your tasks, monitor progress, and track status." />

      <div className="ov-grid">
        {/* ---------------- Total balance ---------------- */}
        <section className="card balance-card" style={{ '--d': '0ms' } as any}>
          <div className="bal-head rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Total Balance</span>
            <div className="anchor">
              <button type="button" className={`cur-btn ${curOpen ? 'on' : ''}`} onClick={() => setCurOpen((o) => !o)} aria-label="Change currency">
                <Flag code={cur.flag} size={19} />
                {cur.code}
                <Icon name="chevDown" size={14} stroke={2} />
              </button>
              <Popover open={curOpen} onClose={() => setCurOpen(false)} className="cur-pop">
                {Object.values(CURRENCIES).map((c: any) => (
                  <button
                    key={c.code}
                    type="button"
                    className={`cur-opt ${c.code === currency ? 'on' : ''}`}
                    onClick={() => {
                      setCurrency(c.code)
                      setCurOpen(false)
                    }}
                  >
                    <Flag code={c.flag} size={20} />
                    <span>
                      <b>{c.code}</b>
                      <small>{c.name}</small>
                    </span>
                    {c.code === currency ? <Icon name="check" size={16} stroke={2.2} /> : null}
                  </button>
                ))}
              </Popover>
            </div>
          </div>

          <div className="bal-amount rv" style={{ '--i': 1 } as any}>
            <CountUp value={currency === 'IDR' ? balancesByCurrency.IDR || 0 : balance * cur.rate} format={(n: number) => money(n, cur.symbol)} delay={lead} duration={1700} />
          </div>
          <div className="bal-delta rv" style={{ '--i': 2 } as any}>
            <Delta value={5} />
            <span>than last month</span>
          </div>

          <div className="bal-actions rv" style={{ '--i': 3 } as any}>
            <button type="button" className="btn solid xl" onClick={() => openModal('transfer')}>
              <Icon name="transfer" size={20} />
              Transfer
            </button>
            <button type="button" className="btn soft xl" onClick={() => openModal('transaction')}>
              <Icon name="transfer" size={20} />
              Request
            </button>
          </div>

          <div className="wallets rv" style={{ '--i': 4 } as any}>
            <div className="wallets-head">
              <b>Wallets</b>
              <i />
              <span>Total {wallets.length} wallets</span>
            </div>
            <div className="wallet-track">
              {wallets.map((w: any, i: number) => (
                <WalletCard key={w.id} w={w} i={i} delay={lead + 300} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Stat tiles ---------------- */}
        <section className="card stats-card" style={{ '--d': '90ms' } as any}>
          {STATS.map((s: any, i: number) => (
            <button
              key={s.id}
              type="button"
              className={`stat ${hot === s.id ? 'hot' : ''}`}
              style={{ '--s': i } as any}
              onClick={() => setHot(s.id)}
              aria-pressed={hot === s.id}
            >
              <span className="stat-glow" aria-hidden="true" />
              <span className="stat-head">
                <span>{s.label}</span>
                <i className="stat-ic">
                  <Icon name={s.icon} size={17} />
                </i>
              </span>
              <strong className="stat-val">
                <CountUp
                  value={['earnings', 'income', 'revenue'].includes(s.id) ? totalIncome : s.id === 'spending' ? totalExpenses : s.value}
                  format={(n: number) => ['earnings', 'income', 'revenue', 'spending'].includes(s.id) ? `Rp${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)}` : `$${Math.round(n).toLocaleString('en-US')}`}
                  delay={lead + 150 + i * 90}
                />
              </strong>
              <span className="stat-foot">
                <Delta value={s.delta} glass={hot === s.id} />
                <span>This month</span>
              </span>
            </button>
          ))}
        </section>

        {/* ---------------- Total income ---------------- */}
        <section className="card income-card" style={{ '--d': '180ms' } as any}>
          <h2 className="card-title big rv" style={{ '--i': 0 } as any}>
            Total Income
          </h2>
          <p className="card-sub rv" style={{ '--i': 1 } as any}>
            View your income in a certain period of time
          </p>
          <div className="pnl-panel">
            <PnlChart data={PNL} />
          </div>
        </section>

        <div className="ov-left">
          {/* ---------------- Spending limit ---------------- */}
          <section className="card limit-card" style={{ '--d': '260ms' } as any}>
            <h2 className="card-title rv" style={{ '--i': 0 } as any}>
              Monthly Spending Limit
            </h2>
            <button type="button" className="limit-bar rv" style={{ '--i': 1 } as any} onClick={() => go('manage')} aria-label="Adjust spending limit">
              <span className={`limit-fill ${pct >= 90 ? 'warn' : ''}`} style={{ width: `${pct}%` }}>
                <em className="limit-tip">{Math.round(pct)}% used · Adjust</em>
              </span>
            </button>
            <div className="limit-foot rv" style={{ '--i': 2 } as any}>
              <span>
                <b>
                  <CountUp value={spend.spent} format={(n: number) => money(n)} delay={lead + 200} />
                </b>{' '}
                spent out of
              </span>
              <b>{money(spend.limit)}</b>
            </div>
          </section>

          {/* ---------------- My cards ---------------- */}
          <section className="card cards-card" style={{ '--d': '340ms' } as any}>
            <div className="cards-head rv" style={{ '--i': 0 } as any}>
              <span className="ring-ic">
                <Icon name="card" size={20} />
              </span>
              <h2 className="card-title">My Cards</h2>
              <button type="button" className="add-new" onClick={() => openModal('addCard')}>
                <Icon name="plus" size={16} stroke={2} />
                Add new
              </button>
            </div>
            <div className="cards-track">
              {cards.map((c: any, i: number) => (
                <BankCard
                  key={c.id}
                  card={c}
                  flipped={flipped === c.id}
                  onClick={() => setFlipped((f) => (f === c.id ? null : c.id))}
                  style={{ '--k': i } as React.CSSProperties}
                />
              ))}
            </div>
          </section>
        </div>

        {/* ---------------- Recent activities ---------------- */}
        <section className="card activity-card" style={{ '--d': '300ms' } as any}>
          <ActivityTable initialSelected={[]} data={transactions} />
        </section>
      </div>
    </>
  )
}
