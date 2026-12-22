'use client'

import { useState } from 'react'
// @ts-ignore
import Icon from '@/components/Icon'
// @ts-ignore
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const k = (n: number) =>
  `$${n.toLocaleString('en-US', { maximumFractionDigits: 1 })}`

const PRODUCTS = [
  {
    id: '1',
    product: 'Web App Development',
    price: 4500,
    category: 'Services',
    revenue: 2,
  },
  {
    id: '2',
    product: 'Logo Design',
    price: 800,
    category: 'Design',
    revenue: 12,
  },
  {
    id: '3',
    product: 'Brand Identity',
    price: 3500,
    category: 'Design',
    revenue: 4,
  },
  {
    id: '4',
    product: 'SEO Audit',
    price: 1200,
    category: 'Services',
    revenue: 6,
  },
  { id: '5', product: 'UI Kit', price: 500, category: 'Design', revenue: 8 },
  {
    id: '6',
    product: 'Content Strategy',
    price: 2000,
    category: 'Services',
    revenue: 3,
  },
  {
    id: '7',
    product: 'Marketing Campaign',
    price: 3800,
    category: 'Services',
    revenue: 2,
  },
  {
    id: '8',
    product: 'Analytics Setup',
    price: 900,
    category: 'Services',
    revenue: 5,
  },
]

const BRANDS = [
  {
    id: 'b1',
    product: 'Vertix App',
    category: 'Mobile',
    downloads: 15234,
    rating: 4.8,
  },
  {
    id: 'b2',
    product: 'Pixel Studio',
    category: 'Design',
    downloads: 8756,
    rating: 4.9,
  },
  {
    id: 'b3',
    product: 'Orbit Labs',
    category: 'Development',
    downloads: 5432,
    rating: 4.7,
  },
  {
    id: 'b4',
    product: 'Design Toolkit',
    category: 'Design',
    downloads: 3210,
    rating: 4.6,
  },
  {
    id: 'b5',
    product: 'Analytics Pro',
    category: 'Services',
    downloads: 2100,
    rating: 4.5,
  },
]

function getCategoryBadgeClass(category: string) {
  const c = category.toLowerCase()
  if (c === 'services') return 'services'
  if (c === 'design') return 'design'
  return ''
}

interface ProductTableProps {
  title: string
  columns: string[]
  rows: any[]
  rowKey: string
}

function ProductTable({ title, columns, rows, rowKey }: ProductTableProps) {
  return (
    <section className="card">
      <div className="section-head">
        <h2 className="card-title big">{title}</h2>
      </div>
      <div className="table rv" style={{ '--i': 0 } as any}>
        <div className="tr th" style={{ '--i': 0 } as any}>
          {columns.map((col, i) => (
            <span key={col} style={{ '--i': i + 1 } as any}>
              {col}
            </span>
          ))}
        </div>
        {rows.map((row, i) => (
          <div
            key={row[rowKey]}
            className="tr row"
            style={{ '--i': i + 1 } as any}
          >
            {columns.map((col, j) => (
              <span key={col} className="td" style={{ '--i': j + 1 } as any}>
                {col === 'Category' ? (
                  row[col.toLowerCase()] ? (
                    <span
                      className={
                        'badge ' + getCategoryBadgeClass(row[col.toLowerCase()])
                      }
                    >
                      {row[col.toLowerCase()]}
                    </span>
                  ) : null
                ) : col === 'Revenue' ? (
                  k(row.price * row.sold)
                ) : col === 'Rating' ? (
                  <span className="star-rating">⭐ {row.rating}</span>
                ) : col === 'Downloads' ? (
                  row.downloads?.toLocaleString()
                ) : (
                  row[col.toLowerCase()]
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

export default function OfficeProductsList() {
  const { toast } = useApp()

  return (
    <>
      <PageHead
        title="Products-List"
        sub="All products and brands in table view"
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
      </PageHead>

      <div className="products-table">
        <ProductTable
          title="Product Catalog"
          columns={['Id', 'Product', 'Category', 'Price', 'Sold', 'Revenue']}
          rows={PRODUCTS}
          rowKey="id"
        />
      </div>
    </>
  )
}
