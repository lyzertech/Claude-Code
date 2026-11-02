'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Forecast() {
  return (
    <>
      <PageHead title="Forecast" sub="Financial projections and predictions.">
        <button type="button" className="btn solid lg">
          <Icon name="refresh" size={18} />
          Recalculate
        </button>
      </PageHead>

      <div className="card-grid">
        {[
          { period: 'Next Month', amount: '$0.00', change: '+0%' },
          { period: 'Next Quarter', amount: '$0.00', change: '+0%' },
          { period: 'Next Year', amount: '$0.00', change: '+0%' },
        ].map((forecast, i) => (
          <section key={forecast.period} className="card" style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
            <div className="rv" style={{ '--i': 0, padding: '1.5rem' } as React.CSSProperties}>
              <small style={{ color: 'var(--text-2)', fontWeight: 500, display: 'block', marginBottom: '0.5rem' }}>{forecast.period}</small>
              <h3 style={{ fontSize: '2rem', fontWeight: 700 }}>{forecast.amount}</h3>
              <span className="pill-tag" style={{ marginTop: '0.75rem' }}>{forecast.change}</span>
            </div>
          </section>
        ))}
      </div>

      <section className="card" style={{ '--d': '180ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Forecast Chart</h2>
          <p className="card-sub">Projected income and expenses</p>
        </div>
        <div className="rv" style={{ '--i': 1, padding: '3rem', textAlign: 'center', background: 'var(--bg-2)', borderRadius: '8px', margin: '1rem' } as React.CSSProperties}>
          <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-2)' }}>Financial forecast visualization</p>
          <small style={{ color: 'var(--text-3)', display: 'block', marginTop: '0.5rem' }}>Based on historical data and trends</small>
        </div>
      </section>
    </>
  )
}
