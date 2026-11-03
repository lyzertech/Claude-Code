'use client'

import { useState } from 'react'
import Icon, { IconName } from '@/components/Icon'
import { Flag } from '@/components/Brand'
import { CountUp, Delta, PageHead, Popover } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
import { money } from '@/lib/format'
import { CURRENCIES, STATS } from '@/data/seed'

interface QuickAction {
  id: string
  icon: IconName
  label: string
  color: string
}

interface Goal {
  id: string
  name: string
  current: number
  target: number
  icon: IconName
}

interface SpendingCategory {
  name: string
  amount: number
  percent: number
  color: string
}

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'pay', icon: 'note', label: 'Pay Bill', color: 'var(--accent)' },
  { id: 'deposit', icon: 'plus', label: 'Deposit', color: 'var(--green)' },
  { id: 'withdraw', icon: 'transfer', label: 'Withdraw', color: 'var(--amber)' },
  { id: 'budget', icon: 'chart', label: 'Set Budget', color: 'var(--blue)' },
]

const FINANCIAL_GOALS: Goal[] = [
  { id: 'vacation', name: 'Vacation Fund', current: 3250, target: 5000, icon: 'layers' },
  { id: 'emergency', name: 'Emergency Fund', current: 8500, target: 10000, icon: 'shield' },
  { id: 'investment', name: 'Investment Goal', current: 12000, target: 20000, icon: 'chart' },
]

const SPENDING_CATEGORIES: SpendingCategory[] = [
  { name: 'Food & Dining', amount: 1240, percent: 28, color: '#6366F1' },
  { name: 'Transportation', amount: 890, percent: 20, color: '#10B981' },
  { name: 'Shopping', amount: 780, percent: 18, color: '#F59E0B' },
  { name: 'Bills & Utilities', amount: 650, percent: 15, color: '#EF4444' },
  { name: 'Entertainment', amount: 440, percent: 10, color: '#8B5CF6' },
  { name: 'Others', amount: 400, percent: 9, color: '#6B7280' },
]

export default function Finance() {
  const { user, currency, setCurrency, balance, openModal, go, booting } = useApp()
  const [hot, setHot] = useState('earnings')
  const [curOpen, setCurOpen] = useState(false)
  const cur = CURRENCIES[currency]
  const lead = booting ? 1050 : 250

  return (
    <>
      <PageHead title="Finance Overview" sub="Track your financial performance and key metrics.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="transfer" size={18} />
          Transfer
        </button>
      </PageHead>

      <div className="ov-grid">
        {/* ---------------- Total balance ---------------- */}
        <section className="card balance-card" style={{ '--d': '0ms' } as React.CSSProperties}>
          <div className="bal-head rv" style={{ '--i': 0 } as React.CSSProperties}>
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

          <div className="bal-amount rv" style={{ '--i': 1 } as React.CSSProperties}>
            <CountUp value={balance * cur.rate} format={(n: number) => money(n, cur.symbol)} delay={lead} duration={1700} />
          </div>
          <div className="bal-delta rv" style={{ '--i': 2 } as React.CSSProperties}>
            <Delta value={5} />
            <span>than last month</span>
          </div>

          <div className="bal-actions rv" style={{ '--i': 3 } as React.CSSProperties}>
            <button type="button" className="btn solid xl" onClick={() => openModal('transfer')}>
              <Icon name="transfer" size={20} />
              Transfer
            </button>
            <button type="button" className="btn soft xl" onClick={() => openModal('request')}>
              <Icon name="transfer" size={20} />
              Request
            </button>
          </div>
        </section>

        {/* ---------------- Stat tiles ---------------- */}
        <section className="card stats-card" style={{ '--d': '90ms' } as React.CSSProperties}>
          {STATS.map((s: any, i: number) => (
            <button
              key={s.id}
              type="button"
              className={`stat ${hot === s.id ? 'hot' : ''}`}
              style={{ '--s': i } as React.CSSProperties}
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
                <CountUp value={s.value} format={(n: number) => `$${Math.round(n).toLocaleString('en-US')}`} delay={lead + 150 + i * 90} />
              </strong>
              <span className="stat-foot">
                <Delta value={s.delta} glass={hot === s.id} />
                <span>This month</span>
              </span>
            </button>
          ))}
        </section>

        {/* ---------------- Quick Actions ---------------- */}
        <section className="card" style={{ '--d': '180ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title rv" style={{ '--i': 0 } as React.CSSProperties}>
            Quick Actions
          </h2>
          <div className="quick-actions-grid rv" style={{ '--i': 1 } as React.CSSProperties}>
            {QUICK_ACTIONS.map((action, i) => (
              <button
                key={action.id}
                type="button"
                className="quick-action-btn"
                style={{ '--qa': i } as React.CSSProperties}
                onClick={() => openModal('transfer')}
              >
                <span className="qa-icon" style={{ backgroundColor: action.color }}>
                  <Icon name={action.icon} size={20} />
                </span>
                <span className="qa-label">{action.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ---------------- Spending Breakdown ---------------- */}
        <section className="card" style={{ '--d': '270ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
            <h2 className="card-title">Spending Breakdown</h2>
            <button type="button" className="btn tiny" onClick={() => go('finance/reports')}>
              View All
            </button>
          </div>
          <div className="spending-list rv" style={{ '--i': 1 } as React.CSSProperties}>
            {SPENDING_CATEGORIES.map((cat, i) => (
              <div key={cat.name} className="spending-item" style={{ '--sp': i } as React.CSSProperties}>
                <div className="sp-info">
                  <span className="sp-dot" style={{ backgroundColor: cat.color }} />
                  <span className="sp-name">{cat.name}</span>
                </div>
                <div className="sp-amount">
                  <strong>${cat.amount.toLocaleString()}</strong>
                  <small>{cat.percent}%</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Financial Goals ---------------- */}
        <section className="card" style={{ '--d': '360ms', gridColumn: 'span 2' } as React.CSSProperties}>
          <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
            <h2 className="card-title">Financial Goals</h2>
            <button type="button" className="btn tiny solid" onClick={() => openModal('transfer')}>
              <Icon name="plus" size={14} />
              New Goal
            </button>
          </div>
          <div className="goals-grid rv" style={{ '--i': 1 } as React.CSSProperties}>
            {FINANCIAL_GOALS.map((goal, i) => {
              const progress = (goal.current / goal.target) * 100
              return (
                <div key={goal.id} className="goal-card" style={{ '--g': i } as React.CSSProperties}>
                  <div className="goal-head">
                    <span className="goal-icon">
                      <Icon name={goal.icon} size={18} />
                    </span>
                    <span className="goal-name">{goal.name}</span>
                  </div>
                  <div className="goal-progress">
                    <div className="goal-bar">
                      <div className="goal-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="goal-percent">{Math.round(progress)}%</span>
                  </div>
                  <div className="goal-amounts">
                    <span>${goal.current.toLocaleString()}</span>
                    <span className="goal-target">of ${goal.target.toLocaleString()}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </>
  )
}
