'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead, Delta, CountUp } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const REPORT_METRICS = [
  { id: 'total_revenue', label: 'Total Revenue', value: 405000, delta: 12, icon: 'chart', period: 'This Quarter' },
  { id: 'active_customers', label: 'Active Customers', value: 1250, delta: 8, icon: 'user', period: 'This Month' },
  { id: 'conversion_rate', label: 'Conversion Rate', value: 34, delta: 5, icon: 'chart' as any, period: 'This Month' },
  { id: 'avg_deal_size', label: 'Avg Deal Size', value: 15600, delta: -3, icon: 'note', period: 'This Quarter' },
]

const TOP_CUSTOMERS = [
  { name: 'Innovation Corp', revenue: 230000, deals: 8, growth: 15 },
  { name: 'Acme Corporation', revenue: 125000, deals: 5, growth: 22 },
  { name: 'Digital Ventures', revenue: 67000, deals: 3, growth: 10 },
  { name: 'Tech Solutions Inc', revenue: 45000, deals: 2, growth: 8 },
  { name: 'Global Industries', revenue: 38000, deals: 1, growth: -5 },
]

export default function Reports() {
  const { openModal, booting } = useApp()
  const [hot, setHot] = useState('total_revenue')
  const lead = booting ? 1050 : 250

  return (
    <>
      <PageHead title="Reports & Analytics" sub="Track performance metrics and generate insights.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="download" size={18} />
          Export Report
        </button>
      </PageHead>

      <div className="crm-grid">
        {/* Metrics */}
        <section className="card stats-card" style={{ '--d': '0ms' } as any}>
          {REPORT_METRICS.map((metric, i) => (
            <button
              key={metric.id}
              type="button"
              className={`stat ${hot === metric.id ? 'hot' : ''}`}
              style={{ '--s': i } as any}
              onClick={() => setHot(metric.id)}
              aria-pressed={hot === metric.id}
            >
              <span className="stat-glow" aria-hidden="true" />
              <span className="stat-head">
                <span>{metric.label}</span>
                <i className="stat-ic">
                  <Icon name={metric.icon} size={17} />
                </i>
              </span>
              <strong className="stat-val">
                <CountUp
                  value={metric.value}
                  format={(n: number) =>
                    metric.id === 'conversion_rate'
                      ? `${Math.round(n)}%`
                      : metric.id === 'total_revenue' || metric.id === 'avg_deal_size'
                        ? `$${Math.round(n).toLocaleString('en-US')}`
                        : Math.round(n).toLocaleString('en-US')
                  }
                  delay={lead + 150 + i * 90}
                />
              </strong>
              <span className="stat-foot">
                <Delta value={metric.delta} glass={hot === metric.id} />
                <span>{metric.period}</span>
              </span>
            </button>
          ))}
        </section>

        {/* Top Customers */}
        <section className="card" style={{ '--d': '90ms', gridColumn: 'span 2' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Top Customers by Revenue</h2>
            <button type="button" className="btn tiny" onClick={() => openModal('transfer')}>
              View Details
            </button>
          </div>
          <div className="rv" style={{ '--i': 1 } as any}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Total Revenue</th>
                  <th>Deals</th>
                  <th>Growth</th>
                </tr>
              </thead>
              <tbody>
                {TOP_CUSTOMERS.map((customer, i) => (
                  <tr key={customer.name} style={{ '--r': i } as any}>
                    <td><strong>{customer.name}</strong></td>
                    <td><strong>${customer.revenue.toLocaleString()}</strong></td>
                    <td>{customer.deals} deals</td>
                    <td>
                      <Delta value={customer.growth} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick Reports */}
        <section className="card" style={{ '--d': '180ms' } as any}>
          <h2 className="card-title rv" style={{ '--i': 0 } as any}>
            Quick Reports
          </h2>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div className="action-grid">
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="chart" size={24} />
                <span>Sales Report</span>
              </button>
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="user" size={24} />
                <span>Customer Report</span>
              </button>
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="note" size={24} />
                <span>Revenue Report</span>
              </button>
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="calendar" size={24} />
                <span>Activity Report</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
