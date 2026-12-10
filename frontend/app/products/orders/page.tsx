'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { Empty, Kpi, PageHead, Segmented, Status } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const LABEL: Record<string, string> = { pending: 'Pending', processing: 'In Progress', shipped: 'Completed', delivered: 'Completed', cancelled: 'Overdue' }

export default function ProductsOrdersPage() {
  const [filter, setFilter] = useState('all')

  const orders = [
    { id: 'ORD-001', product: 'Widget Pro', qty: 5, total: 249.99, date: '2026-12-01', status: 'delivered' },
    { id: 'ORD-002', product: 'Gadget Plus', qty: 2, total: 159.00, date: '2026-12-03', status: 'shipped' },
    { id: 'ORD-003', product: 'Tool Kit', qty: 1, total: 89.50, date: '2026-12-05', status: 'processing' },
    { id: 'ORD-004', product: 'Widget Pro', qty: 3, total: 149.97, date: '2026-12-06', status: 'pending' },
  ]

  const shown = orders.filter((o) => filter === 'all' || o.status === filter)
  const count = (st: string) => orders.filter((o) => o.status === st).length

  return (
    <>
      <PageHead title="Product Orders" sub="Track all orders, their status and shipping details." />

      <div className="kpis three">
        <Kpi icon="chart" label="Total Orders" value={orders.length} />
        <Kpi icon="check" label="Shipped" value={count('shipped')} />
        <Kpi icon="clock" label="Pending" value={count('pending')} note={`${count('processing')}`} />
      </div>

      <section className="card orders-card">
        <Segmented
          items={[
            { key: 'all', label: 'All', count: orders.length },
            { key: 'pending', label: 'Pending', count: count('pending') + count('processing') },
            { key: 'shipped', label: 'Shipped', count: count('shipped') },
            { key: 'delivered', label: 'Delivered', count: count('delivered') },
          ]}
          value={filter}
          onChange={setFilter}
        />

        <div className="orders-list">
          {shown.length === 0 ? (
            <Empty icon="chart" title="No orders found" body="No orders match the selected filter." />
          ) : null}
          {shown.map((order, i) => (
            <div key={order.id} className="order-row rv" style={{ '--i': i } as React.CSSProperties}>
              <div className="order-info">
                <h4>{order.id}</h4>
                <p className="muted">{order.product}</p>
              </div>
              <div className="order-qty">
                <span>Qty: {order.qty}</span>
                <span className="muted">Total: ${order.total}</span>
              </div>
              <Status value={order.status} label={LABEL[order.status]} />
              <button type="button" className="btn tiny" aria-label="View order">
                <Icon name="eye" size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}