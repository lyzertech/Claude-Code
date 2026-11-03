'use client'

import { PageHead, CountUp } from '@/components/ui'
import Icon from '@/components/Icon'
import { PnlChart } from '@/components/Charts'
import { useApp } from '@/components/providers/AppProvider'
import { money } from '@/lib/format'
import { PNL } from '@/data/seed'

export default function Reports() {
  const { spend, go, booting } = useApp()
  const lead = booting ? 1050 : 250
  const pct = Math.min(100, (spend.spent / spend.limit) * 100)

  return (
    <>
      <PageHead title="Reports" sub="Financial reports and analytics.">
        <button type="button" className="btn solid lg">
          <Icon name="download" size={18} />
          Export Report
        </button>
      </PageHead>

      <div className="ov-grid">
        {/* ---------------- Total income ---------------- */}
        <section className="card income-card" style={{ '--d': '0ms' } as React.CSSProperties}>
          <h2 className="card-title big rv" style={{ '--i': 0 } as React.CSSProperties}>
            Total Income
          </h2>
          <p className="card-sub rv" style={{ '--i': 1 } as React.CSSProperties}>
            View your income in a certain period of time
          </p>
          <div className="pnl-panel">
            <PnlChart data={PNL} />
          </div>
        </section>

        {/* ---------------- Spending limit ---------------- */}
        <section className="card limit-card" style={{ '--d': '90ms' } as React.CSSProperties}>
          <h2 className="card-title rv" style={{ '--i': 0 } as React.CSSProperties}>
            Monthly Spending Limit
          </h2>
          <button type="button" className="limit-bar rv" style={{ '--i': 1 } as React.CSSProperties} onClick={() => go('manage')} aria-label="Adjust spending limit">
            <span className={`limit-fill ${pct >= 90 ? 'warn' : ''}`} style={{ width: `${pct}%` }}>
              <em className="limit-tip">{Math.round(pct)}% used · Adjust</em>
            </span>
          </button>
          <div className="limit-foot rv" style={{ '--i': 2 } as React.CSSProperties}>
            <span>
              <b>
                <CountUp value={spend.spent} format={(n: number) => money(n)} delay={lead + 200} />
              </b>{' '}
              spent out of
            </span>
            <b>{money(spend.limit)}</b>
          </div>
        </section>
      </div>
    </>
  )
}
