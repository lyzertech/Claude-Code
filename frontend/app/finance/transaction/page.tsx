'use client'

import { PageHead } from '@/components/ui'
import Icon from '@/components/Icon'
import ActivityTable from '@/components/ActivityTable'
import { useApp } from '@/components/providers/AppProvider'

export default function Transaction() {
  const { openModal } = useApp()

  return (
    <>
      <PageHead title="Transaction" sub="View and manage all financial transactions.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="transfer" size={18} />
          New Transaction
        </button>
      </PageHead>

      {/* ---------------- Transaction activities ---------------- */}
      <section className="card activity-card" style={{ '--d': '0ms' } as React.CSSProperties}>
        <ActivityTable initialSelected={['a4']} />
      </section>
    </>
  )
}
