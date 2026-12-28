'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { CountUp, Delta, PageHead, Modal, Segmented } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

// Mock fleet data
const FLEET = [
  {
    id: 'VH-001',
    name: 'Toyota Hilux',
    plate: 'B 1234 XYZ',
    status: 'operational',
    driver: 'John Doe',
    fuel: 78,
    mileage: 45230,
    location: 'Jakarta',
    alerts: [],
  },
  {
    id: 'VH-002',
    name: 'Mitsubishi Fuso',
    plate: 'B 5678 ABC',
    status: 'maintenance',
    driver: 'Unassigned',
    fuel: 45,
    mileage: 89450,
    location: 'Service Center',
    alerts: ['Engine oil due', 'Brake pads worn'],
  },
  {
    id: 'VH-003',
    name: 'Isuzu Elf',
    plate: 'B 9012 DEF',
    status: 'operational',
    driver: 'Jane Smith',
    fuel: 92,
    mileage: 62100,
    location: 'Tangerang',
    alerts: [],
  },
  {
    id: 'VH-004',
    name: 'Honda Brio',
    plate: 'B 3456 GHI',
    status: 'critical',
    driver: 'Mike Johnson',
    fuel: 15,
    mileage: 71200,
    location: 'Toll KM 23',
    alerts: ['Low fuel 15%', 'Engine temp high'],
  },
  {
    id: 'VH-005',
    name: 'Toyota Avanza',
    plate: 'B 7890 JKL',
    status: 'warning',
    driver: 'Sarah Lee',
    fuel: 34,
    mileage: 53900,
    location: 'Bekasi',
    alerts: ['Service due 1,100km'],
  },
  {
    id: 'VH-006',
    name: 'Daihatsu Gran Max',
    plate: 'B 2468 MNO',
    status: 'operational',
    driver: 'Tom Wilson',
    fuel: 67,
    mileage: 38750,
    location: 'Bogor',
    alerts: [],
  },
]

const PARTS = [
  { name: 'Engine Oil Filter', stock: 45, min: 20, status: 'good' },
  { name: 'Brake Pads (Front)', stock: 12, min: 15, status: 'warning' },
  { name: 'Spark Plugs', stock: 8, min: 20, status: 'critical' },
  { name: 'Battery 12V', stock: 3, min: 5, status: 'critical' },
]

const STATS = [
  { id: 'total', label: 'Total Fleet', value: 6, icon: 'car', delta: 0 },
  {
    id: 'operational',
    label: 'Operational',
    value: 3,
    icon: 'check',
    delta: 12,
  },
  { id: 'maintenance', label: 'In Service', value: 1, icon: 'gear', delta: -5 },
  { id: 'critical', label: 'Critical', value: 1, icon: 'bell', delta: 8 },
]

const DRIVERS = [
  {
    id: 'DRV-001',
    name: 'John Doe',
    license: 'B1 2345 6789',
    status: 'active',
  },
  {
    id: 'DRV-002',
    name: 'Jane Smith',
    license: 'B1 8765 4321',
    status: 'active',
  },
  {
    id: 'DRV-003',
    name: 'Mike Johnson',
    license: 'B1 1122 3344',
    status: 'active',
  },
  {
    id: 'DRV-004',
    name: 'Sarah Lee',
    license: 'B2 5566 7788',
    status: 'active',
  },
  {
    id: 'DRV-005',
    name: 'Tom Wilson',
    license: 'B1 9988 7766',
    status: 'active',
  },
]

const VEHICLE_TYPES = ['Truck', 'Van', 'Car', 'Motorcycle']
const LICENSE_TYPES = ['B1', 'B2', 'A', 'C']

