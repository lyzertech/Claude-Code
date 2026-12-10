'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { CountUp, Delta, PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const CRM_STATS = [
  { id: 'customers', label: 'Total Customers', value: 1250, delta: 12, icon: 'user' },
  { id: 'visits', label: 'Active Visits', value: 87, delta: 5, icon: 'calendar' },
  { id: 'quotations', label: 'Pending Quotes', value: 45, delta: -3, icon: 'note' },
  { id: 'revenue', label: 'Monthly Revenue', value: 125000, delta: 8, icon: 'chart' },
]

const RECENT_CUSTOMERS = [
  { id: 1, name: 'Acme Corporation', email: 'contact@acme.com', phone: '+1 234 567 8900', status: 'active', joinDate: '2026-10-15' },
  { id: 2, name: 'Tech Solutions Inc', email: 'info@techsol.com', phone: '+1 234 567 8901', status: 'active', joinDate: '2026-10-20' },
  { id: 3, name: 'Global Industries', email: 'hello@global.com', phone: '+1 234 567 8902', status: 'pending', joinDate: '2026-10-28' },
  { id: 4, name: 'Startup Labs', email: 'team@startup.io', phone: '+1 234 567 8903', status: 'active', joinDate: '2026-11-01' },
]

const UPCOMING_VISITS = [
  { id: 1, customer: 'Acme Corporation', date: '2026-11-05', time: '10:00 AM', type: 'Sales Visit', status: 'confirmed' },
  { id: 2, customer: 'Tech Solutions Inc', date: '2026-11-06', time: '2:00 PM', type: 'Demo', status: 'pending' },
  { id: 3, customer: 'Global Industries', date: '2026-11-07', time: '11:30 AM', type: 'Follow-up', status: 'confirmed' },
]

export default function CRMOverview() {
  const { openModal, go, booting } = useApp()
  const [hot, setHot] = useState('customers')
  const lead = booting ? 1050 : 250

  return (
    <>
      <PageHead title="CRM Overview" sub="Manage customer relationships, track visits, and monitor sales performance.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="plus" size={18} />
          New Customer
        </button>
      </PageHead>

      <div className="crm-grid">
        {/* Stats Section */}
        <section className="card stats-card" style={{ '--d': '0ms' } as any}>
          {CRM_STATS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`stat ${hot === s.id ? 'hot' : ''}`}
              style={{ '--s': i } as any}
              onClick={() => setHot(s.id)}
              aria-pressed={hot === s.id}
            >
              <span className="stat-glow" aria-hidden="true" />
              <span className="stat-head">
                <span>{s.label}</span>
                <i className="stat-ic">
                  <Icon name={s.icon as any} size={17} />
                </i>
              </span>
              <strong className="stat-val">
                <CountUp
                  value={s.value}
                  format={(n: number) => s.id === 'revenue' ? `$${Math.round(n).toLocaleString('en-US')}` : Math.round(n).toLocaleString('en-US')}
                  delay={lead + 150 + i * 90}
                />
              </strong>
              <span className="stat-foot">
                <Delta value={s.delta} glass={hot === s.id} />
                <span>This month</span>
              </span>
            </button>
          ))}
        </section>

        {/* Recent Customers */}
        <section className="card" style={{ '--d': '90ms', gridColumn: 'span 2' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Recent Customers</h2>
            <button type="button" className="btn tiny" onClick={() => go('crm/customers')}>
              View All
            </button>
          </div>
          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Join Date</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_CUSTOMERS.map((customer, i) => (
                  <tr key={customer.id} style={{ '--r': i } as any}>
                    <td><strong>{customer.name}</strong></td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>
                      <span className={`badge ${customer.status}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td>{customer.joinDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Upcoming Visits */}
        <section className="card" style={{ '--d': '180ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Upcoming Visits</h2>
            <button type="button" className="btn tiny solid" onClick={() => go('crm/visits')}>
              <Icon name="plus" size={14} />
              Schedule
            </button>
          </div>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div className="list-stack">
              {UPCOMING_VISITS.map((visit, i) => (
                <div key={visit.id} className="list-item" style={{ '--l': i } as any}>
                  <div className="list-icon">
                    <Icon name="calendar" size={20} />
                  </div>
                  <div className="list-content">
                    <strong>{visit.customer}</strong>
                    <small>{visit.type} • {visit.date} at {visit.time}</small>
                  </div>
                  <span className={`badge ${visit.status}`}>
                    {visit.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="card" style={{ '--d': '270ms' } as any}>
          <h2 className="card-title rv" style={{ '--i': 0 } as any}>
            Quick Actions
          </h2>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div className="action-grid">
              <button type="button" className="action-btn" onClick={() => go('crm/customers')}>
                <Icon name="user" size={24} />
                <span>Add Customer</span>
              </button>
              <button type="button" className="action-btn" onClick={() => go('crm/visits')}>
                <Icon name="calendar" size={24} />
                <span>Schedule Visit</span>
              </button>
              <button type="button" className="action-btn" onClick={() => go('crm/quotations')}>
                <Icon name="note" size={24} />
                <span>Create Quote</span>
              </button>
              <button type="button" className="action-btn" onClick={() => go('crm/invoices')}>
                <Icon name="receipt" size={24} />
                <span>New Invoice</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
