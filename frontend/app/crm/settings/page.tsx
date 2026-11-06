'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import { PageHead } from '@/components/ui'
import { useApp } from '@/components/providers/AppProvider'

const SETTINGS_SECTIONS = [
  {
    id: 'general',
    title: 'General Settings',
    icon: 'gear',
    items: [
      { id: 'company_name', label: 'Company Name', value: 'Your Company Ltd.', type: 'text' },
      { id: 'currency', label: 'Default Currency', value: 'USD', type: 'select' },
      { id: 'timezone', label: 'Timezone', value: 'UTC-5', type: 'select' },
      { id: 'date_format', label: 'Date Format', value: 'MM/DD/YYYY', type: 'select' },
    ]
  },
  {
    id: 'notifications',
    title: 'Notifications',
    icon: 'bell',
    items: [
      { id: 'email_new_customer', label: 'New Customer', value: true, type: 'toggle' },
      { id: 'email_payment', label: 'Payment Received', value: true, type: 'toggle' },
      { id: 'email_overdue', label: 'Overdue Invoices', value: true, type: 'toggle' },
      { id: 'email_quote', label: 'Quote Accepted', value: false, type: 'toggle' },
    ]
  },
  {
    id: 'billing',
    title: 'Billing & Invoices',
    icon: 'receipt',
    items: [
      { id: 'invoice_prefix', label: 'Invoice Prefix', value: 'INV-', type: 'text' },
      { id: 'payment_terms', label: 'Default Payment Terms', value: '30 days', type: 'select' },
      { id: 'tax_rate', label: 'Default Tax Rate', value: '10%', type: 'text' },
      { id: 'late_fee', label: 'Late Payment Fee', value: '5%', type: 'text' },
    ]
  },
]

export default function Settings() {
  const { openModal } = useApp()
  const [activeSection, setActiveSection] = useState('general')

  const currentSection = SETTINGS_SECTIONS.find(s => s.id === activeSection)

  return (
    <>
      <PageHead title="CRM Settings" sub="Configure your CRM preferences and settings.">
        <button type="button" className="btn solid lg" onClick={() => openModal('transfer')}>
          <Icon name="check" size={18} />
          Save Changes
        </button>
      </PageHead>

      <div className="crm-grid">
        {/* Settings Navigation */}
        <section className="card" style={{ '--d': '0ms' } as any}>
          <h2 className="card-title rv" style={{ '--i': 0 } as any}>
            Settings
          </h2>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div className="settings-nav">
              {SETTINGS_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  className={`settings-nav-item ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <Icon name={section.icon as any} size={20} />
                  <span>{section.title}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Settings Content */}
        <section className="card" style={{ '--d': '90ms', gridColumn: 'span 2' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Icon name={currentSection?.icon as any} size={24} />
              <h2 className="card-title">{currentSection?.title}</h2>
            </div>
          </div>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div className="settings-form">
              {currentSection?.items.map((item, i) => (
                <div key={item.id} className="form-group" style={{ '--f': i } as any}>
                  <label htmlFor={item.id}>{item.label}</label>
                  {item.type === 'text' && (
                    <input
                      type="text"
                      id={item.id}
                      defaultValue={item.value as string}
                      className="form-input"
                    />
                  )}
                  {item.type === 'select' && (
                    <select id={item.id} defaultValue={item.value as string} className="form-select">
                      <option value={item.value as string}>{item.value}</option>
                    </select>
                  )}
                  {item.type === 'toggle' && (
                    <label className="toggle">
                      <input
                        type="checkbox"
                        id={item.id}
                        defaultChecked={item.value as boolean}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="card" style={{ '--d': '180ms', gridColumn: 'span 3' } as any}>
          <h2 className="card-title rv" style={{ '--i': 0 } as any}>
            Advanced Options
          </h2>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div className="action-grid">
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="download" size={24} />
                <span>Export Data</span>
              </button>
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="upload" size={24} />
                <span>Import Data</span>
              </button>
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="user" size={24} />
                <span>Manage Users</span>
              </button>
              <button type="button" className="action-btn" onClick={() => openModal('transfer')}>
                <Icon name="shield" size={24} />
                <span>Security</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
