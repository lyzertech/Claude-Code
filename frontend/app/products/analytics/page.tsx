'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { Kpi, PageHead, Segmented } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

export default function ProductsAnalyticsPage() {
  const [period, setPeriod] = useState('week')

  const data = {
    week: { views: 1245, sales: 89, revenue: 8942.50 },
    month: { views: 4890, sales: 342, revenue: 34200.75 },
    day: { views: 156, sales: 12, revenue: 1245.60 },
  }[period]!

  return (
    <>
      <PageHead title="Products Analytics" sub="Insights on product performance and customer behavior." />

      <Segmented
        items={[
          { key: 'day', label: 'Day' },
          { key: 'week', label: 'Week' },
          { key: 'month', label: 'Month' },
        ]}
        value={period}
        onChange={setPeriod}
      />

      <div className="kpis three">
        <Kpi icon="eye" label="Product Views" value={data.views} />
        <Kpi icon="chart" label="Orders" value={data.sales} />
        <Kpi icon="dollar" label="Revenue" value={data.revenue} format={(n) => `$${n.toFixed(2)}`} />
      </div>

      <div className="kpis three">
        <section className="card analytics-card">
          <h3>Sales Trend</h3>
          <div className="chart-placeholder">
            <Icon name="chart" size={48} />
            <p>Chart visualization would appear here</p>
          </div>
        </section>

        <section className="card analytics-card">
          <h3>Top Products</h3>
          <div className="product-list">
            {[
              { name: 'Widget Pro', sales: 45, revenue: 4499.55 },
              { name: 'Gadget Plus', sales: 28, revenue: 2832.00 },
              { name: 'Tool Kit', sales: 12, revenue: 1074.00 },
            ].map((p, i) => (
              <div key={p.name} className="analytics-row rv" style={{ '--i': i } as React.CSSProperties}>
                <span className="product-name">{p.name}</span>
                <span className="product-sales">{p.sales} sold</span>
                <span className="product-revenue">${p.revenue.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card analytics-card">
          <h3>Customer Insights</h3>
          <div className="insight-grid">
            <div className="insight-item">
              <h4>new customers</h4>
              <p className="big">42</p>
            </div>
            <div className="insight-item">
              <h4>repeat rate</h4>
              <p className="big">68%</p>
            </div>
            <div className="insight-item">
              <h4>avg order value</h4>
              <p className="big">${data.revenue / data.sales}</p>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}