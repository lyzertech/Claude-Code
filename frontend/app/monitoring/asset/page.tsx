'use client'

import { useState, useEffect } from 'react'
import { Icon, Modal } from '@/components/ui'
import { Segmented } from '@/components/ui'

interface Facility {
  id: string;
  facilityName: string;
  occupancyType?: string;
  area?: string;
  defaultUnitArea?: string;
  description?: string;
  streetAddress?: string;
  city?: string;
  country?: string;
  provinceState?: string;
  postalCode?: string;
  latitude?: string;
  longitude?: string;
  timeZone?: string;
  photo?: string;
  createdAt?: string;
}

interface Device {
  id: string;
  facilityId: string;
  facilityName: string;
  model: string;
  deviceName: string;
  serialNumber: string;
  utilityType?: string;
  deviceSource?: string;
  isGateway: boolean;
  installationTime?: string;
  location?: string;
  includeInFacilityTotal: boolean;
  subscriptionTier?: string;
  photo?: string;
  createdAt?: string;
}

interface ScannedDevice {
  device_name: string;
  model: string;
  serial_number: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Keyframes for spinner animation - fallback if not in global CSS
const SpinnerStyles = () => (
  <style>{`
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `}</style>
)

export default function AssetManagement() {
  const [activeTab, setActiveTab] = useState('facilities')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showAddDeviceModal, setShowAddDeviceModal] = useState(false)
  const [showScanModal, setShowScanModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [deviceSearchQuery, setDeviceSearchQuery] = useState('')
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [scannedDevices, setScannedDevices] = useState<ScannedDevice[]>([])
  const [selectedScannedDevices, setSelectedScannedDevices] = useState<string[]>([])
  const [selectedFacilityForScan, setSelectedFacilityForScan] = useState('')
  const [deviceFilterFacility, setDeviceFilterFacility] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [loading, setLoading] = useState({ facilities: true, devices: true })
  // Pagination states
  const [facilitiesCurrentPage, setFacilitiesCurrentPage] = useState(1)
  const [devicesCurrentPage, setDevicesCurrentPage] = useState(1)
  const itemsPerPage = 7

  const fetchFacilities = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/facilities`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const result = await response.json()
      if (result.success) {
        const data = result.data.map((f: any) => ({
          id: f.id,
          facilityName: f.facility_name,
          occupancyType: f.occupancy_type,
          area: f.area ? f.area.toString() : undefined,
          defaultUnitArea: f.default_unit_area,
          description: f.description,
          streetAddress: f.street_address,
          city: f.city,
          country: f.country,
          provinceState: f.province_state,
          postalCode: f.postal_code,
          latitude: f.latitude ? f.latitude.toString() : undefined,
          longitude: f.longitude ? f.longitude.toString() : undefined,
          timeZone: f.time_zone,
          photo: f.photo_url,
          createdAt: new Date(f.created_at).toISOString().split('T')[0],
        }))
        setFacilities(data)
      }
    } catch (error) {
      console.error('Failed to fetch facilities:', error)
    } finally {
      setLoading(prev => ({ ...prev, facilities: false }))
    }
  }

  const fetchDevices = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/devices`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const result = await response.json()
      if (result.success) {
        const data = result.data.map((d: any) => ({
          id: d.id,
          facilityId: d.facility_id,
          facilityName: d.facility_name,
          model: d.model,
          deviceName: d.device_name,
          serialNumber: d.serial_number,
          utilityType: d.utility_type,
          deviceSource: d.device_source,
          isGateway: d.is_gateway,
          installationTime: d.installation_time ? new Date(d.installation_time).toISOString() : '',
          location: d.location,
          includeInFacilityTotal: d.include_in_facility_total,
          subscriptionTier: d.subscription_tier,
          photo: d.photo_url,
          createdAt: new Date(d.created_at).toISOString().split('T')[0],
        }))
        setDevices(data)
      }
    } catch (error) {
      console.error('Failed to fetch devices:', error)
    } finally {
      setLoading(prev => ({ ...prev, devices: false }))
    }
  }

  const scanDevices = async () => {
    setIsScanning(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/devices/scan`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const result = await response.json()
      if (result.success) {
        setScannedDevices(result.data)
        setShowScanModal(true)
      }
    } catch (error) {
      console.error('Failed to scan devices:', error)
    } finally {
      setIsScanning(false)
    }
  }

  const handleFacilityAdded = async () => {
    await fetchFacilities()
  }

  const handleDeviceAdded = async () => {
    await fetchDevices()
  }

  const handleDevicesRegistered = async () => {
    await fetchDevices()
  }

  // Fetch data from backend
  useEffect(() => {
    fetchFacilities()
    fetchDevices()
  }, [])

  // Reset devices page when filter changes
  useEffect(() => {
    setDevicesCurrentPage(1)
  }, [deviceFilterFacility, deviceSearchQuery])

  // Pagination helpers
  const paginate = (items: any[], currentPage: number, itemsPerPage: number) => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return items.slice(startIndex, startIndex + itemsPerPage)
  }

  const totalPages = (items: any[]) => Math.ceil(items.length / itemsPerPage)

  const PaginationControls = ({ currentPage, totalPages, onPageChange }: {
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
  }) => {
    if (totalPages <= 1) return null
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
        <button
          className={`btn soft ${currentPage === 1 ? 'disabled' : ''}`}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          Prev
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let pageNum: number
          if (totalPages <= 5) {
            pageNum = i + 1
          } else if (currentPage <= 3) {
            pageNum = i + 1
          } else if (currentPage >= totalPages - 2) {
            pageNum = totalPages - 4 + i
          } else {
            pageNum = currentPage - 2 + i
          }
          if (pageNum > totalPages || pageNum < 1) return null
          return (
            <button
              key={pageNum}
              className={currentPage === pageNum ? 'solid' : 'soft'}
              onClick={() => onPageChange(pageNum)}
            >
              {pageNum}
            </button>
          )
        })}
        <button
          className={`btn soft ${currentPage === totalPages ? 'disabled' : ''}`}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          Next
        </button>
      </div>
    )
  }

  const tabs = [
    { key: 'facilities', label: 'Facilities' },
    { key: 'devices', label: 'Devices' },
    { key: 'meter-points', label: 'Meter Points' },
    { key: 'alerts', label: 'Alerts' },
    { key: 'alert-event', label: 'Alert Event' },
    { key: 'alert-rules', label: 'Alert Rules' },
    { key: 'pq-event', label: 'PQ Event' },
    { key: 'portfolio', label: 'Portfolio' },
  ]

  return (
    <>
      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={tabs}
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
                    e.target.style.borderColor = 'var(--ink-2)';
                    e.target.style.boxShadow = '0 0 0 4px color-mix(in srgb, var(--ink) 7%, transparent)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--line-2)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <button type="button" className="btn solid" onClick={() => setShowAddModal(true)}>
                <Icon name="plus" size={16} />
                Add Facility
              </button>
            </div>
          </div>

          {loading.facilities ? (
            <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
              <p style={{ color: 'var(--text-2)' }}>Loading facilities...</p>
            </div>
          ) : (
            <div className="rv" style={{ '--i': 1 } as any}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Facility Name</th>
                      <th>Type</th>
                      <th>Area</th>
                      <th>Location</th>
                      <th>City</th>
                      <th>Country</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const filteredFacilities = facilities.filter((facility) => {
                        const query = searchQuery.toLowerCase();
                        return (
                          (facility.facilityName || '').toLowerCase().includes(query) ||
                          (facility.occupancyType || '').toLowerCase().includes(query) ||
                          (facility.city || '').toLowerCase().includes(query) ||
                          (facility.country || '').toLowerCase().includes(query) ||
                          facility.id.toLowerCase().includes(query)
                        );
                      });
                      const paginatedFacilities = paginate(filteredFacilities, facilitiesCurrentPage, itemsPerPage);
                      return paginatedFacilities.map((facility, index) => (
                        <tr key={facility.id}>
                          <td><strong>{(facilitiesCurrentPage - 1) * itemsPerPage + index + 1}</strong></td>
                          <td>{facility.facilityName}</td>
                          <td>{facility.occupancyType}</td>
                          <td>{facility.area} {facility.defaultUnitArea}</td>
                          <td>{facility.latitude}, {facility.longitude}</td>
                          <td>{facility.city}</td>
                          <td>{facility.country}</td>
                          <td>{facility.createdAt}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button type="button" className="btn soft" onClick={() => {
                                setDeviceFilterFacility(facility.id)
                                setDevicesCurrentPage(1)
                                setActiveTab('devices')
                              }}>
                                Manage
                              </button>
                              <button type="button" className="icon-btn soft" aria-label="Delete">
                                <Icon name="trash" size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
              <PaginationControls
                currentPage={facilitiesCurrentPage}
                totalPages={totalPages(facilities.filter((facility) => {
                  const query = searchQuery.toLowerCase();
                  return (
                    (facility.facilityName || '').toLowerCase().includes(query) ||
                    (facility.occupancyType || '').toLowerCase().includes(query) ||
                    (facility.city || '').toLowerCase().includes(query) ||
                    (facility.country || '').toLowerCase().includes(query) ||
                    facility.id.toLowerCase().includes(query)
                  );
                }))}
                onPageChange={setFacilitiesCurrentPage}
              />
            </div>
          )}
        </section>
      )}

      {activeTab === 'devices' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } as any}>
            <div>
              <h2 className="card-title">Devices</h2>
              <p className="card-sub">Monitor and configure connected devices</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <select
                value={deviceFilterFacility}
                onChange={(e) => setDeviceFilterFacility(e.target.value)}
                style={{
                  width: '180px',
                  height: '40px',
                  padding: '0 12px',
                  borderRadius: '12px',
                  border: '1px solid var(--line-2)',
                  background: 'var(--card)',
                  fontSize: '14px'
                }}
              >
                <option value="">All Facilities</option>
                {facilities.map((f) => (
                  <option key={f.id} value={f.id}>{f.facilityName}</option>
                ))}
              </select>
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
                    e.target.style.borderColor = 'var(--ink-2)';
                    e.target.style.boxShadow = '0 0 0 4px color-mix(in srgb, var(--ink) 7%, transparent)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--line-2)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
              <button type="button" className="btn soft" onClick={scanDevices} disabled={isScanning}>
                {isScanning ? (
                  <span style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid currentColor',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                ) : <Icon name={"scan" as any} size={16} />}
                Scan Devices
              </button>
              <button type="button" className="btn solid" onClick={() => setShowAddDeviceModal(true)}>
                <Icon name="plus" size={16} />
                Add Device
              </button>
            </div>
          </div>

          {loading.devices ? (
            <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
              <p style={{ color: 'var(--text-2)' }}>Loading devices...</p>
            </div>
          ) : (
            <div className="rv" style={{ '--i': 1 } as any}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Device Name</th>
                      <th>Facility</th>
                      <th>Model</th>
                      <th>Serial Number</th>
                      <th>Utility Type</th>
                      <th>Location</th>
                      <th>Gateway</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const filteredDevices = devices.filter((device) => {
                        const query = deviceSearchQuery.toLowerCase();
                        const matchesSearch = (
                          (device.deviceName || '').toLowerCase().includes(query) ||
                          (device.facilityName || '').toLowerCase().includes(query) ||
                          (device.model || '').toLowerCase().includes(query) ||
                          (device.serialNumber || '').toLowerCase().includes(query) ||
                          (device.utilityType || '').toLowerCase().includes(query) ||
                          device.id.toLowerCase().includes(query)
                        );
                        const matchesFacility = deviceFilterFacility ? device.facilityId === deviceFilterFacility : true;
                        return matchesSearch && matchesFacility;
                      });
                      const paginatedDevices = paginate(filteredDevices, devicesCurrentPage, itemsPerPage);
                      return paginatedDevices.map((device, index) => (
                        <tr key={device.id}>
                          <td><strong>{(devicesCurrentPage - 1) * itemsPerPage + index + 1}</strong></td>
                          <td>{device.deviceName}</td>
                          <td>{device.facilityName}</td>
                          <td>{device.model}</td>
                          <td>{device.serialNumber}</td>
                          <td>{device.utilityType}</td>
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
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
              <PaginationControls
                currentPage={devicesCurrentPage}
                totalPages={totalPages(
                  devices.filter((device) => {
                    const query = deviceSearchQuery.toLowerCase();
                    const matchesSearch = (
                      (device.deviceName || '').toLowerCase().includes(query) ||
                      (device.facilityName || '').toLowerCase().includes(query) ||
                      (device.model || '').toLowerCase().includes(query) ||
                      (device.serialNumber || '').toLowerCase().includes(query) ||
                      (device.utilityType || '').toLowerCase().includes(query) ||
                      device.id.toLowerCase().includes(query)
                    );
                    const matchesFacility = deviceFilterFacility ? device.facilityId === deviceFilterFacility : true;
                    return matchesSearch && matchesFacility;
                  })
                )}
                onPageChange={setDevicesCurrentPage}
              />
            </div>
          )}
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
            <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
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
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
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
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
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
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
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
            <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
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
            <p style={{ color: 'var(--text-2)' }}>Content will appear here</p>
          </div>
        </section>
      )}

      {/* Modals */}
      <AddFacilityModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        facilities={facilities}
        onFacilityAdded={handleFacilityAdded}
      />

      <AddDeviceModal
        open={showAddDeviceModal}
        onClose={() => setShowAddDeviceModal(false)}
        facilities={facilities}
        onDeviceAdded={handleDeviceAdded}
      />

      <ScanDevicesModal
        open={showScanModal}
        onClose={() => setShowScanModal(false)}
        scannedDevices={scannedDevices}
        selectedScannedDevices={selectedScannedDevices}
        setSelectedScannedDevices={setSelectedScannedDevices}
        selectedFacilityForScan={selectedFacilityForScan}
        setSelectedFacilityForScan={setSelectedFacilityForScan}
        onDevicesRegistered={handleDevicesRegistered}
        facilities={facilities}
      />

      <SpinnerStyles />
    </>
  )
}

// Facility form state
interface FacilityFormData {
  facilityName: string;
  occupancyType: string;
  area: string;
  defaultUnitArea: 'sqft' | 'sqm';
  description: string;
  streetAddress: string;
  city: string;
  country: string;
  provinceState: string;
  postalCode: string;
  latitude: string;
  longitude: string;
  timeZone: string;
}

// Add Facility Modal Component
function AddFacilityModal({ open, onClose, facilities, onFacilityAdded }: {
  open: boolean;
  onClose: () => void;
  facilities: { id: string; facilityName: string }[];
  onFacilityAdded: () => void;
}) {
  const [formData, setFormData] = useState<FacilityFormData>({
    facilityName: '',
    occupancyType: '',
    area: '',
    defaultUnitArea: 'sqft',
    description: '',
    streetAddress: '',
    city: '',
    country: '',
    provinceState: '',
    postalCode: '',
    latitude: '',
    longitude: '',
    timeZone: ''
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/facilities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facility_name: formData.facilityName,
          occupancy_type: formData.occupancyType || undefined,
          area: formData.area ? parseFloat(formData.area) : undefined,
          default_unit_area: formData.defaultUnitArea || undefined,
          description: formData.description || undefined,
          street_address: formData.streetAddress || undefined,
          city: formData.city || undefined,
          country: formData.country || undefined,
          province_state: formData.provinceState || undefined,
          postal_code: formData.postalCode || undefined,
          latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
          longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
          time_zone: formData.timeZone || undefined,
          photo_url: photoPreview || undefined,
        }),
      });
      const result = await response.json();
      if (result.success) {
        await onFacilityAdded();
        onClose();
        setFormData({
          facilityName: '',
          occupancyType: '',
          area: '',
          defaultUnitArea: 'sqft',
          description: '',
          streetAddress: '',
          city: '',
          country: '',
          provinceState: '',
          postalCode: '',
          latitude: '',
          longitude: '',
          timeZone: ''
        });
        setPhotoPreview(null);
      }
    } catch (error) {
      console.error('Failed to create facility:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Facility"
      sub="Facility Name is required"
      width={720}
      footer={
        <>
          <button type="button" className="btn soft" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn solid" form="add-facility-form" disabled={isSubmitting}>
            <Icon name="plus" size={16} />
            {isSubmitting ? 'Adding...' : 'Add Facility'}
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
              Area
            </label>
            <input
              type="number"
              id="area"
              name="area"
              value={formData.area}
              onChange={handleInputChange}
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
            >
              <option value="sqft">Square Feet (sqft)</option>
              <option value="sqm">Square Meters (sqm)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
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
                Street Address
              </label>
              <input
                type="text"
                id="streetAddress"
                name="streetAddress"
                value={formData.streetAddress}
                onChange={handleInputChange}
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
                  Province or State
                </label>
                <input
                  type="text"
                  id="provinceState"
                  name="provinceState"
                  value={formData.provinceState}
                  onChange={handleInputChange}
                  placeholder="Enter province/state"
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1rem' }}>
              <div>
                <label htmlFor="country" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  placeholder="Enter country"
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1rem' }}>
              <div>
                <label htmlFor="postalCode" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  Postal Code or ZIP Code
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleInputChange}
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
                Latitude
              </label>
              <input
                type="text"
                id="latitude"
                name="latitude"
                value={formData.latitude}
                onChange={handleInputChange}
                placeholder="37.7749"
              />
            </div>
            <div>
              <label htmlFor="longitude" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Longitude
              </label>
              <input
                type="text"
                id="longitude"
                name="longitude"
                value={formData.longitude}
                onChange={handleInputChange}
                placeholder="-122.4194"
              />
            </div>
            <div>
              <label htmlFor="timeZone" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                Time Zone
              </label>
              <select
                id="timeZone"
                name="timeZone"
                value={formData.timeZone}
                onChange={handleInputChange}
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
  );
}

// Device form state
interface DeviceFormData {
  facilityId: string;
  model: string;
  deviceName: string;
  serialNumber: string;
  utilityType: string;
  deviceSource: string;
  isGateway: boolean;
  installationTime: string;
  location: string;
  includeInFacilityTotal: boolean;
  subscriptionTier: string;
}

// Add Device Modal Component
function AddDeviceModal({ open, onClose, facilities, onDeviceAdded }: {
  open: boolean;
  onClose: () => void;
  facilities: { id: string; facilityName: string }[];
  onDeviceAdded: () => void;
}) {
  const [formData, setFormData] = useState<DeviceFormData>({
    facilityId: '',
    model: '',
    deviceName: '',
    serialNumber: '',
    utilityType: '',
    deviceSource: '',
    isGateway: false,
    installationTime: '',
    location: '',
    includeInFacilityTotal: true,
    subscriptionTier: ''
  });
  const [devicePhotoPreview, setDevicePhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDeviceInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleDevicePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDevicePhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeviceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/monitoring/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facility_id: formData.facilityId,
          model: formData.model,
          device_name: formData.deviceName,
          serial_number: formData.serialNumber,
          utility_type: formData.utilityType || undefined,
          device_source: formData.deviceSource || undefined,
          is_gateway: formData.isGateway,
          installation_time: formData.installationTime ? new Date(formData.installationTime).toISOString() : undefined,
          location: formData.location || undefined,
          include_in_facility_total: formData.includeInFacilityTotal,
          subscription_tier: formData.subscriptionTier || undefined,
          photo_url: devicePhotoPreview || undefined,
        }),
      });
      const result = await response.json();
      if (result.success) {
        await onDeviceAdded();
        onClose();
        setFormData({
          facilityId: '',
          model: '',
          deviceName: '',
          serialNumber: '',
          utilityType: '',
          deviceSource: '',
          isGateway: false,
          installationTime: '',
          location: '',
          includeInFacilityTotal: true,
          subscriptionTier: ''
        });
        setDevicePhotoPreview(null);
      }
    } catch (error) {
      console.error('Failed to create device:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Device"
      sub="Facility, Model, Device Name, and Serial Number are required"
      width={720}
      footer={
        <>
          <button type="button" className="btn soft" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn solid" form="add-device-form" disabled={isSubmitting}>
            <Icon name="plus" size={16} />
            {isSubmitting ? 'Adding...' : 'Add Device'}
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
            value={formData.facilityId}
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
              Model
            </label>
            <select
              id="model"
              name="model"
              value={formData.model}
              onChange={handleDeviceInputChange}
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
              Utility Type
            </label>
            <select
              id="utilityType"
              name="utilityType"
              value={formData.utilityType}
              onChange={handleDeviceInputChange}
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
              Device Source
            </label>
            <select
              id="deviceSource"
              name="deviceSource"
              value={formData.deviceSource}
              onChange={handleDeviceInputChange}
            >
              <option value="">Select source</option>
              <option value="AcuCloud">AcuCloud</option>
              <option value="Modbus">Modbus</option>
              <option value="BACnet">BACnet</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <input
            type="checkbox"
            id="isGateway"
            name="isGateway"
            checked={formData.isGateway}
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
            value={formData.deviceName}
            onChange={handleDeviceInputChange}
            required
            placeholder='e.g., "Main Building Meter"'
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="installationTime" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              Installation Time
            </label>
            <input
              type="datetime-local"
              id="installationTime"
              name="installationTime"
              value={formData.installationTime}
              onChange={handleDeviceInputChange}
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
              value={formData.serialNumber}
              onChange={handleDeviceInputChange}
              required
              placeholder="copy from the AcuCloud configuration web page"
            />
          </div>
        </div>

        <div>
          <label htmlFor="location" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleDeviceInputChange}
            placeholder='e.g., "Basement"'
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <input
            type="checkbox"
            id="includeInFacilityTotal"
            name="includeInFacilityTotal"
            checked={formData.includeInFacilityTotal}
            onChange={handleDeviceInputChange}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <label htmlFor="includeInFacilityTotal" style={{ fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', flex: 1 }}>
            Include In Facility Total
          </label>
        </div>

        <div>
          <label htmlFor="subscriptionTier" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Subscription Tier
          </label>
          <select
            id="subscriptionTier"
            name="subscriptionTier"
            value={formData.subscriptionTier}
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
  );
}

// Scan Devices Modal Component
function ScanDevicesModal({
  open,
  onClose,
  scannedDevices,
  selectedScannedDevices,
  setSelectedScannedDevices,
  selectedFacilityForScan,
  setSelectedFacilityForScan,
  onDevicesRegistered,
  facilities
}: {
  open: boolean;
  onClose: () => void;
  scannedDevices: ScannedDevice[];
  selectedScannedDevices: string[];
  setSelectedScannedDevices: (ids: string[]) => void;
  selectedFacilityForScan: string;
  setSelectedFacilityForScan: (id: string) => void;
  onDevicesRegistered: () => void;
  facilities: { id: string; facilityName: string }[];
}) {
  const registerScannedDevices = async () => {
    if (!selectedFacilityForScan) return;

    try {
      const devicesToCreate = selectedScannedDevices.map(serial => {
        const scanned = scannedDevices.find(d => d.serial_number === serial);
        return {
          facility_id: selectedFacilityForScan,
          model: scanned?.model || '',
          device_name: scanned?.device_name || '',
          serial_number: serial,
          utility_type: 'Electricity',
          device_source: 'AcuCloud',
          is_gateway: false,
          include_in_facility_total: true,
          subscription_tier: 'Basic',
        };
      });

      const response = await fetch(`${API_BASE_URL}/api/monitoring/devices/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(devicesToCreate),
      });
      const result = await response.json();
      if (result.success) {
        await onDevicesRegistered();
        onClose();
      } else {
        console.error('Register failed:', result.error);
      }
    } catch (error) {
      console.error('Failed to register devices:', error);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Scan and Register Devices"
      sub="Select devices and assign to a facility"
      width={800}
      footer={
        <>
          <button type="button" className="btn soft" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn solid"
            onClick={registerScannedDevices}
            disabled={selectedScannedDevices.length === 0 || !selectedFacilityForScan}
          >
            Register {selectedScannedDevices.length} Device(s)
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Facility Selection */}
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            Facility *
          </label>
          <select
            value={selectedFacilityForScan}
            onChange={(e) => setSelectedFacilityForScan(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--line-2)',
              background: 'var(--card)',
              fontSize: '14px'
            }}
          >
            <option value="">Select facility</option>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>{f.facilityName}</option>
            ))}
          </select>
        </div>

        {/* Scanned Devices List */}
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {scannedDevices.length === 0 ? (
            <p style={{ color: 'var(--text-2)', textAlign: 'center', padding: '2rem' }}>
              No new devices found. Run a scan first.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--soft-2)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScannedDevices.length === scannedDevices.length && scannedDevices.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedScannedDevices(scannedDevices.map(d => d.serial_number));
                          }
                        }}
                      />
                      Select All
                    </label>
                  </th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Device Name</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Model</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Serial Number</th>
                </tr>
              </thead>
              <tbody>
                {scannedDevices.map((device) => (
                  <tr key={device.serial_number} style={{ borderBottom: '1px solid var(--line-2)' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScannedDevices.includes(device.serial_number)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedScannedDevices([...selectedScannedDevices, device.serial_number]);
                          } else {
                            setSelectedScannedDevices(selectedScannedDevices.filter(s => s !== device.serial_number));
                          }
                        }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <strong>{device.device_name || 'N/A'}</strong>
                    </td>
                    <td style={{ padding: '0.75rem' }}>{device.model || 'N/A'}</td>
                    <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                      {device.serial_number}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>
          Selected: <strong>{selectedScannedDevices.length}</strong> device(s) to register
        </p>
      </div>
    </Modal>
  );
}