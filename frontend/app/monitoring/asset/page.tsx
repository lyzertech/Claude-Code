'use client'

import { useState } from 'react'
import { PageHead, Segmented, Modal } from '@/components/ui'
import Icon from '@/components/Icon'

interface Facility {
  id: string
  facilityName: string
  occupancyType: string
  area: string
  energyType: string
  defaultUnitArea: string
  defaultUnitEnergy: string
  defaultUnitPower: string
  description: string
  streetAddress: string
  city: string
  country: string
  provinceState: string
  postalCode: string
  latitude: string
  longitude: string
  timeZone: string
  photo?: string
  createdAt: string
}

interface Device {
  id: string
  facilityId: string
  facilityName: string
  model: string
  utilityType: string
  deviceSource: string
  dataInterval: string
  isGateway: boolean
  deviceName: string
  installationTime: string
  serialNumber: string
  location: string
  includeInFacilityTotal: boolean
  subscriptionTier: string
  photo?: string
  createdAt: string
}

export default function AssetManagement() {
  const [activeTab, setActiveTab] = useState('facilities')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [devicePhotoPreview, setDevicePhotoPreview] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [deviceSearchQuery, setDeviceSearchQuery] = useState('')

  // Dummy data for facilities table
  const [facilities, setFacilities] = useState<Facility[]>([
    {
      id: 'FAC001',
      facilityName: 'Main Office Building',
      occupancyType: 'Commercial',
      area: '15000',
      energyType: 'Electricity',
      defaultUnitArea: 'sqft',
      defaultUnitEnergy: 'kWh',
      defaultUnitPower: 'kW',
      description: 'Primary office facility with 5 floors',
      streetAddress: '123 Business Park Drive',
      city: 'San Francisco',
      country: 'United States',
      provinceState: 'California',
      postalCode: '94105',
      latitude: '37.7749',
      longitude: '-122.4194',
      timeZone: 'America/Los_Angeles',
      createdAt: '2024-01-15'
    },
    {
      id: 'FAC002',
      facilityName: 'Warehouse East',
      occupancyType: 'Industrial',
      area: '25000',
      energyType: 'Mixed',
      defaultUnitArea: 'sqm',
      defaultUnitEnergy: 'MWh',
      defaultUnitPower: 'MW',
      description: 'Storage and distribution center',
      streetAddress: '456 Industrial Blvd',
      city: 'Oakland',
      country: 'United States',
      provinceState: 'California',
      postalCode: '94601',
      latitude: '37.8044',
      longitude: '-122.2712',
      timeZone: 'America/Los_Angeles',
      createdAt: '2024-02-20'
    },
    {
      id: 'FAC003',
      facilityName: 'Research Lab',
      occupancyType: 'Laboratory',
      area: '8500',
      energyType: 'Electricity',
      defaultUnitArea: 'sqft',
      defaultUnitEnergy: 'kWh',
      defaultUnitPower: 'kW',
      description: 'R&D facility with clean rooms',
      streetAddress: '789 Innovation Way',
      city: 'Palo Alto',
      country: 'United States',
      provinceState: 'California',
      postalCode: '94301',
      latitude: '37.4419',
      longitude: '-122.1430',
      timeZone: 'America/Los_Angeles',
      createdAt: '2024-03-10'
    }
  ])

  // Dummy data for devices table
  const [devices, setDevices] = useState<Device[]>([
    {
      id: 'DEV001',
      facilityId: 'FAC001',
      facilityName: 'Main Office Building',
      model: 'AcuRev 2020',
      utilityType: 'Electricity',
      deviceSource: 'AcuCloud',
      dataInterval: '15 minutes',
      isGateway: true,
      deviceName: 'Main Building Meter',
      installationTime: '2024-01-20T10:00:00',
      serialNumber: 'ACU-2020-001234',
      location: 'Basement - Electrical Room',
      includeInFacilityTotal: true,
      subscriptionTier: 'Premium',
      createdAt: '2024-01-20'
    },
    {
      id: 'DEV002',
      facilityId: 'FAC002',
      facilityName: 'Warehouse East',
      model: 'PowerMonitor Pro',
      utilityType: 'Electricity',
      deviceSource: 'Modbus',
      dataInterval: '5 minutes',
      isGateway: false,
      deviceName: 'Warehouse Main Meter',
      installationTime: '2024-02-25T14:30:00',
      serialNumber: 'PMP-5678',
      location: 'Main Panel',
      includeInFacilityTotal: true,
      subscriptionTier: 'Standard',
      createdAt: '2024-02-25'
    },
    {
      id: 'DEV003',
      facilityId: 'FAC001',
      facilityName: 'Main Office Building',
      model: 'SmartMeter X200',
      utilityType: 'Gas',
      deviceSource: 'BACnet',
      dataInterval: '30 minutes',
      isGateway: false,
      deviceName: 'HVAC Gas Meter',
      installationTime: '2024-03-15T09:00:00',
      serialNumber: 'SMX-200-9876',
      location: 'Rooftop - HVAC Unit',
      includeInFacilityTotal: false,
      subscriptionTier: 'Basic',
      createdAt: '2024-03-15'
    }
  ])

  const [formData, setFormData] = useState({
    facilityName: '',
    occupancyType: '',
    area: '',
    energyType: '',
    defaultUnitArea: 'sqft',
    defaultUnitEnergy: 'kWh',
    defaultUnitPower: 'kW',
    description: '',
    streetAddress: '',
    city: '',
    country: '',
    provinceState: '',
    postalCode: '',
    latitude: '',
    longitude: '',
    timeZone: ''
  })

  const [deviceFormData, setDeviceFormData] = useState({
    facilityId: '',
    model: '',
    utilityType: '',
    deviceSource: '',
    dataInterval: '',
    isGateway: false,
    deviceName: '',
    installationTime: '',
    serialNumber: '',
    location: '',
    includeInFacilityTotal: true,
    subscriptionTier: ''
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleDeviceInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setDeviceFormData(prev => ({ ...prev, [name]: checked }))
    } else {
      setDeviceFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDevicePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setDevicePhotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newFacility: Facility = {
      id: `FAC${String(facilities.length + 1).padStart(3, '0')}`,
      ...formData,
      photo: photoPreview || undefined,
      createdAt: new Date().toISOString().split('T')[0]
    }
    setFacilities(prev => [...prev, newFacility])
    setShowAddModal(false)
    setFormData({
      facilityName: '',
      occupancyType: '',
      area: '',
      energyType: '',
      defaultUnitArea: 'sqft',
      defaultUnitEnergy: 'kWh',
      defaultUnitPower: 'kW',
      description: '',
      streetAddress: '',
      city: '',
      country: '',
      provinceState: '',
      postalCode: '',
      latitude: '',
      longitude: '',
      timeZone: ''
    })
    setPhotoPreview(null)
  }

  const handleDeviceSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const selectedFacility = facilities.find(f => f.id === deviceFormData.facilityId)
    const newDevice: Device = {
      id: `DEV${String(devices.length + 1).padStart(3, '0')}`,
      ...deviceFormData,
      facilityName: selectedFacility?.facilityName || '',
      photo: devicePhotoPreview || undefined,
      createdAt: new Date().toISOString().split('T')[0]
    }
    setDevices(prev => [...prev, newDevice])
    setShowAddDeviceModal(false)
    setDeviceFormData({
      facilityId: '',
      model: '',
      utilityType: '',
      deviceSource: '',
      dataInterval: '',
      isGateway: false,
      deviceName: '',
      installationTime: '',
      serialNumber: '',
      location: '',
      includeInFacilityTotal: true,
      subscriptionTier: ''
    })
    setDevicePhotoPreview(null)
  }

  return (
    <>
      <PageHead title="Asset Management" sub="Manage facilities, devices, and monitoring infrastructure." />

      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'facilities', label: 'Facilities' },
            { key: 'devices', label: 'Devices' },
            { key: 'meter-points', label: 'Meter Points' },
            { key: 'alerts', label: 'Alerts' },
            { key: 'alert-event', label: 'Alert Event' },
            { key: 'alert-rules', label: 'Alert Rules' },
            { key: 'pq-event', label: 'PQ Event' },
            { key: 'portfolio', label: 'Portfolio' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'facilities' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } as any}>
            <div>
              <h2 className="card-title">Facilities</h2>
              <p className="card-sub">Manage facility locations and infrastructure</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '280px' }}>
                <Icon name="search" size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Search facilities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    height: '40px',
                    paddingLeft: '40px',
                    paddingRight: '14px',
                    borderRadius: '12px',
                    border: '1px solid var(--line-2)',
                    background: 'var(--card)',
                    fontSize: '14px',
                    transition: 'border-color 0.2s, box-shadow 0.2s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--ink-2)'
                    e.target.style.boxShadow = '0 0 0 4px color-mix(in srgb, var(--ink) 7%, transparent)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--line-2)'
                    e.target.style.boxShadow = 'none'
                  }}
                />
              </div>
              <button type="button" className="btn solid" onClick={() => setShowAddModal(true)}>
                <Icon name="plus" size={16} />
                Add Facility
              </button>
            </div>
          </div>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Facility Name</th>
                    <th>Type</th>
                    <th>Area</th>
                    <th>Energy Type</th>
                    <th>Location</th>
                    <th>City</th>
                    <th>Country</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {facilities
                    .filter((facility) => {
                      const query = searchQuery.toLowerCase()
                      return (
                        facility.facilityName.toLowerCase().includes(query) ||
                        facility.occupancyType.toLowerCase().includes(query) ||
                        facility.city.toLowerCase().includes(query) ||
                        facility.country.toLowerCase().includes(query) ||
                        facility.id.toLowerCase().includes(query)
                      )
                    })
                    .map((facility) => (
                    <tr key={facility.id}>
                      <td><strong>{facility.id}</strong></td>
                      <td>{facility.facilityName}</td>
                      <td>{facility.occupancyType}</td>
                      <td>{facility.area} {facility.defaultUnitArea}</td>
                      <td>{facility.energyType}</td>
                      <td>{facility.latitude}, {facility.longitude}</td>
                      <td>{facility.city}</td>
                      <td>{facility.country}</td>
                      <td>{facility.createdAt}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button type="button" className="icon-btn soft" aria-label="Edit">
                            <Icon name="edit" size={16} />
                          </button>
                          <button type="button" className="icon-btn soft" aria-label="Delete">
                            <Icon name="trash" size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Add Facility Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Facility"
        sub="All fields are required"
        width={720}
        footer={
          <>
            <button type="button" className="btn soft" onClick={() => setShowAddModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn solid" form="add-facility-form">
              <Icon name="plus" size={16} />
              Add Facility
            </button>
          </>
        }
      >
        <form id="add-facility-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Basic Information */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="facilityName" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Facility Name *
              </label>
              <input
                type="text"
                id="facilityName"
                name="facilityName"
                value={formData.facilityName}
                onChange={handleInputChange}
                required
                placeholder="Enter facility name"
              />
            </div>
            <div>
              <label htmlFor="occupancyType" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Occupancy Type *
              </label>
              <select
                id="occupancyType"
                name="occupancyType"
                value={formData.occupancyType}
                onChange={handleInputChange}
                required
              >
                <option value="">Select type</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
                <option value="Residential">Residential</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Educational">Educational</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="area" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Area *
              </label>
              <input
                type="number"
                id="area"
                name="area"
                value={formData.area}
                onChange={handleInputChange}
                required
                placeholder="Enter area"
              />
            </div>
            <div>
              <label htmlFor="defaultUnitArea" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Default Unit (Area) *
              </label>
              <select
                id="defaultUnitArea"
                name="defaultUnitArea"
                value={formData.defaultUnitArea}
                onChange={handleInputChange}
                required
              >
                <option value="sqft">Square Feet (sqft)</option>
                <option value="sqm">Square Meters (sqm)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="energyType" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Energy Type *
              </label>
              <select
                id="energyType"
                name="energyType"
                value={formData.energyType}
                onChange={handleInputChange}
                required
              >
                <option value="">Select type</option>
                <option value="Electricity">Electricity</option>
                <option value="Gas">Gas</option>
                <option value="Solar">Solar</option>
                <option value="Mixed">Mixed</option>
              </select>
            </div>
            <div>
              <label htmlFor="defaultUnitEnergy" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Default Unit (Energy) *
              </label>
              <select
                id="defaultUnitEnergy"
                name="defaultUnitEnergy"
                value={formData.defaultUnitEnergy}
                onChange={handleInputChange}
                required
              >
                <option value="kWh">Kilowatt-hour (kWh)</option>
                <option value="MWh">Megawatt-hour (MWh)</option>
                <option value="Joule">Joule</option>
              </select>
            </div>
            <div>
              <label htmlFor="defaultUnitPower" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Default Unit (Power) *
              </label>
              <select
                id="defaultUnitPower"
                name="defaultUnitPower"
                value={formData.defaultUnitPower}
                onChange={handleInputChange}
                required
              >
                <option value="kW">Kilowatt (kW)</option>
                <option value="MW">Megawatt (MW)</option>
                <option value="W">Watt (W)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              placeholder="Enter facility description"
              rows={3}
            />
          </div>

          {/* Address Information */}
          <div style={{ borderTop: '1px solid var(--soft-2)', paddingTop: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '0.9375rem', fontWeight: 600 }}>Address Information</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label htmlFor="streetAddress" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Street Address *
                </label>
                <input
                  type="text"
                  id="streetAddress"
                  name="streetAddress"
                  value={formData.streetAddress}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter street address"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="city" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                    City *
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <label htmlFor="provinceState" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                    Province or State *
                  </label>
                  <input
                    type="text"
                    id="provinceState"
                    name="provinceState"
                    value={formData.provinceState}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter province/state"
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label htmlFor="country" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                    Country *
                  </label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter country"
                  />
                </div>
                <div>
                  <label htmlFor="postalCode" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                    Postal Code or ZIP Code *
                  </label>
                  <input
                    type="text"
                    id="postalCode"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter postal/ZIP code"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Location & Photo */}
          <div style={{ borderTop: '1px solid var(--soft-2)', paddingTop: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '0.9375rem', fontWeight: 600 }}>Location</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label htmlFor="latitude" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Latitude *
                </label>
                <input
                  type="text"
                  id="latitude"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleInputChange}
                  required
                  placeholder="37.7749"
                />
              </div>
              <div>
                <label htmlFor="longitude" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Longitude *
                </label>
                <input
                  type="text"
                  id="longitude"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleInputChange}
                  required
                  placeholder="-122.4194"
                />
              </div>
              <div>
                <label htmlFor="timeZone" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Time Zone *
                </label>
                <select
                  id="timeZone"
                  name="timeZone"
                  value={formData.timeZone}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select timezone</option>
                  <option value="America/Los_Angeles">America/Los_Angeles</option>
                  <option value="America/Denver">America/Denver</option>
                  <option value="America/Chicago">America/Chicago</option>
                  <option value="America/New_York">America/New_York</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="Asia/Tokyo">Asia/Tokyo</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="photo" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Facility Photo
            </label>
            <div
              style={{
                border: '2px dashed var(--soft-2)',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer',
                position: 'relative'
              }}
              onClick={() => document.getElementById('photo')?.click()}
            >
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px' }} />
              ) : (
                <>
                  <Icon name="upload" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                  <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Drop photo here or click to upload</p>
                </>
              )}
              <input
                type="file"
                id="photo"
                name="photo"
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Add Device Modal */}
      <Modal
        open={showAddDeviceModal}
        onClose={() => setShowAddDeviceModal(false)}
        title="Add Device"
        sub="All fields are required. Heads up: Data Interval can't be edited later. Please double-check before saving."
        width={720}
        footer={
          <>
            <button type="button" className="btn soft" onClick={() => setShowAddDeviceModal(false)}>
              Cancel
            </button>
            <button type="submit" className="btn solid" form="add-device-form">
              <Icon name="plus" size={16} />
              Add Device
            </button>
          </>
        }
      >
        <form id="add-device-form" onSubmit={handleDeviceSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Facility Selection */}
          <div>
            <label htmlFor="facilityId" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Facility *
            </label>
            <select
              id="facilityId"
              name="facilityId"
              value={deviceFormData.facilityId}
              onChange={handleDeviceInputChange}
              required
            >
              <option value="">Select a facility</option>
              {facilities.map((facility) => (
                <option key={facility.id} value={facility.id}>
                  {facility.facilityName}
                </option>
              ))}
            </select>
          </div>

          {/* Device Information */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="model" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Model *
              </label>
              <select
                id="model"
                name="model"
                value={deviceFormData.model}
                onChange={handleDeviceInputChange}
                required
              >
                <option value="">Select a meter model</option>
                <option value="AcuRev 2020">AcuRev 2020</option>
                <option value="PowerMonitor Pro">PowerMonitor Pro</option>
                <option value="SmartMeter X200">SmartMeter X200</option>
                <option value="EnergyTrack 3000">EnergyTrack 3000</option>
                <option value="GridSense Plus">GridSense Plus</option>
              </select>
            </div>
            <div>
              <label htmlFor="utilityType" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Utility Type *
              </label>
              <select
                id="utilityType"
                name="utilityType"
                value={deviceFormData.utilityType}
                onChange={handleDeviceInputChange}
                required
              >
                <option value="">Select utility type</option>
                <option value="Electricity">Electricity</option>
                <option value="Gas">Gas</option>
                <option value="Water">Water</option>
                <option value="Steam">Steam</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="deviceSource" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Device Source *
              </label>
              <select
                id="deviceSource"
                name="deviceSource"
                value={deviceFormData.deviceSource}
                onChange={handleDeviceInputChange}
                required
              >
                <option value="">Select source</option>
                <option value="AcuCloud">AcuCloud</option>
                <option value="Modbus">Modbus</option>
                <option value="BACnet">BACnet</option>
                <option value="Manual">Manual</option>
              </select>
            </div>
            <div>
              <label htmlFor="dataInterval" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Data Interval *
              </label>
              <select
                id="dataInterval"
                name="dataInterval"
                value={deviceFormData.dataInterval}
                onChange={handleDeviceInputChange}
                required
              >
                <option value="">Select interval</option>
                <option value="5 minutes">5 minutes</option>
                <option value="15 minutes">15 minutes</option>
                <option value="30 minutes">30 minutes</option>
                <option value="1 hour">1 hour</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--soft)', borderRadius: '12px' }}>
            <input
              type="checkbox"
              id="isGateway"
              name="isGateway"
              checked={deviceFormData.isGateway}
              onChange={handleDeviceInputChange}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <label htmlFor="isGateway" style={{ fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', flex: 1 }}>
              Is Gateway
            </label>
          </div>

          <div>
            <label htmlFor="deviceName" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Device Name *
            </label>
            <input
              type="text"
              id="deviceName"
              name="deviceName"
              value={deviceFormData.deviceName}
              onChange={handleDeviceInputChange}
              required
              placeholder='e.g., "Main Building Meter"'
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="installationTime" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Installation Time *
              </label>
              <input
                type="datetime-local"
                id="installationTime"
                name="installationTime"
                value={deviceFormData.installationTime}
                onChange={handleDeviceInputChange}
                required
              />
            </div>
            <div>
              <label htmlFor="serialNumber" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Serial Number *
              </label>
              <input
                type="text"
                id="serialNumber"
                name="serialNumber"
                value={deviceFormData.serialNumber}
                onChange={handleDeviceInputChange}
                required
                placeholder="copy from the AcuCloud configuration web page"
              />
            </div>
          </div>

          <div>
            <label htmlFor="location" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Location *
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={deviceFormData.location}
              onChange={handleDeviceInputChange}
              required
              placeholder='e.g., "Basement"'
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--soft)', borderRadius: '12px' }}>
            <input
              type="checkbox"
              id="includeInFacilityTotal"
              name="includeInFacilityTotal"
              checked={deviceFormData.includeInFacilityTotal}
              onChange={handleDeviceInputChange}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <label htmlFor="includeInFacilityTotal" style={{ fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', flex: 1 }}>
              Include In Facility Total
            </label>
          </div>

          <div>
            <label htmlFor="subscriptionTier" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Subscription Tier *
            </label>
            <select
              id="subscriptionTier"
              name="subscriptionTier"
              value={deviceFormData.subscriptionTier}
              onChange={handleDeviceInputChange}
              required
            >
              <option value="">Select tier</option>
              <option value="Basic">Basic</option>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>

          <div>
            <label htmlFor="devicePhoto" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Device Photo
            </label>
            <div
              style={{
                border: '2px dashed var(--soft-2)',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer',
                position: 'relative'
              }}
              onClick={() => document.getElementById('devicePhoto')?.click()}
            >
              {devicePhotoPreview ? (
                <img src={devicePhotoPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '4px' }} />
              ) : (
                <>
                  <Icon name="upload" size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                  <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Drop photo here or click to upload</p>
                </>
              )}
              <input
                type="file"
                id="devicePhoto"
                name="devicePhoto"
                accept="image/*"
                onChange={handleDevicePhotoUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>
        </form>
      </Modal>

      {activeTab === 'devices' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } as any}>
            <div>
              <h2 className="card-title">Devices</h2>
              <p className="card-sub">Monitor and configure connected devices</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '280px' }}>
                <Icon name="search" size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Search devices..."
                  value={deviceSearchQuery}
                  onChange={(e) => setDeviceSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    height: '40px',
                    paddingLeft: '40px',
                    paddingRight: '14px',
                    borderRadius: '12px',
                    border: '1px solid var(--line-2)',
                    background: 'var(--card)',
                    fontSize: '14px',
                    transition: 'border-color 0.2s, box-shadow 0.2s'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--ink-2)'
                    e.target.style.boxShadow = '0 0 0 4px color-mix(in srgb, var(--ink) 7%, transparent)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--line-2)'
                    e.target.style.boxShadow = 'none'
                  }}
                />
              </div>
              <button type="button" className="btn solid" onClick={() => setShowAddDeviceModal(true)}>
                <Icon name="plus" size={16} />
                Add Device
              </button>
            </div>
          </div>
          <div className="rv" style={{ '--i': 1 } as any}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Device Name</th>
                    <th>Facility</th>
                    <th>Model</th>
                    <th>Utility Type</th>
                    <th>Source</th>
                    <th>Data Interval</th>
                    <th>Location</th>
                    <th>Gateway</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {devices
                    .filter((device) => {
                      const query = deviceSearchQuery.toLowerCase()
                      return (
                        device.deviceName.toLowerCase().includes(query) ||
                        device.facilityName.toLowerCase().includes(query) ||
                        device.model.toLowerCase().includes(query) ||
                        device.utilityType.toLowerCase().includes(query) ||
                        device.id.toLowerCase().includes(query)
                      )
                    })
                    .map((device) => (
                      <tr key={device.id}>
                        <td><strong>{device.id}</strong></td>
                        <td>{device.deviceName}</td>
                        <td>{device.facilityName}</td>
                        <td>{device.model}</td>
                        <td>{device.utilityType}</td>
                        <td>{device.deviceSource}</td>
                        <td>{device.dataInterval}</td>
                        <td>{device.location}</td>
                        <td>
                          <span className={`pill-tag ${device.isGateway ? 'green' : 'muted'}`}>
                            {device.isGateway ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td>{device.createdAt}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button type="button" className="icon-btn soft" aria-label="Edit">
                              <Icon name="edit" size={16} />
                            </button>
                            <button type="button" className="icon-btn soft" aria-label="Delete">
                              <Icon name="trash" size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'meter-points' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Meter Points</h2>
            <p className="card-sub">Manage meter point configurations and readings</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Meter points content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'alerts' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Alerts</h2>
            <p className="card-sub">View and manage active alerts</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="bell" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Alerts content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'alert-event' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Alert Event</h2>
            <p className="card-sub">Track alert event history and details</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="bell" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Alert event content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'alert-rules' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Alert Rules</h2>
            <p className="card-sub">Configure alert conditions and thresholds</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="gear" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Alert rules content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'pq-event' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">PQ Event</h2>
            <p className="card-sub">Power quality event monitoring and analysis</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>PQ event content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'portfolio' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Portfolio</h2>
            <p className="card-sub">Manage asset portfolios and groups</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Portfolio content will appear here</p>
          </div>
        </section>
      )}
    </>
  )
}
