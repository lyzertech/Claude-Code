'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Budget() {
  return (
    <>
      <PageHead title="Budget" sub="Plan and track your budgets.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          Create Budget
        </button>
      </PageHead>

      <div className="card-grid">
        {([
          { label: 'Monthly Budget', value: '$0.00', progress: 0, icon: 'card' },
          { label: 'Remaining', value: '$0.00', progress: 100, icon: 'layers' },
          { label: 'Spent This Month', value: '$0.00', progress: 0, icon: 'chart' },
        ] as const).map((item, i) => (
          <section key={item.label} className="card" style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
            <div className="rv" style={{ '--i': 0, padding: '1.5rem' } as React.CSSProperties}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <Icon name={item.icon} size={20} style={{ opacity: 0.6 }} />
                <small style={{ color: 'var(--text-2)', fontWeight: 500 }}>{item.label}</small>
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1rem' }}>{item.value}</h3>
              <div style={{ height: '4px', background: 'var(--bg-2)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${item.progress}%`, height: '100%', background: 'var(--accent)', transition: 'width 0.3s' }} />
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="card" style={{ '--d': '180ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Budget Categories</h2>
          <p className="card-sub">Track spending by category</p>
        </div>
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as React.CSSProperties}>
          <Icon name="layers" size={48} style={{ opacity: 0.2 }} />
          <p style={{ color: 'var(--text-2)', marginTop: '1rem' }}>No budget categories set up yet</p>
        </div>
      </section>
    </>
  )
}
