'use client'

import Icon from '@/components/Icon'

export default function AnnotationsTab() {
  return (
    <section className="card" style={{ '--d': '60ms' } as any}>
      <div className="section-head rv" style={{ '--i': 0 } as any}>
        <h2 className="card-title">Annotations</h2>
        <p className="card-sub">Notes and comments on energy data</p>
      </div>
      <div
        className="rv"
        style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}
      >
        <Icon
          name="info"
          size={64}
          style={{ opacity: 0.3, marginBottom: '1rem' }}
        />
        <p style={{ color: 'var(--text-2)' }}>
          Annotations content will appear here
        </p>
      </div>
    </section>
  )
}