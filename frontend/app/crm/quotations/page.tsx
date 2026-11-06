'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const QUOTATIONS = [
  { id: 'Q-001', customer: 'Acme Corporation', date: '2026-11-01', amount: 45000, validUntil: '2026-11-15', status: 'pending', items: 5 },
  { id: 'Q-002', customer: 'Tech Solutions Inc', date: '2026-11-02', amount: 28000, validUntil: '2026-11-16', status: 'accepted', items: 3 },
  { id: 'Q-003', customer: 'Global Industries', date: '2026-11-03', amount: 67000, validUntil: '2026-11-17', status: 'pending', items: 8 },
  { id: 'Q-004', customer: 'Startup Labs', date: '2026-11-03', amount: 15000, validUntil: '2026-11-17', status: 'draft', items: 2 },
  { id: 'Q-005', customer: 'Digital Ventures', date: '2026-10-28', amount: 38000, validUntil: '2026-11-11', status: 'rejected', items: 4 },
]

export default function Quotations() {
  const { openModal } = useApp()
  const [filter, setFilter] = useState('all')

  const filteredQuotations = QUOTATIONS.filter(quote =>
    filter === 'all' || quote.status === filter
  )

  return (
    <>
      <PageHead title="Quotations" sub="Create and manage customer quotations and proposals.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="plus" size={18} />
          New Quotation
        </button>
      </PageHead>

      <div className="crm-grid">
        <section className="card" style={{ '--d': '0ms', gridColumn: 'span 3' } as any}>
          {/* Filters */}
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <div className="filter-tabs">
              <button
                type="button"
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'draft' ? 'active' : ''}`}
                onClick={() => setFilter('draft')}
              >
                Draft
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'accepted' ? 'active' : ''}`}
                onClick={() => setFilter('accepted')}
              >
                Accepted
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'rejected' ? 'active' : ''}`}
                onClick={() => setFilter('rejected')}
              >
                Rejected
              </button>
            </div>
          </div>

          {/* Quotations Table */}
          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quote ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Items</th>
                  <th>Valid Until</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuotations.map((quote, i) => (
                  <tr key={quote.id} style={{ '--r': i } as any}>
                    <td><strong>{quote.id}</strong></td>
                    <td>{quote.customer}</td>
                    <td>{quote.date}</td>
                    <td><strong>${quote.amount.toLocaleString()}</strong></td>
                    <td>{quote.items} items</td>
                    <td>{quote.validUntil}</td>
                    <td>
                      <span className={`badge ${quote.status}`}>
                        {quote.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
                          <Icon name="eye" size={14} />
                        </button>
                        <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
                          <Icon name="edit" size={14} />
                        </button>
                        <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
                          <Icon name="download" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  )
}