function AddVehicleForm({ onAdd }: { onAdd: (data: any) => void }) {
  const [form, setForm] = useState({
    name: '',
    plate: '',
    type: 'Truck',
    driverId: '',
    mileage: '',
  })
  const set = (k: string) => (e: any) =>
    setForm((d) => ({ ...d, [k]: e.target.value }))

  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        if (form.name.trim() && form.plate.trim()) onAdd(form)
      }}
    >
      <label className="field">
        <span>Vehicle Name / Model</span>
        <input
          value={form.name}
          onChange={set('name')}
          placeholder="e.g. Toyota Hilux"
          autoFocus
          required
        />
      </label>

      <label className="field">
        <span>License Plate</span>
        <input
          value={form.plate}
          onChange={set('plate')}
          placeholder="B 1234 XYZ"
          required
        />
      </label>

      <label className="field">
        <span>Vehicle Type</span>
        <select value={form.type} onChange={set('type')}>
          {VEHICLE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Initial Mileage (km)</span>
        <input
          type="number"
          value={form.mileage}
          onChange={set('mileage')}
          placeholder="0"
          required
        />
      </label>

      <label className="field">
        <span>Assign Driver (Optional)</span>
        <select value={form.driverId} onChange={set('driverId')}>
          <option value="">Unassigned</option>
          {DRIVERS.filter((d) => d.status === 'active').map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} ({d.id})
            </option>
          ))}
        </select>
      </label>

      <button
        type="submit"
        className="btn solid lg block"
        disabled={!form.name.trim() || !form.plate.trim()}
      >
        <Icon name="plus" size={17} />
        Add Vehicle
      </button>
    </form>
  )
}

function AddDriverForm({ onAdd }: { onAdd: (data: any) => void }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    licenseNumber: '',
    licenseType: 'B1',
    licenseExpiry: '',
    address: '',
  })
  const set = (k: string) => (e: any) =>
    setForm((d) => ({ ...d, [k]: e.target.value }))

  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        if (form.name.trim() && form.licenseNumber.trim()) onAdd(form)
      }}
    >
      <label className="field">
        <span>Full Name</span>
        <input
          value={form.name}
          onChange={set('name')}
          placeholder="Driver's full name"
          autoFocus
          required
        />
      </label>

      <label className="field">
        <span>Phone Number</span>
        <input
          value={form.phone}
          onChange={set('phone')}
          placeholder="+62 812 3456 7890"
          required
        />
      </label>

      <label className="field">
        <span>License Type</span>
        <select value={form.licenseType} onChange={set('licenseType')}>
          {LICENSE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>License Number</span>
        <input
          value={form.licenseNumber}
          onChange={set('licenseNumber')}
          placeholder="B1 2345 6789"
          required
        />
      </label>

      <label className="field">
        <span>License Expiry Date</span>
        <input
          type="date"
          value={form.licenseExpiry}
          onChange={set('licenseExpiry')}
          required
        />
      </label>

      <label className="field">
        <span>Address</span>
        <input
          value={form.address}
          onChange={set('address')}
          placeholder="Full address"
        />
      </label>

      <button
        type="submit"
        className="btn solid lg block"
        disabled={!form.name.trim() || !form.licenseNumber.trim()}
      >
        <Icon name="plus" size={17} />
        Add Driver
      </button>
    </form>
  )
}

