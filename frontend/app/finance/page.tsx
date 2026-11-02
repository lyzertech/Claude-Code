'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Finance() {
  return (
    <>
      <PageHead title="Finance" sub="Manage financial reports and budgets.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          New Report
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Financial Overview</h2>
          <p className="card-sub">Track budgets and expenses</p>
        </div>
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as React.CSSProperties}>
          <Icon name="card" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-2)' }}>Financial dashboard content will appear here</p>
        </div>
      </section>
    </>
  )
}
