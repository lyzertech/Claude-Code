'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Tracking() {
  return (
    <>
      <PageHead title="Live Tracking" sub="Real-time location tracking for all vehicles.">
        <button type="button" className="btn solid lg">
          <Icon name="pin" size={18} />
          Center Map
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Vehicle Locations</h2>
          <p className="card-sub">Real-time GPS tracking</p>
        </div>
        <div className="rv" style={{ '--i': 1, padding: '3rem', textAlign: 'center', background: 'var(--bg-2)', borderRadius: '8px', margin: '1rem' } as React.CSSProperties}>
          <Icon name="pin" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-2)' }}>Interactive map will appear here</p>
          <small style={{ color: 'var(--text-3)', display: 'block', marginTop: '0.5rem' }}>Showing 0 active vehicles</small>
        </div>
      </section>
    </>
  )
}
