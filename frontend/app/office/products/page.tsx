'use client'

import { useState } from 'react'
// @ts-ignore
import Icon from '@/components/Icon'
// @ts-ignore
import { Donut } from '@/components/Charts'
// @ts-ignore
import { Kpi, PageHead, Segmented } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
// @ts-ignore
import { INVOICES } from '@/data/seed'

const PALETTE = [
  'var(--accent)',
  'var(--loss)',
  '#f5b400',
  '#3f74f6',
  '#22a05a',
]

const k = (n: number) =>
  `$${n.toLocaleString('en-US', { maximumFractionDigits: 1 })}`

const PRODUCTS = [
  {
    id: 'p1',
    name: 'Web App Development',
    price: 4500,
    category: 'Services',
    revenue: 2,
  },
  {
    id: 'p2',
    name: 'Logo Design',
    price: 800,
    category: 'Design',
    revenue: 12,
  },
  {
    id: 'p3',
    name: 'Brand Identity',
    price: 3500,
    category: 'Design',
    revenue: 4,
  },
  {
    id: 'p4',
    name: 'SEO Audit',
    price: 1200,
    category: 'Services',
    revenue: 6,
  },
  { id: 'p5', name: 'UI Kit', price: 500, category: 'Design', revenue: 8 },
  {
    id: 'p6',
    name: 'Content Strategy',
    price: 2000,
    category: 'Services',
    revenue: 3,
  },
  {
    id: 'p7',
    name: 'Marketing Campaign',
    price: 3800,
    category: 'Services',
    revenue: 2,
  },
  {
    id: 'p8',
    name: 'Analytics Setup',
    price: 900,
    category: 'Services',
    revenue: 5,
  },
]

const BRANDS = [
  {
    id: 'b1',
    name: 'Vertix App',
    category: 'Mobile',
    downloads: 15234,
    rating: 4.8,
  },
  {
    id: 'b2',
    name: 'Pixel Studio',
    category: 'Design',
    downloads: 8756,
    rating: 4.9,
  },
  {
    id: 'b3',
    name: 'Orbit Labs',
    category: 'Development',
    downloads: 5432,
    rating: 4.7,
  },
  {
    id: 'b4',
    name: 'Design Toolkit',
    category: 'Design',
    downloads: 3210,
    rating: 4.6,
  },
  {
    id: 'b5',
    name: 'Analytics Pro',
    category: 'Services',
    downloads: 2100,
    rating: 4.5,
  },
]

const CATEGORIES = [
  { name: 'Services', v: 20 },
  { name: 'Design', v: 15 },
  { name: 'Marketing', v: 12 },
  { name: 'Development', v: 10 },
  { name: 'Other', v: 8 },
]

export default function OfficeProducts() {
  const { toast } = useApp()
  const [slice, setSlice] = useState<number | null>(null)
  const focus = slice != null ? CATEGORIES[slice] : null

  const totalRevenue = PRODUCTS.reduce(
    (s: number, p: any) => s + p.price * p.revenue,
    0,
  )
  const avgPrice =
    PRODUCTS.reduce((s: number, p: any) => s + p.price, 0) / PRODUCTS.length
  const avgRevenuePerProduct = totalRevenue / PRODUCTS.length
  const catTotal = CATEGORIES.reduce((s: number, c: any) => s + c.v, 0)

  return (
    <>
      {/* <PageHead
        title="Products"
        sub="See where your money comes from — and where it goes."
      >
        <button
          type="button"
          className="btn solid lg"
          onClick={() =>
            toast('Export ready', `${PRODUCTS.length} products exported`, {
              icon: 'download',
            })
          }
        >
          <Icon name="download" size={18} />
          Export List
        </button>
      </PageHead> */}

      <PageHead
        title="Products"
        sub="See where your money comes from — and where it goes."
      ></PageHead>

      <div className="kpis">
        <Kpi
          icon="sack"
          label="Total Revenue"
          value={totalRevenue}
          format={k}
          tone="green"
        />
        <Kpi icon="category" label="Avg Price" value={avgPrice} format={k} />
        <Kpi icon="grid" label="Total Products" value={PRODUCTS.length} />
        <Kpi
          icon="sparkle"
          label="Avg Revenue/Pdct"
          value={avgRevenuePerProduct}
          format={k}
        />
      </div>

      {/* <div className="products-grid">
        <section className="card donut-card" style={{ '--d': '280ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title big">Revenue by Category</h2>
          </div>
          <div
            className="donut-wrap rv"
            style={{ '--i': 1 } as any}
            key="month"
          >
            <Donut
              data={CATEGORIES}
              colors={PALETTE}
              active={slice}
              onActive={setSlice}
            >
              <small>{focus ? focus.name : 'Total revenue'}</small>
              <strong>
                $
                {(focus
                  ? (focus.v * totalRevenue) /
                    CATEGORIES.reduce((s: number, c: any) => s + c.v, 0)
                  : totalRevenue
                ).toLocaleString()}
              </strong>
              <em>
                {Math.round(focus ? (focus.v / catTotal) * 100 : 100)}% of total
              </em>
            </Donut>
          </div>
          <ul className="cat-list">
            {CATEGORIES.map((c: any, i: number) => (
              <li
                key={c.name}
                className={`rv ${slice === i ? 'hot' : ''} ${slice != null && slice !== i ? 'dim' : ''}`}
                style={{ '--i': i + 2 } as any}
                onMouseEnter={() => setSlice(i)}
                onMouseLeave={() => setSlice(null)}
              >
                <i className="sw" style={{ background: PALETTE[i] }} />
                <span>{c.name}</span>
                <div className="cat-bar">
                  <span
                    style={{
                      width: `${(c.v / CATEGORIES[0].v) * 100}%`,
                      background: PALETTE[i],
                    }}
                  />
                </div>
                <b>{((c.v / catTotal) * 100).toFixed(0)}%</b>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="section-head rv">
            <h2 className="card-title big">Product Catalog</h2>
          </div>
          <div className="catalog-list">
            {PRODUCTS.map((p: any, i: number) => (
              <div
                key={p.id}
                className="statement"
                style={{ '--i': i + 1 } as any}
              >
                <div>
                  <strong>{p.name}</strong>
                  <span className="muted">• {p.category}</span>
                </div>
                <div className="control-txt">
                  <time>{p.revenue} sold</time>
                </div>
                <div className="price">{k(p.price)}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="section-head rv">
            <h2 className="card-title big">Product Brands</h2>
          </div>
          <div className="catalog-list">
            {BRANDS.map((b: any, i: number) => (
              <div
                key={b.id}
                className="statement"
                style={{ '--i': i + 1 } as any}
              >
                <div>
                  <strong>{b.name}</strong>
                  <span className="muted">• {b.category}</span>
                </div>
                <div className="control-txt">
                  <time>{b.downloads.toLocaleString()} downloads</time>
                </div>
                <div className="price">⭐ {b.rating}</div>
              </div>
            ))}
          </div>
        </section>
      </div> */}
    </>
  )
}
