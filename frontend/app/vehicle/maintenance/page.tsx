'use client'

import { useState } from 'react'
import { PageHead, Segmented, Empty } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Maintenance() {
  const [filter, setFilter] = useState('upcoming')
  const [records] = useState([])

  return (
    <>
      <PageHead title="Maintenance" sub="Track and schedule vehicle maintenance.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          Schedule Maintenance
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as React.CSSProperties}>
        <Segmented
          items={[
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'overdue', label: 'Overdue' },
            { key: 'completed', label: 'Completed' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <section className="card" style={{ '--d': '60ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Maintenance Schedule</h2>
          <p className="card-sub">Service records and upcoming work</p>
        </div>
        <div className="rv" style={{ '--i': 1 } as React.CSSProperties}>
          {records.length === 0 ? (
            <Empty icon="gear" title="No maintenance records" body="Schedule routine maintenance to keep your fleet running." />
          ) : null}
        </div>
      </section>
    </>
  )
}
