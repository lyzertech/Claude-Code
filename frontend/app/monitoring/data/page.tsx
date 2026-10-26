'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function DataManagement() {
  const [activeTab, setActiveTab] = useState('exports')

  return (
    <>
      <PageHead title="Data Management" sub="Import, export, and manage energy data and logs.">
        <button type="button" className="btn solid lg">
          <Icon name="download" size={18} />
          Export Data
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'exports', label: 'Data Exports' },
            { key: 'forwards', label: 'Data Forwards' },
            { key: 'import', label: 'Data Import' },
            { key: 'energy-exports', label: 'Energy Exports' },
            { key: 'max-min', label: 'Max Min Export' },
            { key: 'edit', label: 'Data Edit' },
            { key: 'vee', label: 'Manual VEE' },
            { key: 'logs', label: 'Logs' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'exports' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Data Exports</h2>
            <p className="card-sub">Export data in various formats</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="download" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Data exports interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'forwards' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Data Forwards</h2>
            <p className="card-sub">Configure automatic data forwarding</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="refresh" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Data forwards configuration will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'import' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Data Import</h2>
            <p className="card-sub">Import energy data from external sources</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="upload" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Data import interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'energy-exports' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Energy Exports</h2>
            <p className="card-sub">Export energy consumption data</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Energy exports interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'max-min' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Max Min Export</h2>
            <p className="card-sub">Export maximum and minimum values</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Max min export interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'edit' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Data Edit</h2>
            <p className="card-sub">Edit and correct energy data</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="edit" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Data editing interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'vee' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Manual VEE</h2>
            <p className="card-sub">Manual validation, estimation, and editing</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="check" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Manual VEE interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'logs' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Logs</h2>
            <p className="card-sub">View system and data processing logs</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="info" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Logs viewer will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
