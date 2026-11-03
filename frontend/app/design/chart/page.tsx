'use client'

import { PageHead, Empty } from '@/components/ui'
import Icon from '@/components/Icon'

export default function DesignChart() {
  return (
    <>
      <PageHead title="Chart Components" sub="Data visualization and chart designs.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          New Chart
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Chart Designs</h2>
          <p className="card-sub">Explore data visualization patterns</p>
        </div>
        <div className="rv" style={{ '--i': 1 } as React.CSSProperties}>
          <Empty icon="chart" title="No charts yet" body="Create your first chart design to get started" />
        </div>
      </section>
    </>
  )
}
