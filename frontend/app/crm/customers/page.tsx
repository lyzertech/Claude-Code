'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const CUSTOMERS = [
  { id: 1, name: 'Acme Corporation', email: 'contact@acme.com', phone: '+1 234 567 8900', status: 'active', type: 'Enterprise', joinDate: '2026-01-15', totalSpent: 125000 },
  { id: 2, name: 'Tech Solutions Inc', email: 'info@techsol.com', phone: '+1 234 567 8901', status: 'active', type: 'SMB', joinDate: '2026-03-20', totalSpent: 45000 },
  { id: 3, name: 'Global Industries', email: 'hello@global.com', phone: '+1 234 567 8902', status: 'pending', type: 'Enterprise', joinDate: '2026-10-28', totalSpent: 0 },
  { id: 4, name: 'Startup Labs', email: 'team@startup.io', phone: '+1 234 567 8903', status: 'active', type: 'Startup', joinDate: '2026-11-01', totalSpent: 12000 },
  { id: 5, name: 'Digital Ventures', email: 'contact@digital.com', phone: '+1 234 567 8904', status: 'active', type: 'SMB', joinDate: '2026-02-10', totalSpent: 67000 },
  { id: 6, name: 'Innovation Corp', email: 'info@innovate.com', phone: '+1 234 567 8905', status: 'inactive', type: 'Enterprise', joinDate: '2025-08-05', totalSpent: 230000 },
]

export default function Customers() {
  const { openModal, go } = useApp()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filteredCustomers = CUSTOMERS.filter(customer => {
    const matchesFilter = filter === 'all' || customer.status === filter
    const matchesSearch = search === '' ||
      customer.name.toLowerCase().includes(search.toLowerCase()) ||
      customer.email.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <>
      <PageHead title="Customers" sub="Manage your customer relationships and contacts.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="plus" size={18} />
          New Customer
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
                className={`filter-tab ${filter === 'active' ? 'active' : ''}`}
                onClick={() => setFilter('active')}
              >
                Active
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
                className={`filter-tab ${filter === 'inactive' ? 'active' : ''}`}
                onClick={() => setFilter('inactive')}
              >
                Inactive
              </button>
            </div>
            <div className="search-box">
              <Icon name="search" size={16} />
              <input
                type="text"
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Customer Table */}
          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Join Date</th>
                  <th>Total Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer, i) => (
                  <tr key={customer.id} style={{ '--r': i } as any}>
                    <td><strong>{customer.name}</strong></td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <small>{customer.email}</small>
                        <small style={{ opacity: 0.7 }}>{customer.phone}</small>
                      </div>
                    </td>
                    <td>{customer.type}</td>
                    <td>
                      <span className={`badge ${customer.status}`}>
                        {customer.status}
                      </span>
                    </td>
                    <td>{customer.joinDate}</td>
                    <td><strong>${customer.totalSpent.toLocaleString()}</strong></td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" className="btn tiny" onClick={() => go('crm/visits')}>
                          <Icon name="calendar" size={14} />
                        </button>
                        <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
                          <Icon name="edit" size={14} />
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
