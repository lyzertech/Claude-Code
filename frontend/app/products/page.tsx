'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { Kpi, PageHead, Segmented } from '@/components/ui'
import { CHILD_MENUS } from '@/lib/childMenus'

export default function ProductsOverviewPage() {
  const items = CHILD_MENUS.products || []
  const [filter, setFilter] = useState('all')

  // Use CHILD_MENUS items as placeholder - products data not yet in AppProvider
  const shown = items.filter((p: any) => filter === 'all' || p.status === filter)

  return (
    <>
      <PageHead
        title="Products"
        sub="Manage your product catalog, inventory, and orders."
      >
        <button type="button" className="btn solid lg" onClick={() => {}}>
          <Icon name="plus" size={18} />
          New Product
        </button>
      </PageHead>

      <div className="kpis three">
        <Kpi
          icon="chart"
          label="Total Products"
          value={shown.length || items.length}
        />
        <Kpi
          icon="check"
          label="Available"
          value={0}
          note="In stock"
          tone="green"
        />
        <Kpi
          icon="clock"
          label="Low Stock"
          value={0}
          note="Needs attention"
          tone="amber"
        />
      </div>

      <div className="product-grid">
        <section className="card product-list-card">
          <div className="section-head rv">
            <Segmented
              items={[
                { key: 'all', label: 'All', count: items.length },
                { key: 'active', label: 'Active', count: 0 },
                { key: 'inactive', label: 'Inactive', count: 0 },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </div>
          <div className="product-rows" key={filter}>
            {shown.length === 0 ? (
              <div className="empty-state">
                <Icon name="chart" size={32} />
                <h3>No products</h3>
                <p>Start adding products to your catalog.</p>
              </div>
            ) : null}
            {shown.map((p: any, i: number) => (
              <div
                key={p.id}
                className="product-row rv"
                style={{ '--i': i } as React.CSSProperties}
              >
                <div className="product-info">
                  <strong>{p.label}</strong>
                  <small>{p.path}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
