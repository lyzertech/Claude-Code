'use client'

import { PageHead, Empty } from '@/components/ui'
import Icon from '@/components/Icon'

export default function DesignReports() {
  return (
    <>
      <PageHead title="Report Designs" sub="Report layouts and templates.">
        <button type="button" className="btn solid lg">
          <Icon name="download" size={18} />
          Export Template
        </button>
      </PageHead>

      <section className="card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <div className="section-head rv" style={{ '--i': 0 } as React.CSSProperties}>
          <h2 className="card-title">Report Templates</h2>
          <p className="card-sub">Pre-built report layouts and designs</p>
        </div>
        <div className="rv" style={{ '--i': 1 } as React.CSSProperties}>
          <Empty icon="note" title="No reports yet" body="Create your first report template to get started" />
        </div>
      </section>
    </>
  )
}
