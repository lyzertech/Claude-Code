'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Monitoring() {
  const [activeTab, setActiveTab] = useState('custom-dashboards')

  return (
    <>
      <PageHead title="Monitoring" sub="Monitor system performance and analytics in real-time.">
        <button type="button" className="btn solid lg">
          <Icon name="refresh" size={18} />
          Refresh Data
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'custom-dashboards', label: 'Custom Dashboards' },
            { key: 'facility-dashboard', label: 'Facility Dashboard' },
            { key: 'workspace', label: 'Workspace' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'custom-dashboards' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Custom Dashboards</h2>
            <p className="card-sub">Create and manage custom monitoring dashboards</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Custom dashboards content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'facility-dashboard' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Facility Dashboard</h2>
            <p className="card-sub">Monitor facility-level metrics and performance</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="location" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Facility dashboard content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'workspace' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Workspace</h2>
            <p className="card-sub">Collaborative monitoring workspace</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Workspace content will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
