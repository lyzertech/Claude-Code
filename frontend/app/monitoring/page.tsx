'use client'

import { useState } from 'react'
import { Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Monitoring() {
  const [activeTab, setActiveTab] = useState('custom-dashboards')

  return (
    <>
      <div
        className="rv"
        style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}
      >
        <Segmented
          items={[
            { key: 'custom-dashboards', label: 'Custom Dashboards' },
            { key: 'facility-dashboard', label: 'Facility Dashboard' },
            { key: 'workspace', label: 'Workspace' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'custom-dashboards' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Custom Dashboards</h2>
            <p className="card-sub">
              Create and manage custom monitoring dashboards
            </p>
          </div>
          <div
            className="rv"
            style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}
          >
            <Icon
              name="chart"
              size={64}
              style={{ opacity: 0.3, marginBottom: '1rem' }}
            />
            <p style={{ color: 'var(--text-2)' }}>
              Custom dashboards content will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'facility-dashboard' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Facility Dashboard</h2>
            <p className="card-sub">
              Monitor facility-level metrics and performance
            </p>
          </div>
          <div
            className="rv"
            style={
              {
                '--i': 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              } as any
            }
          >
            {/* Building Details Card */}
            <div
              style={{
                border: '1px solid var(--line-2)',
                borderRadius: '12px',
                padding: '1.5rem',
                background: 'var(--card)',
              }}
            >
              <h3
                style={{
                  margin: '0 0 1rem 0',
                  fontSize: '1rem',
                  fontWeight: 600,
                }}
              >
                Building Details
              </h3>

              {/* Two-column layout: Photo left, Details right */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                {/* Photo Placeholder - positioned left */}
                <div
                  style={{
                    width: '300px',
                    height: '200px',
                    borderRadius: '8px',
                    border: '1px dashed var(--line-2)',
                    background: 'var(--soft-2)',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      color: 'var(--muted)',
                      fontSize: '0.7rem',
                      textAlign: 'center',
                    }}
                  >
                    📷
                    <br />
                    Photo
                    <br />
                    Placeholder
                  </span>
                </div>

                {/* Details - positioned right */}
                <div style={{ flex: 1 }}>
                  {/* Facility Info */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-3)',
                        marginBottom: '0.15rem',
                      }}
                    >
                      Facility Name
                    </p>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        margin: 0,
                      }}
                    >
                      PT. Indorama Ventures
                    </p>
                  </div>

                  {/* Category */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-3)',
                        marginBottom: '0.15rem',
                      }}
                    >
                      Category
                    </p>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        margin: 0,
                      }}
                    >
                      Other
                    </p>
                  </div>

                  {/* Area */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-3)',
                        marginBottom: '0.15rem',
                      }}
                    >
                      Area
                    </p>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        margin: 0,
                      }}
                    >
                      1 sq. ft.
                    </p>
                  </div>

                  {/* Location */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <p
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-3)',
                        marginBottom: '0.15rem',
                      }}
                    >
                      Location
                    </p>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        margin: 0,
                      }}
                    >
                      Unknown
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Facility Overview Card */}
            <div
              style={{
                border: '1px solid var(--line-2)',
                borderRadius: '12px',
                padding: '1.5rem',
                background: 'var(--card)',
              }}
            >
              <h3
                style={{
                  margin: '0 0 1rem 0',
                  fontSize: '1rem',
                  fontWeight: 600,
                }}
              >
                Facility Overview
              </h3>

              {/* Status Section */}
              <div style={{ marginBottom: '1.25rem' }}>
                <p
                  style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-2)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Device Status
                </p>
                <div
                  style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
                >
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      background: 'var(--green)',
                      color: '#fff',
                    }}
                  >
                    Online (12)
                  </span>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      background: 'var(--red)',
                      color: '#fff',
                    }}
                  >
                    Offline (3)
                  </span>
                  <span
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      background: 'var(--yellow)',
                      color: '#fff',
                    }}
                  >
                    OnDemand (2)
                  </span>
                </div>
              </div>

              {/* Categories Section */}
              <div style={{ marginBottom: '1rem' }}>
                <p
                  style={{
                    fontSize: '0.875rem',
                    color: 'var(--text-2)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Device Categories
                </p>
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
                >
                  <div
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      background: 'var(--blue)',
                      color: '#fff',
                      fontSize: '0.875rem',
                    }}
                  >
                    ⚡ Electricity (8)
                  </div>
                  <div
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      background: 'var(--violet)',
                      color: '#fff',
                      fontSize: '0.875rem',
                    }}
                  >
                    💧 Water (4)
                  </div>
                  <div
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      background: 'var(--amber)',
                      color: '#fff',
                      fontSize: '0.875rem',
                    }}
                  >
                    🔥 Gas (3)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'workspace' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Workspace</h2>
            <p className="card-sub">Collaborative monitoring workspace</p>
          </div>
          <div
            className="rv"
            style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}
          >
            <Icon
              name="gear"
              size={64}
              style={{ opacity: 0.3, marginBottom: '1rem' }}
            />
            <p style={{ color: 'var(--text-2)' }}>
              Workspace content will appear here
            </p>
          </div>
        </section>
      )}
    </>
  )
}
