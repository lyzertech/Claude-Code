'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const VISITS = [
  { id: 1, customer: 'Acme Corporation', date: '2026-11-05', time: '10:00 AM', type: 'Sales Visit', status: 'confirmed', assignedTo: 'John Smith', location: 'Client Office' },
  { id: 2, customer: 'Tech Solutions Inc', date: '2026-11-06', time: '2:00 PM', type: 'Demo', status: 'pending', assignedTo: 'Jane Doe', location: 'Virtual' },
  { id: 3, customer: 'Global Industries', date: '2026-11-07', time: '11:30 AM', type: 'Follow-up', status: 'confirmed', assignedTo: 'John Smith', location: 'Client Office' },
  { id: 4, customer: 'Startup Labs', date: '2026-11-08', time: '3:00 PM', type: 'Sales Visit', status: 'pending', assignedTo: 'Bob Wilson', location: 'Our Office' },
  { id: 5, customer: 'Digital Ventures', date: '2026-11-10', time: '9:00 AM', type: 'Support', status: 'confirmed', assignedTo: 'Jane Doe', location: 'Virtual' },
]

export default function Visits() {
  const { openModal, go } = useApp()
  const [filter, setFilter] = useState('all')

  const filteredVisits = VISITS.filter(visit =>
    filter === 'all' || visit.status === filter
  )

  return (
    <>
      <PageHead title="Customer Visits" sub="Schedule and track customer visits and appointments.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="plus" size={18} />
          Schedule Visit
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
                All Visits
              </button>
              <button
                type="button"
                className={`filter-tab ${filter === 'confirmed' ? 'active' : ''}`}
                onClick={() => setFilter('confirmed')}
              >
                Confirmed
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

          {/* Visits Table */}
          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVisits.map((visit, i) => (
                  <tr key={visit.id} style={{ '--r': i } as any}>
                    <td><strong>{visit.customer}</strong></td>
                    <td>{visit.date}</td>
                    <td>{visit.time}</td>
                    <td>{visit.type}</td>
                    <td>{visit.location}</td>
                    <td>{visit.assignedTo}</td>
                    <td>
                      <span className={`badge ${visit.status}`}>
                        {visit.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
                          <Icon name="edit" size={14} />
                        </button>
                        <button type="button" className="btn tiny" onClick={() => go('crm/customers')}>
                          <Icon name="user" size={14} />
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
