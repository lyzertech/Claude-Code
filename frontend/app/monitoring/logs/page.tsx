'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Logs() {
  const [filter, setFilter] = useState('all')

  return (
    <>
      <PageHead title="Logs" sub="View and search through system logs.">
        <button type="button" className="btn lg">
          <Icon name="refresh" size={18} />
          Refresh
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">System Logs</h2>
          <Segmented
            items={[
              { key: 'all', label: 'All' },
              { key: 'error', label: 'Errors' },
              { key: 'warning', label: 'Warnings' },
              { key: 'info', label: 'Info' },
            ]}
            value={filter}
            onChange={setFilter}
          />
        </div>
        <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as React.CSSProperties}>
          <Icon name="note" size={48} style={{ opacity: 0.2 }} />
          <p style={{ color: 'var(--text-2)', marginTop: '1rem' }}>Log entries will appear here</p>
        </div>
      </section>
    </>
  )
}
