'use client'

import { PageHead, Empty } from '@/components/ui'
import Icon from '@/components/Icon'

export default function DesignTable() {
  return (
    <>
      <PageHead title="Table Components" sub="Data table designs and variations.">
        <button type="button" className="btn solid lg">
          <Icon name="plus" size={18} />
          New Table
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Table Designs</h2>
          <p className="card-sub">Explore table layouts and patterns</p>
        </div>
        <div className="rv" style={{ '--i': 1 } as React.CSSProperties}>
          <Empty icon="note" title="No tables yet" body="Create your first table design to get started" />
        </div>
      </section>
    </>
  )
}
