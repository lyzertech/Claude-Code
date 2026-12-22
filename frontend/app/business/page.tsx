'use client'

import { useState } from 'react'
// @ts-ignore
import Icon from '@/components/Icon'
// @ts-ignore
import { Donut, LineChart } from '@/components/Charts'
// @ts-ignore
import { Kpi, PageHead, Segmented } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'
// @ts-ignore
import { saveFile, toCsv } from '@/lib/csv'
// @ts-ignore
import { REPORTS, STATEMENTS } from '@/data/seed'

const PALETTE = [
  'var(--accent)',
  'var(--loss)',
  '#f5b400',
  '#3f74f6',
  '#22a05a',
]
const PERIODS = [
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
  { key: 'year', label: 'This year' },
]

const k = (n: number) =>
  `$${n.toLocaleString('en-US', { maximumFractionDigits: 1 })}`

export default function Business() {
  const { activities, toast, booting } = useApp()
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month')
  const [slice, setSlice] = useState<number | null>(null)
  const data = REPORTS[period]
  const income = data.income.reduce((s: number, v: number) => s + v, 0)
  const expense = data.expense.reduce((s: number, v: number) => s + v, 0)
  const net = income - expense
  const catTotal = data.categories.reduce((s: number, c: any) => s + c.v, 0)
  const lead = booting ? 900 : 250
  const focus = slice != null ? data.categories[slice] : null

  return (
    <>
      <PageHead
        title="Business"
        sub="See where your money comes from — and where it goes."
      >
        <Segmented items={PERIODS} value={period} onChange={setPeriod as any} />
        <button
          type="button"
          className="btn solid lg"
          onClick={() => {
            saveFile('vertix-transactions.csv', toCsv(activities), 'text/csv')
            toast(
              'Export ready',
              `${activities.length} transactions saved as CSV.`,
              { icon: 'download' },
            )
          }}
        >
          <Icon name="download" size={18} />
          Export CSV
        </button>
      </PageHead>

      <div className="kpis" key={period}>
        <Kpi
          icon="arrowDown"
          label="Income"
          value={income}
          format={k}
          delta={8}
          note="vs last period"
          delay={lead}
          tone="green"
        />
        <Kpi
          icon="arrowUpRight"
          label="Expenses"
          value={expense}
          format={k}
          delta={-3}
          note="vs last period"
          d={70}
          delay={lead}
          tone="accent"
        />
        <Kpi
          icon="trend"
          label="Net profit"
          value={net}
          format={k}
          delta={14}
          note="vs last period"
          d={140}
          delay={lead}
        />
        <Kpi
          icon="pie"
          label="Savings rate"
          value={(net / income) * 100}
          format={(n: number) => `${n.toFixed(1)}%`}
          note="of income kept"
          d={210}
          delay={lead}
          tone="blue"
        />
      </div>

      <div className="reports-grid">
        <section className="card chart-card" style={{ '--d': '200ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <div>
              <h2 className="card-title big">Income vs expenses</h2>
              <p className="card-sub">Hover the chart to compare any point.</p>
            </div>
            <div className="legend static">
              <span>
                <i className="sw" style={{ background: 'var(--accent)' }} />
                Income
              </span>
              <span>
                <i className="sw" style={{ background: 'var(--loss)' }} />
                Expenses
              </span>
            </div>
          </div>
          <div className="rv" style={{ '--i': 1 } as any} key={period}>
            <LineChart
              labels={data.labels}
              series={[
                {
                  name: 'Income',
                  values: data.income,
                  color: 'var(--accent)',
                  fill: true,
                },
                {
                  name: 'Expenses',
                  values: data.expense,
                  color: 'var(--loss)',
                },
              ]}
              height={270}
            />
          </div>
        </section>

        <section className="card donut-card" style={{ '--d': '280ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title big">Spending by category</h2>
          </div>
          <div
            className="donut-wrap rv"
            style={{ '--i': 1 } as any}
            key={period}
          >
            <Donut
              data={data.categories}
              colors={PALETTE}
              active={slice}
              onActive={setSlice}
            >
              <small>{focus ? focus.name : 'Total spent'}</small>
              <strong>{k(focus ? focus.v : catTotal)}</strong>
              <em>
                {focus
                  ? `${((focus.v / catTotal) * 100).toFixed(1)}%`
                  : PERIODS.find((p) => p.key === period)!.label}
              </em>
            </Donut>
          </div>
          <ul className="cat-list">
            {data.categories.map((c: any, i: number) => (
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
                      width: `${(c.v / data.categories[0].v) * 100}%`,
                      background: PALETTE[i],
                    }}
                  />
                </div>
                <b>{((c.v / catTotal) * 100).toFixed(0)}%</b>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="card statements-card"
          style={{ '--d': '340ms' } as any}
        >
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title big">Statements</h2>
            <span className="muted">PDF-ready text exports</span>
          </div>
          <div className="statement-list">
            {STATEMENTS.map((s: any, i: number) => (
              <div
                key={s.id}
                className="statement rv"
                style={{ '--i': i + 1 } as any}
              >
                <span className="doc-ic">
                  <Icon name="note" size={20} />
                </span>
                <span className="control-txt">
                  <strong>{s.name}</strong>
                  <small>{s.meta}</small>
                </span>
                <button
                  type="button"
                  className="icon-btn soft"
                  aria-label={`Download ${s.name}`}
                  onClick={() => {
                    saveFile(
                      `${s.name.toLowerCase().replace(/\s+/g, '-')}.txt`,
                      `VERTIX — ${s.name}\n${s.meta}\n\nIncome: ${k(income)}\nExpenses: ${k(expense)}\nNet: ${k(net)}\n`,
                    )
                    toast('Statement downloaded', s.name, { icon: 'download' })
                  }}
                >
                  <Icon name="download" size={18} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
