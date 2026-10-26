'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Analysis() {
  const [activeTab, setActiveTab] = useState('energy')

  return (
    <>
      <PageHead title="Analysis" sub="Energy analysis and consumption monitoring.">
        <button type="button" className="btn solid lg">
          <Icon name="chart" size={18} />
          Generate Report
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'energy', label: 'Energy' },
            { key: 'accumulative', label: 'Accumulative' },
            { key: 'heatmap', label: 'Heatmap' },
            { key: 'schedule', label: 'Schedule' },
            { key: 'energy-flow', label: 'Energy Flow' },
            { key: 'load-duration', label: 'Load Duration Curve' },
            { key: 'annotations', label: 'Annotations' },
            { key: 'demand', label: 'Demand' },
            { key: 'realtime', label: 'Realtime' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'energy' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Energy</h2>
            <p className="card-sub">Energy consumption analysis and metrics</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Energy analysis content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'accumulative' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Accumulative</h2>
            <p className="card-sub">Cumulative energy consumption over time</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Accumulative data will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'heatmap' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Heatmap</h2>
            <p className="card-sub">Visualize consumption patterns by time and location</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Heatmap visualization will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'schedule' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Schedule</h2>
            <p className="card-sub">Scheduled billing and reporting periods</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="calendar" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Schedule content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'energy-flow' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Energy Flow</h2>
            <p className="card-sub">Track energy flow and distribution</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Energy flow visualization will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'load-duration' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Load Duration Curve</h2>
            <p className="card-sub">Analyze load distribution patterns</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Load duration curve will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'annotations' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Annotations</h2>
            <p className="card-sub">Notes and comments on energy data</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="info" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Annotations content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'demand' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Demand</h2>
            <p className="card-sub">Peak demand analysis and forecasting</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Demand analysis content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'realtime' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Realtime</h2>
            <p className="card-sub">Live energy consumption monitoring</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="refresh" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Realtime monitoring will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
