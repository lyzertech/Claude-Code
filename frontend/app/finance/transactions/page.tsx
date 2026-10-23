'use client'

import { useState } from 'react'
import { PageHead, Segmented, Empty } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Transactions() {
  const [filter, setFilter] = useState('all')
  const [transactions] = useState([])

  return (
    <>
      <PageHead title="Transactions" sub="View and manage all financial transactions.">
        <button type="button" className="btn solid lg">
          <Icon name="refresh" size={18} />
          Sync Transactions
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' }}>
        <Segmented
          items={[
            { key: 'all', label: 'All' },
            { key: 'income', label: 'Income' },
            { key: 'expense', label: 'Expenses' },
            { key: 'pending', label: 'Pending' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <section className="card" style={{ '--d': '60ms' }}>
        <div className="section-head rv" style={{ '--i': 0 }}>
          <h2 className="card-title">Transaction History</h2>
          <p className="card-sub">All financial transactions</p>
        </div>
        <div className="rv" style={{ '--i': 1 }}>
          {transactions.length === 0 ? (
            <Empty icon="card" title="No transactions" body="Transaction history will appear here" />
          ) : null}
        </div>
      </section>
    </>
  )
}
