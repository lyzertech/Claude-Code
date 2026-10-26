'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function ReportAnalytics() {
  const [activeTab, setActiveTab] = useState('configs')

  return (
    <>
      <PageHead title="Report Analytics" sub="Configure, generate, and manage analytics reports.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          New Report
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'configs', label: 'Configs Report' },
            { key: 'generate', label: 'Generate Report' },
            { key: 'previous', label: 'Previous Report' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'configs' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Configs Report</h2>
            <p className="card-sub">Configure report templates and settings</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Report configuration content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'generate' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Generate Report</h2>
            <p className="card-sub">Create new analytics reports</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Report generation interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'previous' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Previous Report</h2>
            <p className="card-sub">View and download previous reports</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="download" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Previous reports list will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
