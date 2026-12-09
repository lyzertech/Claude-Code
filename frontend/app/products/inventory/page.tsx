'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { Kpi, PageHead, Status } from '@/components/ui'
import { CHILD_MENUS } from '@/lib/childMenus'

export default function ProductsInventoryPage() {
  const [lowStockOnly, setLowStockOnly] = useState(false)

  // Use CHILD_MENUS items as placeholder - products data not yet in AppProvider
  const items = CHILD_MENUS.products || []
  const inventory = items.map((p: any, i: number) => ({
    ...p,
    stock: p.stock || Math.floor(Math.random() * 100),
    minStock: p.minStock || 10,
    id: i,
  })).sort((a: any, b: any) => a.stock - b.stock)

  const lowStock = inventory.filter((i: any) => i.stock <= i.minStock)
  const outOfStock = inventory.filter((i: any) => i.stock === 0)

  const shown = lowStockOnly ? inventory.filter((i: any) => i.stock <= i.minStock) : inventory

  return (
    <>
      <PageHead title="Inventory Management" sub="Track stock levels and manage product availability." />

      <div className="kpis three">
        <Kpi icon="chart" label="Total Items" value={inventory.length} note="in catalog" />
        <Kpi icon="check" label="In Stock" value={inventory.filter((i: any) => i.stock > 0).length} note="Available for sale" tone="green" />
        <Kpi icon="clock" label="Low Stock" value={lowStock.length} note={outOfStock.length} tone={outOfStock.length > 0 ? 'red' : 'amber'} />
      </div>

      <section className="card inventory-card">
        <div className="section-head">
          <label className="toggle-label">
            <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
            <span>Show only low stock items</span>
          </label>
          <button type="button" className="btn solid lg">
            <Icon name="plus" size={18} />
            Adjust Stock
          </button>
        </div>

        <div className="inventory-list">
          {shown.length === 0 ? (
            <div className="empty-state">
              <Icon name="chart" size={32} />
              <h3>No products need attention</h3>
              <p>All items are adequately stocked.</p>
            </div>
          ) : null}
          {shown.map((item: any, i: number) => (
            <div key={item.id} className="inventory-row rv" style={{ '--i': i } as React.CSSProperties}>
              <div className="inv-info">
                <h4>{item.label || `Product ${i + 1}`}</h4>
                <p className="muted">SKU: {item.id}</p>
              </div>
              <div className="inv-stock">
                <strong className={item.stock === 0 ? 'out-of-stock' : ''}>{item.stock}</strong>
                <span className="muted">of {item.minStock + 20}</span>
              </div>
              <Status value={item.stock === 0 ? 'overdue' : item.stock <= item.minStock ? 'pending' : 'Completed'} label={item.stock === 0 ? 'Out' : item.stock <= item.minStock ? 'Low' : 'OK'} />
              <button type="button" className="btn tiny" aria-label="Adjust stock">
                <Icon name="edit" size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}