'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const INVOICES = [
  { id: 'INV-001', customer: 'Acme Corporation', date: '2026-10-15', dueDate: '2026-11-15', amount: 45000, paid: 45000, status: 'paid' },
  { id: 'INV-002', customer: 'Tech Solutions Inc', date: '2026-10-20', dueDate: '2026-11-20', amount: 28000, paid: 28000, status: 'paid' },
  { id: 'INV-003', customer: 'Global Industries', date: '2026-11-01', dueDate: '2026-12-01', amount: 67000, paid: 0, status: 'pending' },
  { id: 'INV-004', customer: 'Startup Labs', date: '2026-11-02', dueDate: '2026-12-02', amount: 15000, paid: 0, status: 'pending' },
  { id: 'INV-005', customer: 'Digital Ventures', date: '2026-10-10', dueDate: '2026-11-10', amount: 38000, paid: 0, status: 'overdue' },
]

export default function Invoices() {
  const { openModal } = useApp()
  const [filter, setFilter] = useState('all')

  const filteredInvoices = INVOICES.filter(invoice =>
    filter === 'all' || invoice.status === filter
  )

  return (
    <>
      <PageHead title="Invoices" sub="Manage customer invoices and billing.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="plus" size={18} />
          New Invoice
        </button>
      </PageHead>

      <div className="crm-grid">
        {/* Stats */}
        <section className="card" style={{ '--d': '0ms' } as any}>
          <div className="rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Total Outstanding</span>
            <h2 className="card-value">$120,000</h2>
            <small>3 pending invoices</small>
          </div>
        </section>

        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Paid This Month</span>
            <h2 className="card-value">$73,000</h2>
            <small>2 invoices paid</small>
          </div>
        </section>

        <section className="card" style={{ '--d': '120ms' } as any}>
          <div className="rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Overdue</span>
            <h2 className="card-value warn">$38,000</h2>
            <small>1 invoice overdue</small>
          </div>
        </section>

        {/* Invoices Table */}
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
                className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'paid' ? 'active' : ''}`}
                onClick={() => setFilter('paid')}
              >
                Paid
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'overdue' ? 'active' : ''}`}
                onClick={() => setFilter('overdue')}
              >
                Overdue
              </button>
            </div>
          </div>

          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Paid</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice, i) => (
                  <tr key={invoice.id} style={{ '--r': i } as any}>
                    <td><strong>{invoice.id}</strong></td>
                    <td>{invoice.customer}</td>
                    <td>{invoice.date}</td>
                    <td>{invoice.dueDate}</td>
                    <td><strong>${invoice.amount.toLocaleString()}</strong></td>
                    <td>${invoice.paid.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${invoice.status}`}>
                        {invoice.status}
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
