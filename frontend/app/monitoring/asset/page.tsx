'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function AssetManagement() {
  const [activeTab, setActiveTab] = useState('facilities')

  return (
    <>
      <PageHead title="Asset Management" sub="Manage facilities, devices, and monitoring infrastructure.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          Add Asset
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'facilities', label: 'Facilities' },
            { key: 'devices', label: 'Devices' },
            { key: 'meter-points', label: 'Meter Points' },
            { key: 'alerts', label: 'Alerts' },
            { key: 'alert-event', label: 'Alert Event' },
            { key: 'alert-rules', label: 'Alert Rules' },
            { key: 'pq-event', label: 'PQ Event' },
            { key: 'portfolio', label: 'Portfolio' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'facilities' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Facilities</h2>
            <p className="card-sub">Manage facility locations and infrastructure</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="location" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Facilities content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'devices' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Devices</h2>
            <p className="card-sub">Monitor and configure connected devices</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Devices content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'meter-points' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Meter Points</h2>
            <p className="card-sub">Manage meter point configurations and readings</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Meter points content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'alerts' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Alerts</h2>
            <p className="card-sub">View and manage active alerts</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="bell" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Alerts content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'alert-event' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Alert Event</h2>
            <p className="card-sub">Track alert event history and details</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="bell" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Alert event content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'alert-rules' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Alert Rules</h2>
            <p className="card-sub">Configure alert conditions and thresholds</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Alert rules content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'pq-event' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">PQ Event</h2>
            <p className="card-sub">Power quality event monitoring and analysis</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>PQ event content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'portfolio' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Portfolio</h2>
            <p className="card-sub">Manage asset portfolios and groups</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Portfolio content will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
