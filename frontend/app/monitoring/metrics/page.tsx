'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Metrics() {
  return (
    <>
      <PageHead title="Metrics" sub="View detailed performance metrics and KPIs.">
        <button type="button" className="btn solid lg">
          <Icon name="refresh" size={18} />
          Refresh
        </button>
      </PageHead>

      <div className="card-grid">
        {['CPU Usage', 'Memory', 'Disk I/O', 'Network'].map((metric, i) => (
          <section key={metric} className="card" style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
            <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
              <h3 className="card-title">{metric}</h3>
              <span className="pill-tag">Live</span>
            </div>
            <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as React.CSSProperties}>
              <Icon name="chart" size={48} style={{ opacity: 0.2 }} />
              <p style={{ color: 'var(--text-2)', marginTop: '1rem' }}>Metric visualization</p>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
