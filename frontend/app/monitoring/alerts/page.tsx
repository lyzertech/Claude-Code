'use client'

import { useState } from 'react'
import { PageHead, Empty } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Alerts() {
  const [alerts] = useState([])

  return (
    <>
      <PageHead title="Alerts" sub="Configure and monitor system alerts and notifications.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          New Alert Rule
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Active Alerts</h2>
          <p className="card-sub">Real-time system alerts</p>
        </div>
        <div className="rv" style={{ '--i': 1 } as React.CSSProperties}>
          {alerts.length === 0 ? (
            <Empty icon="bell" title="No active alerts" body="All systems running smoothly" />
          ) : null}
        </div>
      </section>
    </>
  )
}
