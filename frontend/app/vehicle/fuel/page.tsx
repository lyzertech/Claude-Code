'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Fuel() {
  return (
    <>
      <PageHead title="Fuel Usage" sub="Monitor fuel consumption and optimize efficiency.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          Add Fuel Entry
        </button>
      </PageHead>

      <div className="card-grid">
        {([
          { label: 'Total Fuel Cost', value: '$0.00', icon: 'card' },
          { label: 'Average MPG', value: '0.0', icon: 'chart' },
          { label: 'Fuel Entries', value: '0', icon: 'note' },
          { label: 'Cost per Mile', value: '$0.00', icon: 'layers' },
        ] as const).map((stat, i) => (
          <section key={stat.label} className="card" style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
            <div className="rv" style={{ '--i': 0, padding: '1.5rem' } as React.CSSProperties}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <Icon name={stat.icon} size={20} style={{ opacity: 0.6 }} />
                <small style={{ color: 'var(--text-2)', fontWeight: 500 }}>{stat.label}</small>
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 700 }}>{stat.value}</h3>
            </div>
          </section>
        ))}
      </div>

      <section className="card" style={{ '--d': '240ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Fuel History</h2>
          <p className="card-sub">Recent fuel entries</p>
        </div>
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as React.CSSProperties}>
          <Icon name="layers" size={48} style={{ opacity: 0.2 }} />
          <p style={{ color: 'var(--text-2)', marginTop: '1rem' }}>No fuel entries yet</p>
        </div>
      </section>
    </>
  )
}