function VehicleCard({ v, i, delay }: { v: any; i: number; delay: number }) {
  const { go } = useApp()
  const [menu, setMenu] = useState(false)

  type VehicleStatus = 'operational' | 'warning' | 'maintenance' | 'critical'
  const statusColor =
    {
      operational: 'var(--green)',
      warning: 'var(--amber)',
      maintenance: 'var(--blue)',
      critical: 'var(--red)',
    }[(v as { status: VehicleStatus }).status] || 'var(--text-3)'

  return (
    <div
      className={`wallet ${v.status} ${menu ? 'menu-open' : ''}`}
      style={{ '--w': i } as any}
    >
      <div className="w-head">
        <Icon name="car" size={16} />
        <b>{v.id}</b>
        <button
          type="button"
          className="w-dots"
          onClick={() => setMenu((m) => !m)}
          aria-label={`${v.id} options`}
        >
          <Icon
            name={menu ? 'close' : 'dotsV'}
            size={menu ? 14 : 16}
            stroke={menu ? 2 : 2.6}
          />
        </button>
      </div>
      <strong style={{ fontSize: '0.95rem', lineHeight: 1.3 }}>{v.name}</strong>
      <small>
        {v.plate} · {v.driver}
      </small>
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          marginTop: '0.5rem',
        }}
      >
        <div
          style={{
            flex: 1,
            height: '3px',
            background: 'var(--bg-2)',
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${v.fuel}%`,
              height: '100%',
              background:
                v.fuel < 20
                  ? 'var(--red)'
                  : v.fuel < 40
                    ? 'var(--amber)'
                    : 'var(--green)',
              borderRadius: '2px',
            }}
          />
        </div>
        <small style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>
          {v.fuel}%
        </small>
      </div>
      <em style={{ color: statusColor, textTransform: 'capitalize' }}>
        {v.status}
      </em>

      <div className="w-menu" aria-hidden={!menu}>
        <button
          type="button"
          tabIndex={menu ? 0 : -1}
          onClick={() => {
            setMenu(false)
            go('vehicle/tracking')
          }}
        >
          <Icon name="pin" size={14} />
          Track
        </button>
        <button
          type="button"
          tabIndex={menu ? 0 : -1}
          onClick={() => {
            setMenu(false)
            go('vehicle/maintenance')
          }}
        >
          <Icon name="gear" size={14} />
          Service
        </button>
        <button type="button" tabIndex={menu ? 0 : -1}>
          <Icon name="chart" size={14} />
          Details
        </button>
      </div>
    </div>
  )
}

export default function Vehicle() {
  const { booting, go, openModal, toast } = useApp()
  const [hot, setHot] = useState('total')
  const [addingVehicle, setAddingVehicle] = useState(false)
  const [addingDriver, setAddingDriver] = useState(false)
  const lead = booting ? 1050 : 250

  const criticalAlerts = FLEET.filter((v) => v.status === 'critical').length
  const criticalParts = PARTS.filter((p) => p.status === 'critical').length

  return (
    <>
      <PageHead
        title="Fleet"
        sub="Monitor fleet status, alerts, and inventory in real-time."
      >
        <button
          type="button"
          className="btn solid lg"
          onClick={() => setAddingDriver(true)}
        >
          <Icon name="user" size={18} />
          Add Driver
        </button>
        <button
          type="button"
          className="btn solid lg"
          onClick={() => setAddingVehicle(true)}
        >
          <Icon name="plus" size={18} />
          Add Vehicle
        </button>
      </PageHead>

      <div className="ov-grid">
        {/* Fleet Stats - Compact 4 columns */}
        <section className="card stats-card" style={{ '--d': '0ms' } as any}>
          {STATS.map((s: any, i: number) => (
            <button
              key={s.id}
              type="button"
              className={`stat ${hot === s.id ? 'hot' : ''}`}
              style={{ '--s': i } as any}
              onClick={() => setHot(s.id)}
              aria-pressed={hot === s.id}
            >
              <span className="stat-glow" aria-hidden="true" />
              <span className="stat-head">
                <span>{s.label}</span>
                <i className="stat-ic">
                  <Icon name={s.icon} size={17} />
                </i>
              </span>
              <strong className="stat-val">
                <CountUp
                  value={s.value}
                  format={(n: number) => `${n}`}
                  delay={lead + 150 + i * 90}
                />
              </strong>
              <span className="stat-foot">
                <Delta value={s.delta} glass={hot === s.id} />
                <span>This week</span>
              </span>
            </button>
          ))}
        </section>

        {/* Fuel Efficiency */}
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <div>
              <h2 className="card-title">Fuel Efficiency</h2>
              <p className="card-sub">Average this month</p>
            </div>
          </div>
          <div
            className="rv"
            style={
              { '--i': 1, padding: '1.5rem 1rem', textAlign: 'center' } as any
            }
          >
            <div
              style={{
                fontSize: '2.5rem',
                fontWeight: 700,
                marginBottom: '0.5rem',
              }}
            >
              <CountUp
                value={12.4}
                format={(n: number) => `${n.toFixed(1)}`}
                delay={lead + 200}
              />
              <small
                style={{
                  fontSize: '1rem',
                  color: 'var(--text-3)',
                  marginLeft: '0.5rem',
                }}
              >
                km/L
              </small>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '0.75rem',
              }}
            >
              <Delta value={3.2} />
              <span style={{ fontSize: '0.813rem', color: 'var(--text-2)' }}>
                vs last month
              </span>
            </div>
          </div>
        </section>

        {/* Maintenance Due */}
        <section className="card" style={{ '--d': '120ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <div>
              <h2 className="card-title">Maintenance</h2>
              <p className="card-sub">Upcoming this week</p>
            </div>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '1rem' } as any}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  background: 'var(--bg-2)',
                  borderRadius: '6px',
                }}
              >
                <Icon name="gear" size={16} style={{ color: 'var(--amber)' }} />
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: '0.875rem', display: 'block' }}>
                    VH-002
                  </strong>
                  <small style={{ color: 'var(--text-3)' }}>Oil change</small>
                </div>
                <small style={{ color: 'var(--text-3)' }}>Today</small>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  background: 'var(--bg-2)',
                  borderRadius: '6px',
                }}
              >
                <Icon
                  name="gear"
                  size={16}
                  style={{ color: 'var(--text-3)' }}
                />
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: '0.875rem', display: 'block' }}>
                    VH-005
                  </strong>
                  <small style={{ color: 'var(--text-3)' }}>
                    Tire rotation
                  </small>
                </div>
                <small style={{ color: 'var(--text-3)' }}>Thu</small>
              </div>
            </div>
          </div>
        </section>

        {/* Vehicle Cards */}
        <section className="card balance-card" style={{ '--d': '90ms' } as any}>
          <div className="bal-head rv" style={{ '--i': 0 } as any}>
            <span className="card-label">Active Fleet</span>
            <button
              type="button"
              className="btn tiny solid"
              onClick={() => go('vehicle/tracking')}
            >
              <Icon name="pin" size={14} />
              Live Map
            </button>
          </div>

          <div
            className="wallets rv"
            style={{ '--i': 1, marginTop: '1rem' } as any}
          >
            <div className="wallets-head">
              <b>Vehicles</b>
              <i />
              <span>Total {FLEET.length} vehicles</span>
            </div>
            <div className="wallet-track">
              {FLEET.map((v: any, i: number) => (
                <VehicleCard key={v.id} v={v} i={i} delay={lead + 300} />
              ))}
            </div>
          </div>

          {criticalAlerts > 0 && (
            <div
              className="rv"
              style={
                {
                  '--i': 2,
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: 'var(--red-bg)',
                  borderRadius: '8px',
                  borderLeft: '3px solid var(--red)',
                } as any
              }
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <Icon
                  name="bell"
                  size={18}
                  style={{ color: 'var(--red)', flexShrink: 0 }}
                />
                <div style={{ flex: 1 }}>
                  <strong
                    style={{
                      color: 'var(--red)',
                      fontSize: '0.875rem',
                      display: 'block',
                      marginBottom: '0.25rem',
                    }}
                  >
                    Critical Alerts
                  </strong>
                  <p
                    style={{
                      fontSize: '0.813rem',
                      color: 'var(--text-2)',
                      margin: 0,
                    }}
                  >
                    {criticalAlerts} vehicle{criticalAlerts !== 1 ? 's' : ''}{' '}
                    require immediate attention
                  </p>
                </div>
                <button
                  type="button"
                  className="btn tiny"
                  onClick={() => go('vehicle')}
                >
                  View
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Parts Inventory */}
        <section className="card" style={{ '--d': '180ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <div>
              <h2 className="card-title">Parts Inventory</h2>
              <p className="card-sub">
                {criticalParts > 0 && (
                  <span style={{ color: 'var(--red)' }}>
                    <Icon
                      name="bell"
                      size={13}
                      style={{
                        display: 'inline',
                        verticalAlign: 'middle',
                        marginRight: '0.25rem',
                      }}
                    />
                    {criticalParts} critical stock
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              className="btn tiny"
              onClick={() => openModal('transfer')}
            >
              <Icon name="plus" size={14} />
              Order
            </button>
          </div>

          <div className="rv" style={{ '--i': 1, marginTop: '1rem' } as any}>
            {PARTS.map((part, i) => {
              const pct = (part.stock / part.min) * 100
              const color =
                pct < 50
                  ? 'var(--red)'
                  : pct < 100
                    ? 'var(--amber)'
                    : 'var(--green)'

              return (
                <div
                  key={i}
                  style={{
                    padding: '0.875rem',
                    borderBottom:
                      i < PARTS.length - 1 ? '1px solid var(--border)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <strong
                      style={{
                        fontSize: '0.875rem',
                        display: 'block',
                        marginBottom: '0.5rem',
                      }}
                    >
                      {part.name}
                    </strong>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          height: '4px',
                          background: 'var(--bg-2)',
                          borderRadius: '2px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(pct, 100)}%`,
                            height: '100%',
                            background: color,
                            borderRadius: '2px',
                          }}
                        />
                      </div>
                      <small
                        style={{
                          fontSize: '0.75rem',
                          color: color,
                          fontWeight: 600,
                          minWidth: '3rem',
                          textAlign: 'right',
                        }}
                      >
                        {part.stock}/{part.min}
                      </small>
                    </div>
                  </div>
                  {part.status === 'critical' && (
                    <Icon
                      name="bell"
                      size={14}
                      style={{ color: 'var(--red)' }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="card" style={{ '--d': '260ms' } as any}>
          <h2 className="card-title rv" style={{ '--i': 0 } as any}>
            Quick Actions
          </h2>

          <div
            className="rv"
            style={
              {
                '--i': 1,
                marginTop: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              } as any
            }
          >
            <button
              type="button"
              className="btn soft lg block"
              onClick={() => go('vehicle/maintenance')}
            >
              <Icon name="gear" size={18} />
              Schedule Maintenance
            </button>
            <button
              type="button"
              className="btn soft lg block"
              onClick={() => go('vehicle/fuel')}
            >
              <Icon name="chart" size={18} />
              Fuel Report
            </button>
            <button
              type="button"
              className="btn soft lg block"
              onClick={() => go('vehicle/tracking')}
            >
              <Icon name="pin" size={18} />
              Live Tracking
            </button>
          </div>
        </section>

        {/* Recent Alerts */}
        <section
          className="card"
          style={{ '--d': '340ms', gridColumn: '1 / -1' } as any}
        >
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Recent Alerts</h2>
            <button type="button" className="btn tiny">
              View All
            </button>
          </div>

          <div className="rv" style={{ '--i': 1, marginTop: '1rem' } as any}>
            {FLEET.filter((v) => v.alerts.length > 0).map((v, i) => (
              <div key={v.id}>
                {v.alerts.map((alert, j) => (
                  <div
                    key={`${v.id}-${j}`}
                    style={{
                      padding: '0.875rem',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        background:
                          v.status === 'critical'
                            ? 'var(--red-bg)'
                            : 'var(--amber-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon
                        name={v.status === 'critical' ? 'bell' : 'info'}
                        size={16}
                        style={{
                          color:
                            v.status === 'critical'
                              ? 'var(--red)'
                              : 'var(--amber)',
                        }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <strong
                        style={{
                          fontSize: '0.875rem',
                          display: 'block',
                          marginBottom: '0.125rem',
                        }}
                      >
                        {v.id} · {v.name}
                      </strong>
                      <p
                        style={{
                          fontSize: '0.813rem',
                          color: 'var(--text-2)',
                          margin: 0,
                        }}
                      >
                        {alert}
                      </p>
                    </div>
                    <small
                      style={{
                        color: 'var(--text-3)',
                        fontSize: '0.75rem',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Just now
                    </small>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Add Vehicle Modal */}
      <Modal
        open={addingVehicle}
        onClose={() => setAddingVehicle(false)}
        title="Add New Vehicle"
        sub="Register a new vehicle to your fleet"
      >
        {addingVehicle ? (
          <AddVehicleForm
            onAdd={(data) => {
              console.log('New vehicle:', data)
              setAddingVehicle(false)
              toast(
                'Vehicle added',
                `${data.name} (${data.plate}) has been added to your fleet.`,
                { icon: 'car' },
              )
            }}
          />
        ) : null}
      </Modal>

      {/* Add Driver Modal */}
      <Modal
        open={addingDriver}
        onClose={() => setAddingDriver(false)}
        title="Add New Driver"
        sub="Register a new driver with license details"
      >
        {addingDriver ? (
          <AddDriverForm
            onAdd={(data) => {
              console.log('New driver:', data)
              setAddingDriver(false)
              toast(
                'Driver added',
                `${data.name} has been registered successfully.`,
                { icon: 'user' },
              )
            }}
          />
        ) : null}
      </Modal>
    </>
  )
}
