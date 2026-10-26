'use client'

import { useState } from 'react'
import { PageHead, Segmented } from '@/components/ui'
import Icon from '@/components/Icon'

export default function Admin() {
  const [activeTab, setActiveTab] = useState('users')

  return (
    <>
      <PageHead title="Admin" sub="Administrative settings and system configuration.">
        <button type="button" className="btn solid lg">
          <Icon name="gear" size={18} />
          System Settings
        </button>
      </PageHead>

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'users', label: 'Users' },
            { key: 'organization', label: 'Organization' },
            { key: 'tenants', label: 'Tenants' },
            { key: 'subscription', label: 'Subscription' },
            { key: 'customization', label: 'Customization' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'users' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Users</h2>
            <p className="card-sub">Manage user accounts and permissions</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="user" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>User management interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'organization' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Organization</h2>
            <p className="card-sub">Organization structure and settings</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Organization settings will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'tenants' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Tenants</h2>
            <p className="card-sub">Multi-tenant configuration and management</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Tenant management interface will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'subscription' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Subscription</h2>
            <p className="card-sub">Billing and subscription plans</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="dollar" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Subscription management will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'customization' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Customization</h2>
            <p className="card-sub">Customize system appearance and behavior</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Customization options will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
