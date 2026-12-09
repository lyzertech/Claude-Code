'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { Empty, PageHead, Segmented } from '@/components/ui'
import { CHILD_MENUS } from '@/lib/childMenus'

export default function ProductsCatalogPage() {
  const [filter, setFilter] = useState('all')

  // Use CHILD_MENUS items as placeholder - products data not yet in AppProvider
  const items = CHILD_MENUS.products || []
  const shown = items.filter((p: any) => filter === 'all' || p.status === filter)

  return (
    <>
      <PageHead title="Product Catalog" sub="Browse and manage all products in your catalog." />

      <section className="card catalog-card">
        <Segmented
          items={[
            { key: 'all', label: 'All' },
            { key: 'active', label: 'Active' },
            { key: 'archived', label: 'Archived' },
          ]}
          value={filter}
          onChange={setFilter}
        />

        <div className="catalog-grid">
          {shown.length === 0 ? (
            <Empty icon="layers" title="No products in catalog" body="Add products from the Overview page." />
          ) : null}
          {shown.map((p: any, i: number) => (
            <div key={p.id} className="catalog-item" style={{ '--i': i } as React.CSSProperties}>
              <div className="catalog-item-image">
                {p.logo ? <Icon name={p.logo} size={24} /> : <Icon name="chart" size={24} />}
              </div>
              <div className="catalog-item-info">
                <h3>{p.label || `Product ${i + 1}`}</h3>
                <p className="muted">{p.path || 'No description'}</p>
              </div>
              <button type="button" className="btn tiny" aria-label="Edit product">
                <Icon name="edit" size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}