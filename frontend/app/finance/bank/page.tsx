'use client'

import { useState } from 'react'
import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'
import BankCard from '@/components/BankCard'
import { Flag } from '@/components/Brand'
import { CountUp } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
import { money } from '@/lib/format'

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

export default function BankAndAccount() {
  const { wallets, cards, openModal, booting } = useApp()
  const [flipped, setFlipped] = useState<string | null>(null)
  const lead = booting ? 1050 : 250

  return (
    <>
      <PageHead title="Bank and Account" sub="Manage your wallets and payment cards.">
        <button type="button" className="btn solid lg" onClick={() => openModal('addCard')}>
          <Icon name="plus" size={18} />
          Add Card
        </button>
      </PageHead>

      <div className="ov-grid">
        {/* ---------------- Wallets ---------------- */}
        <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
          <div className="wallets-head rv" style={{ '--i': 0 } as React.CSSProperties}>
            <b>Wallets</b>
            <i />
            <span>Total {wallets.length} wallets</span>
          </div>
          <div className="wallet-track">
            {wallets.map((w: any, i: number) => (
              <WalletCard key={w.id} w={w} i={i} delay={lead + 300} />
            ))}
          </div>
        </section>

        {/* ---------------- My cards ---------------- */}
        <section className="card cards-card" style={{ '--d': '90ms' } as React.CSSProperties}>
          <div className="cards-head rv" style={{ '--i': 0 } as React.CSSProperties}>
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
    </>
  )
}
