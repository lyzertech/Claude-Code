'use client'

import { useState, useEffect } from 'react'
import { Segmented } from '@/components/ui'
import EnergyTab from './tabs/EnergyTab'
import AccumulativeTab from './tabs/AccumulativeTab'
import HeatmapTab from './tabs/HeatmapTab'
import ScheduleTab from './tabs/ScheduleTab'
import EnergyFlowTab from './tabs/EnergyFlowTab'
import LoadDurationTab from './tabs/LoadDurationTab'
import AnnotationsTab from './tabs/AnnotationsTab'
import DemandTab from './tabs/DemandTab'
import RealtimeTab from './tabs/RealtimeTab'

interface TreeNode {
  id: string
  name: string
  type: 'facility' | 'device'
  children?: TreeNode[]
  deviceId?: string
}

// API types
interface Facility {
  id: string
  facilityName: string
  occupancyType?: string
  area?: number
  defaultUnitArea?: string
  description?: string
  streetAddress?: string
  city?: string
  country?: string
  provinceState?: string
  postalCode?: string
  latitude?: number
  longitude?: number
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

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

// Helper function to build device tree from API data
function buildDeviceTree(
  facilities: Facility[],
  devicesByFacility: Record<string, Device[]>,
): TreeNode[] {
  return facilities.map((facility, facilityIndex) => {
    const facilityDevices = devicesByFacility[facility.id] || []

    return {
      id: facility.id,
      name: facility.facilityName,
      type: 'facility' as const,
      children: facilityDevices.map((device, deviceIndex) => ({
        id: device.id,
        name: device.deviceName,
        type: 'device' as const,
        deviceId: device.id,
      })),
    }
  })
}

// Fetch facilities from API
async function fetchFacilities(): Promise<Facility[]> {
  const response = await fetch(`${API_BASE_URL}/api/monitoring/facilities`)
  const result = await response.json()
  if (result.success) {
    return result.data.map((f: any) => ({
      id: f.id,
      facilityName: f.facility_name,
      occupancyType: f.occupancy_type,
      area: f.area,
      defaultUnitArea: f.default_unit_area,
      description: f.description,
      streetAddress: f.street_address,
      city: f.city,
      country: f.country,
      provinceState: f.province_state,
      postalCode: f.postal_code,
      latitude: f.latitude,
      longitude: f.longitude,
      timeZone: f.time_zone,
      photo: f.photo_url,
      createdAt: f.created_at,
    }))
  }
  return []
}

// Fetch devices from API
async function fetchDevices(): Promise<Device[]> {
  const response = await fetch(`${API_BASE_URL}/api/monitoring/devices`)
  const result = await response.json()
  if (result.success) {
    return result.data.map((d: any) => ({
      id: d.id,
      facilityId: d.facility_id,
      facilityName: d.facility_name,
      model: d.model,
      deviceName: d.device_name,
      serialNumber: d.serial_number,
      utilityType: d.utility_type,
      deviceSource: d.device_source,
      isGateway: d.is_gateway,
      installationTime: d.installation_time,
      location: d.location,
      includeInFacilityTotal: d.include_in_facility_total,
      subscriptionTier: d.subscription_tier,
      photo: d.photo_url,
      createdAt: d.created_at,
    }))
  }
  return []
}

export default function Analysis() {
  const [activeTab, setActiveTab] = useState('realtime')
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null)
  const [expandedNodes, setExpandedNodes] = useState<string[]>([])
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [selectedMetricLl, setSelectedMetricLl] = useState<string | null>(null)
  const [selectedMetricLn, setSelectedMetricLn] = useState<string | null>(null)
  const [dataInterval, setDataInterval] = useState(15) // Minutes between data points

  // Device tree state from API
  const [deviceTree, setDeviceTree] = useState<TreeNode[]>([])
  const [loadingTree, setLoadingTree] = useState(true)

  // Fetch data from API and build device tree
  useEffect(() => {
    const loadData = async () => {
      setLoadingTree(true)
      try {
        const [facilities, devices] = await Promise.all([
          fetchFacilities(),
          fetchDevices(),
        ])

        // Group devices by facility ID
        const devicesByFacility: Record<string, Device[]> = {}
        devices.forEach((device) => {
          if (!devicesByFacility[device.facilityId]) {
            devicesByFacility[device.facilityId] = []
          }
          devicesByFacility[device.facilityId].push(device)
        })

        // Build tree structure
        const tree = buildDeviceTree(facilities, devicesByFacility)
        setDeviceTree(tree)

        // Auto-expand first facility by default
        if (tree.length > 0) {
          setExpandedNodes([tree[0].id])
        }
      } catch (error) {
        console.error('Failed to load device tree:', error)
      } finally {
        setLoadingTree(false)
      }
    }

    loadData()
  }, [])

  return (
    <>
      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'realtime', label: 'Realtime' },
            { key: 'energy', label: 'Energy' },
            { key: 'accumulative', label: 'Accumulative' },
            { key: 'heatmap', label: 'Heatmap' },
            { key: 'schedule', label: 'Schedule' },
            { key: 'energy-flow', label: 'Energy Flow' },
            { key: 'load-duration', label: 'Load Duration Curve' },
            { key: 'annotations', label: 'Annotations' },
            { key: 'demand', label: 'Demand' },
          ]}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === 'realtime' && (
        <RealtimeTab
          selectedDevice={selectedDevice}
          setSelectedDevice={setSelectedDevice}
          expandedNodes={expandedNodes}
          setExpandedNodes={setExpandedNodes}
          selectedMetric={selectedMetric}
          setSelectedMetric={setSelectedMetric}
          selectedMetricLl={selectedMetricLl}
          setSelectedMetricLl={setSelectedMetricLl}
          selectedMetricLn={selectedMetricLn}
          setSelectedMetricLn={setSelectedMetricLn}
          dataInterval={dataInterval}
          setDataInterval={setDataInterval}
          deviceTree={deviceTree}
          setDeviceTree={setDeviceTree}
          loadingTree={loadingTree}
          setLoadingTree={setLoadingTree}
        />
      )}

      {activeTab === 'energy' && <EnergyTab />}

      {activeTab === 'accumulative' && <AccumulativeTab />}

      {activeTab === 'heatmap' && <HeatmapTab />}

      {activeTab === 'schedule' && <ScheduleTab />}

      {activeTab === 'energy-flow' && <EnergyFlowTab />}

      {activeTab === 'load-duration' && <LoadDurationTab />}

      {activeTab === 'annotations' && <AnnotationsTab />}

      {activeTab === 'demand' && <DemandTab />}
    </>
  )
}