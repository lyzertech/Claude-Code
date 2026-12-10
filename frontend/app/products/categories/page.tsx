'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { Empty, PageHead, Toggle } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const CATEGORIES = [
  { id: 'electronics', label: 'Electronics', icon: 'monitor' },
  { id: 'clothing', label: 'Clothing', icon: 'gift' },
  { id: 'food', label: 'Food & Beverages', icon: 'coffee' },
  { id: 'books', label: 'Books', icon: 'receipt' },
  { id: 'home', label: 'Home & Garden', icon: 'bed' },
  { id: 'sports', label: 'Sports & Outdoors', icon: 'trophy' },
]

// Seed-based random for deterministic build
let SEED = 42
const seedRandom = () => {
  const x = Math.sin(SEED++) * 10000
  return x - Math.floor(x)
}

export default function ProductsCategoriesPage() {
  const [categories, setCategories] = useState(() =>
    CATEGORIES.map((c, i) => ({
      ...c,
      productCount: Math.floor(seedRandom() * 50) + 10 + i * 5,
      active: true
    }))
  )

  return (
    <>
      <PageHead title="Product Categories" sub="Organize products into categories for better inventory management." />

      <section className="card categories-card">
        <button type="button" className="btn solid lg mb">
          <Icon name="plus" size={18} />
          New Category
        </button>

        <div className="categories-grid">
          {categories.map((cat, i) => (
            <div key={cat.id} className="category-row rv" style={{ '--i': i } as React.CSSProperties}>
              <div className="category-icon">
                <Icon name={cat.icon as any} size={24} />
              </div>
              <div className="category-info">
                <h3>{cat.label}</h3>
                <p className="muted">{cat.productCount} products</p>
              </div>
              <Toggle on={cat.active} onChange={() => {}} label={`${cat.label} active`} />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}