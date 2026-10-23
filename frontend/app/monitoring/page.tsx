'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Monitoring() {
  return (
    <>
      <PageHead title="Monitoring" sub="Monitor system performance and analytics in real-time.">
        <button type="button" className="btn solid lg">
          <Icon name="refresh" size={18} />
          Refresh Data
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' }}>
        <div className="section-head rv" style={{ '--i': 0 }}>
          <h2 className="card-title">System Overview</h2>
          <p className="card-sub">Real-time monitoring dashboard</p>
        </div>
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' }}>
          <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-2)' }}>Monitoring dashboard content will appear here</p>
        </div>
      </section>
    </>
  )
}
