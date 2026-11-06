'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const PAYMENTS = [
  { id: 'PAY-001', invoice: 'INV-001', customer: 'Acme Corporation', date: '2026-10-20', amount: 45000, method: 'Bank Transfer', status: 'completed', reference: 'TRF-2026-001' },
  { id: 'PAY-002', invoice: 'INV-002', customer: 'Tech Solutions Inc', date: '2026-10-25', amount: 28000, method: 'Credit Card', status: 'completed', reference: 'CC-2026-002' },
  { id: 'PAY-003', invoice: 'INV-005', customer: 'Digital Ventures', date: '2026-11-03', amount: 38000, method: 'Bank Transfer', status: 'pending', reference: 'TRF-2026-003' },
  { id: 'PAY-004', invoice: 'INV-003', customer: 'Global Industries', date: '2026-11-04', amount: 20000, method: 'Check', status: 'processing', reference: 'CHK-2026-004' },
]

export default function Payments() {
  const { openModal } = useApp()
  const [filter, setFilter] = useState('all')

  const filteredPayments = PAYMENTS.filter(payment =>
    filter === 'all' || payment.status === filter
  )

  return (
    <>
      <PageHead title="Payments" sub="Track and manage customer payments and transactions.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="plus" size={18} />
          Record Payment
        </button>
      </PageHead>

      <div className="crm-grid">
        {/* Stats */}
        <section className="card" style={{ '--d': '0ms' } as any}>
          <div className="rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Received This Month</span>
            <h2 className="card-value">$131,000</h2>
            <small>4 payments received</small>
          </div>
        </section>

        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Pending</span>
            <h2 className="card-value">$38,000</h2>
            <small>1 payment pending</small>
          </div>
        </section>

        <section className="card" style={{ '--d': '120ms' } as any}>
          <div className="rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Processing</span>
            <h2 className="card-value">$20,000</h2>
            <small>1 payment processing</small>
          </div>
        </section>

        {/* Payments Table */}
        <section className="card" style={{ '--d': '180ms', gridColumn: 'span 3' } as any}>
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
                className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'processing' ? 'active' : ''}`}
                onClick={() => setFilter('processing')}
              >
                Processing
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending
              </button>
            </div>
          </div>

          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment, i) => (
                  <tr key={payment.id} style={{ '--r': i } as any}>
                    <td><strong>{payment.id}</strong></td>
                    <td>{payment.invoice}</td>
                    <td>{payment.customer}</td>
                    <td>{payment.date}</td>
                    <td><strong>${payment.amount.toLocaleString()}</strong></td>
                    <td>{payment.method}</td>
                    <td><small>{payment.reference}</small></td>
                    <td>
                      <span className={`badge ${payment.status}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
                          <Icon name="eye" size={14} />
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
