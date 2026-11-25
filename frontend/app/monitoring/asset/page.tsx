'use client'

import { useState, useEffect } from 'react'
import { Segmented } from '@/components/ui'
import FacilitiesTab from './tabs/FacilitiesTab'
import DevicesTab from './tabs/DevicesTab'
import PlaceholderTab from './tabs/PlaceholderTab'
import AddFacilityModal from './tabs/AddFacilityModal'
import AddDeviceModal from './tabs/AddDeviceModal'
import ScanDevicesModal from './tabs/ScanDevicesModal'

interface Facility {
  id: string
  facilityName: string
  occupancyType?: string
  area?: string
  defaultUnitArea?: string
  description?: string
  streetAddress?: string
  city?: string
  country?: string
  provinceState?: string
  postalCode?: string
  latitude?: string
  longitude?: string
  timeZone?: string
  photo?: string
  createdAt?: string
}

interface Device {
  id: string
  facilityId: string
  facilityName: string
  model: string
  deviceName: string
  serialNumber: string
  utilityType?: string
  deviceSource?: string
  isGateway: boolean
  installationTime?: string
  location?: string
  includeInFacilityTotal: boolean
  subscriptionTier?: string
  photo?: string
  createdAt?: string
}

interface ScannedDevice {
  device_name: string
  model: string
  serial_number: string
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
  const [isScanning, setIsScanning] = useState(false)
  const [loading, setLoading] = useState({ facilities: true, devices: true })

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
        <FacilitiesTab
          facilities={facilities}
          loading={loading.facilities}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          showAddModal={showAddModal}
          setShowAddModal={setShowAddModal}
        />
      )}

      {activeTab === 'devices' && (
        <DevicesTab
          devices={devices}
          loading={loading.devices}
          deviceSearchQuery={deviceSearchQuery}
          setDeviceSearchQuery={setDeviceSearchQuery}
          showAddDeviceModal={showAddDeviceModal}
          setShowAddDeviceModal={setShowAddDeviceModal}
          onScanClick={scanDevices}
          isScanning={isScanning}
        />
      )}

      {activeTab === 'meter-points' && (
        <PlaceholderTab title="Meter Points" description="Manage meter point configurations and readings" />
      )}

      {activeTab === 'alerts' && (
        <PlaceholderTab title="Alerts" description="View and manage active alerts" />
      )}

      {activeTab === 'alert-event' && (
        <PlaceholderTab title="Alert Event" description="Track alert event history and details" />
      )}

      {activeTab === 'alert-rules' && (
        <PlaceholderTab title="Alert Rules" description="Configure alert conditions and thresholds" />
      )}

      {activeTab === 'pq-event' && (
        <PlaceholderTab title="PQ Event" description="Power quality event monitoring and analysis" icon="chart" />
      )}

      {activeTab === 'portfolio' && (
        <PlaceholderTab title="Portfolio" description="Manage asset portfolios and groups" />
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
        facilityId={selectedFacilityForScan}
        onDevicesRegistered={handleDevicesRegistered}
        facilities={facilities}
      />

      <SpinnerStyles />
    </>
  )
}