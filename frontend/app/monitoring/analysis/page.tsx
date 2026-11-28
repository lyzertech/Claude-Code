'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Segmented, Modal } from '@/components/ui'
import Icon from '@/components/Icon'
import * as echarts from 'echarts'
import '@/styles/analysis-responsive.css'
import EnergyTab from './tabs/EnergyTab'
import AccumulativeTab from './tabs/AccumulativeTab'
import HeatmapTab from './tabs/HeatmapTab'
import ScheduleTab from './tabs/ScheduleTab'
import EnergyFlowTab from './tabs/EnergyFlowTab'
import LoadDurationTab from './tabs/LoadDurationTab'
import AnnotationsTab from './tabs/AnnotationsTab'
import DemandTab from './tabs/DemandTab'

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

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) =>
      prev.includes(nodeId)
        ? prev.filter((id) => id !== nodeId)
        : [...prev, nodeId],
    )
  }

  const renderTreeNode = (node: TreeNode, level: number = 0) => {
    const isExpanded = expandedNodes.includes(node.id)
    const isSelected = node.deviceId === selectedDevice
    const isFacility = node.type === 'facility'

    return (
      <div
        key={node.id}
        style={{
          position: 'relative',
          marginBottom: isFacility ? '0.375rem' : '0.0625rem',
        }}
      >
        {/* Facility Node */}
        {isFacility ? (
          <>
            <button
              type="button"
              onClick={() => toggleNode(node.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.625rem 0.75rem',
                borderRadius: '6px',
                background: isExpanded ? 'var(--soft)' : 'transparent',
                border: '1px solid',
                borderColor: isExpanded ? 'var(--border-2)' : 'transparent',
                color: 'var(--ink)',
                fontSize: '0.875rem',
                fontWeight: 500,
                transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                textAlign: 'left',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--soft)'
                e.currentTarget.style.borderColor = 'var(--border)'
              }}
              onMouseLeave={(e) => {
                if (!isExpanded) {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.borderColor = 'transparent'
                } else {
                  e.currentTarget.style.background = 'var(--soft)'
                  e.currentTarget.style.borderColor = 'var(--border-2)'
                }
              }}
            >
              <Icon
                name={isExpanded ? 'chevDown' : 'chevRight'}
                size={12}
                style={{
                  transition: 'transform 0.15s',
                  color: isExpanded ? 'var(--accent)' : 'var(--muted)',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  flex: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  lineHeight: '1.4',
                }}
              >
                {node.name}
              </span>
              {node.children && (
                <span
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    padding: '0.125rem 0.5rem',
                    borderRadius: '4px',
                    background: isExpanded
                      ? 'var(--accent-soft)'
                      : 'var(--soft-2)',
                    color: isExpanded ? 'var(--accent)' : 'var(--muted)',
                    flexShrink: 0,
                  }}
                >
                  {node.children.length}
                </span>
              )}
            </button>

            {/* Device List with connecting lines */}
            {node.children && isExpanded && (
              <div
                style={{
                  marginTop: '0.375rem',
                  marginLeft: '1rem',
                  paddingLeft: '1rem',
                  borderLeft: '2px solid var(--border)',
                  position: 'relative',
                }}
              >
                {node.children.map((child, index) => (
                  <div key={child.id} style={{ position: 'relative' }}>
                    {/* Horizontal connecting line */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '-1rem',
                        top: '1rem',
                        width: '0.75rem',
                        height: '2px',
                        background: 'var(--border)',
                      }}
                    />

                    {renderTreeNode(child, level + 1)}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Device Node */
          <button
            type="button"
            onClick={() => node.deviceId && setSelectedDevice(node.deviceId)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.625rem',
              borderRadius: '6px',
              background: isSelected ? 'var(--accent-soft)' : 'transparent',
              border: '1px solid',
              borderColor: isSelected ? 'var(--accent)' : 'transparent',
              color: isSelected ? 'var(--accent)' : 'var(--ink-2)',
              fontSize: '0.8125rem',
              fontWeight: isSelected ? 500 : 400,
              transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              textAlign: 'left',
              cursor: 'pointer',
              marginBottom: '0.125rem',
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                e.currentTarget.style.background = 'var(--soft)'
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.transform = 'translateX(2px)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isSelected) {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.borderColor = 'transparent'
                e.currentTarget.style.transform = 'translateX(0)'
              }
            }}
          >
            <div
              style={{
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '6px',
                background: isSelected ? 'var(--accent)' : 'var(--soft-2)',
                border: '1px solid',
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                transition: 'all 0.15s',
                flexShrink: 0,
              }}
            >
              <Icon
                name="gear"
                size={12}
                style={{ color: isSelected ? '#fff' : 'var(--muted)' }}
              />
            </div>
            <span
              style={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                lineHeight: '1.4',
              }}
            >
              {node.name}
            </span>
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: isSelected ? 'var(--accent)' : 'var(--green)',
                boxShadow: isSelected
                  ? '0 0 0 2px var(--accent-soft)'
                  : '0 0 0 2px rgba(34, 197, 94, 0.2)',
                animation: isSelected
                  ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                  : 'none',
                flexShrink: 0,
              }}
            />
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      <div
        className="rv"
        style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}
      >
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
        <div className="analysis-layout">
          {/* Sidebar - Device Tree */}
          <aside
            className="card rv analysis-sidebar"
            style={{ '--d': '60ms', '--i': 0 } as any}
          >
            <div style={{ padding: '0.75rem 0.5rem 0.5rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  marginBottom: '0.625rem',
                }}
              >
                <Icon
                  name="database"
                  size={16}
                  style={{ color: 'var(--accent)' }}
                />
                <h3
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: 'var(--ink)',
                  }}
                >
                  Devices
                </h3>
              </div>
              <div
                style={{
                  fontSize: '0.6875rem',
                  color: 'var(--muted)',
                  marginBottom: '0.625rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                }}
              >
                <div
                  style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    background: 'var(--green)',
                    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  }}
                />
                <span>Live Monitoring</span>
              </div>
            </div>
            <div className="device-tree-scroll" style={{ padding: '0 0.5rem' }}>
              {loadingTree ? (
                <div
                  style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: 'var(--muted)',
                  }}
                >
                  Loading device tree...
                </div>
              ) : deviceTree.length === 0 ? (
                <div
                  style={{
                    padding: '1rem',
                    textAlign: 'center',
                    color: 'var(--muted)',
                  }}
                >
                  No facilities found
                </div>
              ) : (
                deviceTree.map((node) => renderTreeNode(node))
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="analysis-main">
            {/* Status Bar - compact without padding */}
            <section
              className="card rv"
              style={{ '--d': '80ms', '--i': 0 } as any}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '0.5rem 0.75rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      background:
                        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Icon name="bolt" size={20} style={{ color: '#fff' }} />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--ink)',
                      }}
                    >
                      {deviceTree
                        .flatMap((f) => f.children || [])
                        .find((d) => d.deviceId === selectedDevice)?.name ||
                        'Select Device'}
                    </div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <span>Last update: 2s ago</span>
                    </div>
                  </div>
                </div>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}
                >
                  <select
                    value={dataInterval}
                    onChange={(e) => setDataInterval(Number(e.target.value))}
                    style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                      background: 'var(--soft)',
                      fontSize: '0.75rem',
                      color: 'var(--ink)',
                      cursor: 'pointer',
                    }}
                  >
                    <option value={1}>1 min</option>
                    <option value={2}>2 min</option>
                    <option value={5}>5 min</option>
                    <option value={10}>10 min</option>
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                  </select>
                </div>
              </div>
            </section>

          </div>
        </div>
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