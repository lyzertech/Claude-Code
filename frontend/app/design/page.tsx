'use client'

import { useState } from 'react'
import Icon, { IconName } from '@/components/Icon'
import { Flag } from '@/components/Brand'
import BankCard from '@/components/BankCard'
import ActivityTable from '@/components/ActivityTable'
import { PnlChart } from '@/components/Charts'
import { CountUp, Delta, PageHead, Segmented, Status, Empty, Popover } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
import { money } from '@/lib/format'
import { CURRENCIES, STATS, PNL } from '@/data/seed'

const ICON_LIST: IconName[] = [
  'category', 'calendar', 'mail', 'note', 'users', 'layers', 'gear', 'card',
  'chart', 'car', 'grid', 'plus', 'transfer', 'check', 'arrowUp', 'arrowDown',
  'help', 'logout', 'search', 'bell', 'info', 'sun', 'moon', 'chevDown',
  'arrowRight', 'close', 'dotsV', 'lock', 'send', 'refresh', 'download', 'shield'
]

export default function Design() {
  const { currency, balance, cards, wallets, spend, booting } = useApp()
  const [segmentValue, setSegmentValue] = useState('all')
  const [popOpen, setPopOpen] = useState(false)
  const [flipped, setFlipped] = useState<string | null>(null)
  const cur = CURRENCIES[currency]
  const lead = booting ? 1050 : 250

  return (
    <div style={{ position: 'relative' }}>
      <div className="design-bg-wrapper">
        <div className="design-bg-electric" />
      </div>

      <PageHead title="Design System" sub="Comprehensive UI component library and patterns showcase.">
        <button type="button" className="btn solid lg">
          <Icon name="layers" size={18} />
          View Docs
        </button>
      </PageHead>

      <div className="ov-grid">
        {/* ---------------- Buttons ---------------- */}
        <section className="card" style={{ '--d': '0ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Buttons</h2>
          <p className="card-sub">All button variants and sizes</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '20px' }}>
            <button className="btn solid lg">Solid Large</button>
            <button className="btn solid">Solid Medium</button>
            <button className="btn soft lg">Soft Large</button>
            <button className="btn soft">Soft Medium</button>
            <button className="btn tiny">Tiny</button>
            <button className="btn tiny solid">Tiny Solid</button>
            <button className="btn solid lg" disabled>Disabled</button>
          </div>
        </section>

        {/* ---------------- Icons ---------------- */}
        <section className="card" style={{ '--d': '30ms', gridColumn: 'span 2' } as React.CSSProperties}>
          <h2 className="card-title">Icons</h2>
          <p className="card-sub">Available icon set</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
            gap: '16px',
            marginTop: '20px'
          }}>
            {ICON_LIST.map(icon => (
              <div key={icon} style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: '12px',
                background: 'var(--soft)',
                fontSize: '11px',
                color: 'var(--muted)'
              }}>
                <Icon name={icon} size={24} />
                <span>{icon}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Typography & Status ---------------- */}
        <section className="card" style={{ '--d': '60ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Typography & Status</h2>
          <p className="card-sub">Text styles and status indicators</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
            <div>
              <h1 style={{ fontSize: '44px', fontWeight: 500, letterSpacing: '-1.4px' }}>Heading 1</h1>
              <h2 className="card-title big">Card Title Big</h2>
              <h2 className="card-title">Card Title</h2>
              <p className="card-sub">Card subtitle text</p>
              <span className="card-label">Card Label</span>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Status value="Completed" />
              <Status value="Pending" />
              <Status value="In Progress" />
              <Status value="paid" />
              <Status value="pending" />
              <Status value="overdue" />
              <Delta value={5} />
              <Delta value={-3} />
            </div>
          </div>
        </section>

        {/* ---------------- Form Controls ---------------- */}
        <section className="card" style={{ '--d': '90ms', gridColumn: 'span 2' } as React.CSSProperties}>
          <h2 className="card-title">Form Controls</h2>
          <p className="card-sub">Segmented controls and inputs</p>
          <div style={{ marginTop: '20px' }}>
            <Segmented
              items={[
                { key: 'all', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'pending', label: 'Pending' },
                { key: 'completed', label: 'Completed' },
              ]}
              value={segmentValue}
              onChange={setSegmentValue}
            />
          </div>
        </section>

        {/* ---------------- Balance Card ---------------- */}
        <section className="card balance-card" style={{ '--d': '120ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <div className="bal-head">
            <span className="card-label">Total Balance Card</span>
          </div>
          <div className="bal-amount">
            <CountUp value={balance * cur.rate} format={(n: number) => money(n, cur.symbol)} delay={lead} duration={1700} />
          </div>
          <div className="bal-delta">
            <Delta value={5} />
            <span>than last month</span>
          </div>
          <div className="bal-actions">
            <button type="button" className="btn solid xl">
              <Icon name="transfer" size={20} />
              Transfer
            </button>
            <button type="button" className="btn soft xl">
              <Icon name="transfer" size={20} />
              Request
            </button>
          </div>
        </section>

        {/* ---------------- Stats Tiles ---------------- */}
        <section className="card stats-card" style={{ '--d': '150ms', gridColumn: 'span 2' } as React.CSSProperties}>
          {STATS.map((s: any, i: number) => (
            <div
              key={s.id}
              className="stat hot"
              style={{ '--s': i } as React.CSSProperties}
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
                <Delta value={s.delta} glass={true} />
                <span>This month</span>
              </span>
            </div>
          ))}
        </section>

        {/* ---------------- Charts ---------------- */}
        <section className="card income-card" style={{ '--d': '180ms', gridColumn: 'span 2' } as React.CSSProperties}>
          <h2 className="card-title big">Income Chart</h2>
          <p className="card-sub">Profit & Loss visualization</p>
          <div className="pnl-panel">
            <PnlChart data={PNL} />
          </div>
        </section>

        {/* ---------------- Progress Bar ---------------- */}
        <section className="card limit-card" style={{ '--d': '210ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Progress Bar</h2>
          <button type="button" className="limit-bar" style={{ marginTop: '24px' } as React.CSSProperties}>
            <span className="limit-fill" style={{ width: '65%' }}>
              <em className="limit-tip">65% used · Adjust</em>
            </span>
          </button>
          <div className="limit-foot">
            <span>
              <b>
                <CountUp value={spend.spent} format={(n: number) => money(n)} delay={lead + 200} />
              </b>{' '}
              spent out of
            </span>
            <b>{money(spend.limit)}</b>
          </div>
        </section>

        {/* ---------------- Wallets ---------------- */}
        <section className="card" style={{ '--d': '240ms', gridColumn: 'span 3' } as React.CSSProperties}>
          <h2 className="card-title">Wallet Cards</h2>
          <div className="wallet-track" style={{ marginTop: '20px' }}>
            {wallets.slice(0, 3).map((w: any, i: number) => (
              <div key={w.id} className="wallet active" style={{ '--w': i } as React.CSSProperties}>
                <div className="w-head">
                  <Flag code={w.flag} size={18} />
                  <b>{w.code}</b>
                </div>
                <strong>
                  <CountUp value={w.amount} format={(n: number) => money(n, w.symbol)} delay={lead + i * 80} duration={1200} />
                </strong>
                <small>Limit is {w.limit} a month</small>
                <em>Active</em>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Bank Cards ---------------- */}
        <section className="card cards-card" style={{ '--d': '270ms', gridColumn: 'span 3' } as React.CSSProperties}>
          <div className="cards-head">
            <span className="ring-ic">
              <Icon name="card" size={20} />
            </span>
            <h2 className="card-title">Bank Cards</h2>
          </div>
          <div className="cards-track">
            {cards.slice(0, 2).map((c: any, i: number) => (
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

        {/* ---------------- Quick Actions ---------------- */}
        <section className="card" style={{ '--d': '300ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Quick Actions</h2>
          <div className="quick-actions-grid" style={{ marginTop: '20px' }}>
            {[
              { icon: 'note' as IconName, label: 'Pay Bill', color: 'var(--accent)' },
              { icon: 'plus' as IconName, label: 'Deposit', color: 'var(--green)' },
              { icon: 'transfer' as IconName, label: 'Withdraw', color: 'var(--amber)' },
              { icon: 'chart' as IconName, label: 'Set Budget', color: 'var(--blue)' },
            ].map((action, i) => (
              <button
                key={i}
                type="button"
                className="quick-action-btn"
                style={{ '--qa': i } as React.CSSProperties}
              >
                <span className="qa-icon" style={{ backgroundColor: action.color }}>
                  <Icon name={action.icon} size={20} />
                </span>
                <span className="qa-label">{action.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ---------------- Financial Goals ---------------- */}
        <section className="card" style={{ '--d': '330ms', gridColumn: 'span 2' } as React.CSSProperties}>
          <h2 className="card-title">Financial Goals</h2>
          <div className="goals-grid" style={{ marginTop: '20px' }}>
            {[
              { name: 'Vacation Fund', current: 3250, target: 5000, icon: 'layers' as IconName },
              { name: 'Emergency Fund', current: 8500, target: 10000, icon: 'shield' as IconName },
              { name: 'Investment Goal', current: 12000, target: 20000, icon: 'chart' as IconName },
            ].map((goal, i) => {
              const progress = (goal.current / goal.target) * 100
              return (
                <div key={i} className="goal-card" style={{ '--g': i } as React.CSSProperties}>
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

        {/* ---------------- Spending List ---------------- */}
        <section className="card" style={{ '--d': '360ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Spending Breakdown</h2>
          <div className="spending-list" style={{ marginTop: '20px' }}>
            {[
              { name: 'Food & Dining', amount: 1240, percent: 28, color: '#6366F1' },
              { name: 'Transportation', amount: 890, percent: 20, color: '#10B981' },
              { name: 'Shopping', amount: 780, percent: 18, color: '#F59E0B' },
            ].map((cat, i) => (
              <div key={i} className="spending-item" style={{ '--sp': i } as React.CSSProperties}>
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

        {/* ---------------- Empty State ---------------- */}
        <section className="card" style={{ '--d': '390ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Empty State</h2>
          <Empty icon="note" title="No items found" body="Start by creating your first item" />
        </section>

        {/* ---------------- Popover ---------------- */}
        <section className="card" style={{ '--d': '420ms', gridColumn: 'span 1' } as React.CSSProperties}>
          <h2 className="card-title">Popover</h2>
          <div style={{ marginTop: '20px' }}>
            <div className="anchor">
              <button
                type="button"
                className={`btn solid ${popOpen ? 'on' : ''}`}
                onClick={() => setPopOpen(!popOpen)}
              >
                Toggle Popover
              </button>
              <Popover open={popOpen} onClose={() => setPopOpen(false)}>
                <div style={{ padding: '8px' }}>
                  <p style={{ fontSize: '14px', marginBottom: '8px' }}>Popover Content</p>
                  <button type="button" className="btn tiny solid" onClick={() => setPopOpen(false)}>
                    Close
                  </button>
                </div>
              </Popover>
            </div>
          </div>
        </section>

        {/* ---------------- Activity Table ---------------- */}
        <section className="card activity-card" style={{ '--d': '450ms', gridColumn: 'span 3' } as React.CSSProperties}>
          <h2 className="card-title">Activity Table</h2>
          <ActivityTable initialSelected={[]} />
        </section>
      </div>
    </div>
  )
}
