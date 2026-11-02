import { useState, CSSProperties, ReactNode } from 'react'
import { motion } from 'framer-motion'

/* ---------------- Profit & Loss stacked bars (Total Income card) ---------------- */
interface PnlDataPoint {
  m: string
  profit: number
  loss: number
}

interface PnlChartProps {
  data: PnlDataPoint[]
  max?: number
}

export function PnlChart({ data, max = 50 }: PnlChartProps) {
  const [hover, setHover] = useState<number | null>(null)
  const [show, setShow] = useState({ profit: true, loss: true })
  const ticks = [50, 40, 30, 20, 10, 0]

  const flip = (k: 'profit' | 'loss') =>
    setShow((s) => {
      const next = { ...s, [k]: !s[k] }
      return next.profit || next.loss ? next : s
    })

  return (
    <div className="pnl">
      <div className="pnl-head rv" style={{ '--i': 2 } as CSSProperties}>
        <strong>Profit and Loss</strong>
        <div className="legend">
          <button type="button" className={show.profit ? '' : 'off'} onClick={() => flip('profit')}>
            <i className="sw profit" />
            Profit
          </button>
          <button type="button" className={show.loss ? '' : 'off'} onClick={() => flip('loss')}>
            <i className="sw loss" />
            Loss
          </button>
        </div>
      </div>

      <div className="pnl-plot">
        <div className="pnl-axis">
          {ticks.map((t) => (
            <span key={t} className="rv" style={{ bottom: `${(t / max) * 100}%`, '--i': 3 + (5 - t / 10) * 0.4 } as CSSProperties}>
              {t ? `${t}k` : '00'}
            </span>
          ))}
        </div>
        <div className="pnl-cols" onMouseLeave={() => setHover(null)}>
          {data.map((d, i) => (
            <div
              key={d.m}
              className={`pnl-col ${hover != null && hover !== i ? 'dim' : ''}`}
              style={{ '--i': i } as CSSProperties}
              onMouseEnter={() => setHover(i)}
            >
              <div className="pnl-stack">
                <motion.span
                  className={`bar profit ${show.profit ? '' : 'gone'}`}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.05, ease: [0.34, 1.56, 0.64, 1] }}
                  style={{ height: `${(d.profit / max) * 100}%`, transformOrigin: 'bottom' }}
                />
                <motion.span
                  className={`bar loss ${show.loss ? '' : 'gone'}`}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.05 + 0.1, ease: [0.34, 1.56, 0.64, 1] }}
                  style={{ height: `${(d.loss / max) * 100}%`, transformOrigin: 'bottom' }}
                />
              </div>
              {hover === i ? (
                <div className="chart-tip" style={{ bottom: `calc(${((d.profit + d.loss) / max) * 100}% + 14px)` }}>
                  <b>{d.m} 2026</b>
                  <span>
                    <i className="sw profit" />
                    Profit <strong>${d.profit}k</strong>
                  </span>
                  <span>
                    <i className="sw loss" />
                    Loss <strong>${d.loss}k</strong>
                  </span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div className="pnl-months">
        <span />
        {data.map((d, i) => (
          <em key={d.m} className={`rv ${hover === i ? 'hot' : ''}`} style={{ '--i': 4 + i * 0.3 } as CSSProperties}>
            {d.m}
          </em>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Smooth line chart ---------------- */
const smooth = (pts: number[][]): string => {
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const t = 0.18
    d += ` C ${p1[0] + (p2[0] - p0[0]) * t} ${p1[1] + (p2[1] - p0[1]) * t} ${p2[0] - (p3[0] - p1[0]) * t} ${p2[1] - (p3[1] - p1[1]) * t} ${p2[0]} ${p2[1]}`
  }
  return d
}

const niceMax = (v: number): number => {
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  return Math.ceil((v * 1.1) / p) * p
}

interface LineSeries {
  name: string
  color: string
  values: number[]
  fill?: boolean
  dashed?: boolean
}

interface LineChartProps {
  labels: string[]
  series: LineSeries[]
  height?: number
  unit?: string
}

export function LineChart({ labels, series, height = 260, unit = 'k' }: LineChartProps) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 1000
  const H = height
  const top = 12
  const bottom = 8
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)))
  const n = labels.length
  const x = (i: number) => (i / (n - 1)) * W
  const y = (v: number) => top + (1 - v / max) * (H - top - bottom)

  const lines = series.map((s) => {
    const pts = s.values.map((v, i) => [x(i), y(v)])
    return { ...s, d: smooth(pts), area: `${smooth(pts)} L ${W} ${H} L 0 ${H} Z` }
  })

  const move = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1))
    setHover(Math.max(0, Math.min(n - 1, i)))
  }

  return (
    <div className="line-chart">
      <div className="lc-axis">
        {[1, 0.75, 0.5, 0.25, 0].map((f) => (
          <span key={f} style={{ top: `${(y(max * f) / H) * 100}%` }}>
            {Math.round(max * f)}
            {f ? unit : ''}
          </span>
        ))}
      </div>
      <div className="lc-plot" style={{ height: H }} onMouseMove={move} onMouseLeave={() => setHover(null)}>
        {[1, 0.75, 0.5, 0.25, 0].map((f) => (
          <i key={f} className="lc-grid" style={{ top: `${(y(max * f) / H) * 100}%` }} />
        ))}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height={H}>
          <defs>
            {lines.map((l) => (
              <linearGradient key={l.name} id={`lc-${l.name}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={l.color} stopOpacity=".22" />
                <stop offset="1" stopColor={l.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          {lines.map((l) => (l.fill ? <path key={`a-${l.name}`} className="lc-area" d={l.area} fill={`url(#lc-${l.name})`} /> : null))}
          {lines.map((l, i) => (
            <motion.path
              key={l.name}
              className="lc-line"
              d={l.d}
              pathLength="1"
              fill="none"
              stroke={l.color}
              strokeWidth="2.6"
              strokeDasharray={l.dashed ? '0.008 0.012' : undefined}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              style={{ '--i': i } as CSSProperties}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: i * 0.2, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </svg>
        {hover != null ? (
          <>
            <i className="lc-cursor" style={{ left: `${(hover / (n - 1)) * 100}%` }} />
            {lines.map((l) => (
              <i
                key={l.name}
                className="lc-dot"
                style={{ left: `${(hover / (n - 1)) * 100}%`, top: `${(y(l.values[hover]) / H) * 100}%`, '--c': l.color } as CSSProperties}
              />
            ))}
            <div
              className={`chart-tip lc-tip ${hover > n * 0.6 ? 'left' : ''}`}
              style={{ left: `${(hover / (n - 1)) * 100}%`, top: `${(Math.min(...lines.map((l) => y(l.values[hover]))) / H) * 100}%` }}
            >
              <b>{labels[hover]}</b>
              {lines.map((l) => (
                <span key={l.name}>
                  <i className="sw" style={{ background: l.color }} />
                  {l.name}
                  <strong>
                    ${l.values[hover]}
                    {unit}
                  </strong>
                </span>
              ))}
            </div>
          </>
        ) : null}
      </div>
      <div className="lc-labels">
        {labels.map((lb, i) => (
          <span key={lb} className={hover === i ? 'hot' : ''}>
            {lb}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------------- Donut ---------------- */
interface DonutDataPoint {
  name: string
  v: number
}

interface DonutProps {
  data: DonutDataPoint[]
  colors: string[]
  size?: number
  stroke?: number
  active?: number | null
  onActive?: (index: number | null) => void
  children?: ReactNode
}

export function Donut({ data, colors, size = 210, stroke = 28, active, onActive, children }: DonutProps) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const total = data.reduce((s, d) => s + d.v, 0)
  const gap = 4
  const segs = data.map((d, i) => {
    const len = (d.v / total) * c
    const before = data.slice(0, i).reduce((s, x) => s + (x.v / total) * c, 0)
    return { ...d, i, len, before }
  })
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--soft)" strokeWidth={stroke} />
        {segs.map(({ name, i, len, before }) => (
          <motion.circle
            key={name}
            className={`donut-seg ${active != null && active !== i ? 'dim' : ''} ${active === i ? 'hot' : ''}`}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={colors[i % colors.length]}
            strokeWidth={stroke}
            strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
            strokeDashoffset={-before}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ '--i': i, '--len': Math.max(0, len - gap), '--c': c } as CSSProperties}
            onMouseEnter={() => onActive?.(i)}
            onMouseLeave={() => onActive?.(null)}
            initial={{ strokeDasharray: `0 ${c}` }}
            animate={{ strokeDasharray: `${Math.max(0, len - gap)} ${c}` }}
            transition={{ duration: 0.8, delay: i * 0.15, ease: [0.34, 1.56, 0.64, 1] }}
          />
        ))}
      </svg>
      <div className="donut-center">{children}</div>
    </div>
  )
}

/* ---------------- Mini bars ---------------- */
interface MiniBarsDataPoint {
  m: string
  v: number
}

interface MiniBarsProps {
  data: MiniBarsDataPoint[]
  format?: (v: number) => string | number
}

export function MiniBars({ data, format = (v) => v }: MiniBarsProps) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.v))
  return (
    <div className="mini-bars" onMouseLeave={() => setHover(null)}>
      {data.map((d, i) => (
        <div key={d.m} className={`mb-col ${i === data.length - 1 ? 'last' : ''}`} onMouseEnter={() => setHover(i)} style={{ '--i': i } as CSSProperties}>
          {hover === i ? <span className="mb-tip">{format(d.v)}</span> : null}
          <motion.span
            className="mb-bar"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5, delay: i * 0.05, ease: [0.34, 1.56, 0.64, 1] }}
            style={{ height: `${(d.v / max) * 100}%`, transformOrigin: 'bottom' }}
          />
          <em>{d.m}</em>
        </div>
      ))}
    </div>
  )
}
