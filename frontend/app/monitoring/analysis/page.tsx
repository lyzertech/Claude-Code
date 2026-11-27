// Electrical Parameters (from parameter.txt)

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Segmented, Modal } from '@/components/ui'
import Icon from '@/components/Icon'
import * as echarts from 'echarts'
import '@/styles/analysis-responsive.css'

interface TreeNode {
  id: string
  name: string
  type: 'facility' | 'device'
  children?: TreeNode[]
  deviceId?: string
}

interface ChartData {
  timestamps: string[]
  values: number[]
}

interface ParameterChartData {
  timestamps: string[]
  // Single-phase data
  values?: number[]
  // 3-phase Power data
  P1?: number[] // Power Phase 1
  P2?: number[] // Power Phase 2
  P3?: number[] // Power Phase 3
  Psum_kW?: number[] // Total Active Power (system)
  // 3-phase Current data
  I1?: number[] // Current Phase 1
  I2?: number[] // Current Phase 2
  I3?: number[] // Current Phase 3
  Iavg_A?: number[] // Total Current (system)
  // 3-phase Reactive Power data
  Q1?: number[] // Reactive Power Phase 1
  Q2?: number[] // Reactive Power Phase 2
  Q3?: number[] // Reactive Power Phase 3
  Qsum_kvar?: number[] // Total Reactive Power (system)
  // 3-phase Apparent Power data
  S1?: number[] // Apparent Power Phase 1
  S2?: number[] // Apparent Power Phase 2
  S3?: number[] // Apparent Power Phase 3
  Ssum_kVA?: number[] // Total Apparent Power (system)
  // Voltage data - Line-to-Line
  V12?: number[] // L1-L2
  V23?: number[] // L2-L3
  V31?: number[] // L3-L1
  Vlavg_V?: number[] // System average for L-L
  // Voltage data - Line-to-Neutral
  V1?: number[] // L1-N
  V2?: number[] // L2-N
  V3?: number[] // L3-N
  Vnavg_V?: number[] // System average for L-N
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

  // Chart data state (populated from API when data is available)
  const [chartData, setChartData] = useState<{
    voltage: ParameterChartData | null
    current: ParameterChartData | null
    power: ParameterChartData | null
    frequency: ChartData | null
    powerFactor: ChartData | null
    reactivePower: ParameterChartData | null
    apparentPower: ParameterChartData | null
  }>({
    voltage: null,
    current: null,
    power: null,
    frequency: null,
    powerFactor: null,
    reactivePower: null,
    apparentPower: null,
  })

  // Real-time data state (placeholder values until API data is available)
  const [realtimeData, setRealtimeData] = useState({
    Vnavg_V: 220.5,
    V1: 220.3,
    V2: 219.8,
    V3: 221.2,
    In: 0.1, // L-N Voltage
    Vlavg_V: 380.5,
    V12: 380.3,
    V23: 379.8,
    V31: 381.2, // L-L Voltage
    Iavg_A: 45.3,
    I1: 45.1,
    I2: 44.8,
    I3: 46.0, // Current
    Psum_kW: 9.98,
    P1: 9.95,
    P2: 9.87,
    P3: 10.12, // Power
    Qsum_kvar: 1.5,
    Q1: 0.5,
    Q2: 0.4,
    Q3: 0.6, // Reactive Power
    Ssum_kVA: 10.1,
    S1: 10.0,
    S2: 10.2,
    S3: 10.3, // Apparent Power
    Freq_Hz: 50.02, // Frequency
    PF: 0.98,
    PF1: 0.981,
    PF2: 0.976,
    PF3: 0.983, // Power Factor
    status: 'normal',
  })

  // Load data from JSON file on mount
  useEffect(() => {
    const loadJSON = async () => {
      try {
        const res = await fetch('/monitoring_data.json')
        const data = await res.json()
        const timestamps = data.map((d: any) => d.Timestamp)

        setChartData({
          voltage: {
            timestamps,
            V1: data.map((d) => d.V1),
            V2: data.map((d) => d.V2),
            V3: data.map((d) => d.V3),
            V12: data.map((d) => d.V12),
            V23: data.map((d) => d.V23),
            V31: data.map((d) => d.V31),
            Vnavg_V: data.map((d) => d.Vnavg_V),
            Vlavg_V: data.map((d) => d.Vlavg_V),
          },
          current: {
            timestamps,
            I1: data.map((d) => d.I1),
            I2: data.map((d) => d.I2),
            I3: data.map((d) => d.I3),
            Iavg_A: data.map((d) => d.Iavg_A),
            In: data.map((d) => d.In),
          },
          power: {
            timestamps,
            P1: data.map((d) => d.P1),
            P2: data.map((d) => d.P2),
            P3: data.map((d) => d.P3),
            Psum_kW: data.map((d) => d.Psum_kW),
          },
          frequency: {
            timestamps,
            values: data.map((d) => d.Freq_Hz),
          },
          powerFactor: {
            timestamps,
            values: data.map((d) => d.PF),
          },
          reactivePower: {
            timestamps,
            Q1: data.map((d) => d.Q1),
            Q2: data.map((d) => d.Q2),
            Q3: data.map((d) => d.Q3),
            Qsum_kvar: data.map((d) => d.Qsum_kvar),
          },
          apparentPower: {
            timestamps,
            S1: data.map((d) => d.S1),
            S2: data.map((d) => d.S2),
            S3: data.map((d) => d.S3),
            Ssum_kVA: data.map((d) => d.Ssum_kVA),
          },
        })

        // Update realtime data from first data point
        if (data.length > 0) {
          const first = data[0]
          setRealtimeData({
            Vnavg_V: first.Vnavg_V ?? 220.5,
            V1: first.V1 ?? 220.3,
            V2: first.V2 ?? 219.8,
            V3: first.V3 ?? 221.2,
            In: first.In ?? 0.1,
            Vlavg_V: first.Vlavg_V ?? 380.5,
            V12: first.V12 ?? 380.3,
            V23: first.V23 ?? 379.8,
            V31: first.V31 ?? 381.2,
            Iavg_A: first.Iavg_A ?? 45.3,
            I1: first.I1 ?? 45.1,
            I2: first.I2 ?? 44.8,
            I3: first.I3 ?? 46.0,
            Psum_kW: first.Psum_kW ?? 9.98,
            P1: first.P1 ?? 9.95,
            P2: first.P2 ?? 9.87,
            P3: first.P3 ?? 10.12,
            Qsum_kvar: first.Qsum_kvar ?? 1.5,
            Q1: first.Q1 ?? 0.5,
            Q2: first.Q2 ?? 0.4,
            Q3: first.Q3 ?? 0.6,
            Ssum_kVA: first.Ssum_kVA ?? 10.1,
            S1: first.S1 ?? 10.0,
            S2: first.S2 ?? 10.2,
            S3: first.S3 ?? 10.3,
            Freq_Hz: first.Freq_Hz ?? 50.02,
            PF: first.PF ?? 0.98,
            PF1: first.PF1 ?? 0.981,
            PF2: first.PF2 ?? 0.976,
            PF3: first.PF3 ?? 0.983,
            status: 'normal',
          })
        }
      } catch (e) {
        console.error('Failed to load monitoring data:', e)
      }
    }
    loadJSON()
  }, [])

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
                  <span
                    className={`status ${realtimeData.status === 'normal' ? 'green' : 'amber'}`}
                  >
                    {realtimeData.status === 'normal'
                      ? 'Normal Operation'
                      : 'Warning'}
                  </span>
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

            {/* Metrics Grid - Data loaded from API */}
            {!loadingTree && deviceTree.length > 0 && (
              <div className="metrics-grid">
                {/* L-L Voltage Mini Chart */}
                <MetricCard
                  title="Voltage L-L"
                  value={realtimeData.Vlavg_V}
                  unit="V"
                  icon="zap"
                  gradient="linear-gradient(135deg, #ffa500 0%, #ff8c00 100%)"
                  range="Line-to-Line"
                  chartData={chartData.voltage}
                  onClick={() => setSelectedMetricLl('voltage-ll')}
                  is3Phase
                  voltageMode="L-L"
                  isMiniChart={true}
                />
                {/* L-N Voltage Mini Chart */}
                <MetricCard
                  title="Voltage L-N"
                  value={realtimeData.Vnavg_V}
                  unit="V"
                  icon="zap"
                  gradient="linear-gradient(135deg, #ffa500 0%, #ff8c00 100%)"
                  range="Line-to-Neutral"
                  chartData={chartData.voltage}
                  onClick={() => setSelectedMetricLn('voltage-ln')}
                  is3Phase
                  voltageMode="L-N"
                  isMiniChart={true}
                />
                <MetricCard
                  title="Current"
                  value={realtimeData.Iavg_A}
                  unit="A"
                  icon="activity"
                  gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
                  range="3-Phase Avg"
                  chartData={chartData.current}
                  onClick={() => setSelectedMetric('current')}
                  is3Phase
                  isMiniChart={true}
                />
                <MetricCard
                  title="Active Power"
                  value={realtimeData.Psum_kW}
                  unit="kW"
                  icon="zap"
                  gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
                  range="3-Phase Avg"
                  chartData={chartData.power}
                  onClick={() => setSelectedMetric('power')}
                  is3Phase
                  isMiniChart={true}
                />
                <MetricCard
                  title="Frequency"
                  value={realtimeData.Freq_Hz}
                  unit="Hz"
                  icon="activity"
                  gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
                  range="Nominal: 50 Hz"
                  chartData={chartData.frequency}
                  onClick={() => setSelectedMetric('frequency')}
                  isMiniChart={true}
                />
                <MetricCard
                  title="Power Factor"
                  value={realtimeData.PF}
                  unit=""
                  icon="percent"
                  gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
                  range={`${(realtimeData.PF * 100).toFixed(1)}% Avg`}
                  chartData={chartData.powerFactor}
                  onClick={() => setSelectedMetric('powerFactor')}
                  is3Phase
                  isMiniChart={true}
                />
                <MetricCard
                  title="Neutral Current"
                  value={realtimeData.In}
                  unit="A"
                  icon="user"
                  gradient="linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)"
                  range="L-N Balance"
                  chartData={chartData.current}
                  onClick={() => setSelectedMetric('neutralCurrent')}
                  isMiniChart={true}
                />
                <MetricCard
                  title="Reactive Power"
                  value={realtimeData.Qsum_kvar}
                  unit="kvar"
                  icon="battery0"
                  gradient="linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)"
                  range="3-Phase Avg"
                  chartData={chartData.reactivePower}
                  onClick={() => setSelectedMetric('reactivePower')}
                  is3Phase
                  isMiniChart={true}
                />
                <MetricCard
                  title="Apparent Power"
                  value={realtimeData.Ssum_kVA}
                  unit="kVA"
                  icon="cloud"
                  gradient="linear-gradient(135deg, #d4edda 0%, #a8e6cf 100%)"
                  range="3-Phase Avg"
                  chartData={chartData.apparentPower}
                  onClick={() => setSelectedMetric('apparentPower')}
                  is3Phase
                  isMiniChart={true}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chart Pop-out Modal */}
      {selectedMetric && (
        <ChartModal
          metric={selectedMetric}
          data={chartData[selectedMetric as keyof typeof chartData]}
          currentValue={
            realtimeData[selectedMetric as keyof typeof realtimeData] as any
          }
          onClose={() => setSelectedMetric(null)}
        />
      )}
      {selectedMetricLl && (
        <ChartModal
          metric={selectedMetricLl}
          data={chartData.voltage}
          currentValue={realtimeData.Vlavg_V}
          onClose={() => setSelectedMetricLl(null)}
          voltageMode="L-L"
          voltageModeProp="L-L"
        />
      )}
      {selectedMetricLn && (
        <ChartModal
          metric={selectedMetricLn}
          data={chartData.voltage}
          currentValue={realtimeData.Vnavg_V}
          onClose={() => setSelectedMetricLn(null)}
          voltageMode="L-N"
          voltageModeProp="L-N"
        />
      )}

      {activeTab === 'energy' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Energy</h2>
            <p className="card-sub">Energy consumption analysis and metrics</p>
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
              Energy analysis content will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'accumulative' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Accumulative</h2>
            <p className="card-sub">Cumulative energy consumption over time</p>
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
              Accumulative data will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'heatmap' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Heatmap</h2>
            <p className="card-sub">
              Visualize consumption patterns by time and location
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
              Heatmap visualization will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'schedule' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Schedule</h2>
            <p className="card-sub">Scheduled billing and reporting periods</p>
          </div>
          <div
            className="rv"
            style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}
          >
            <Icon
              name="calendar"
              size={64}
              style={{ opacity: 0.3, marginBottom: '1rem' }}
            />
            <p style={{ color: 'var(--text-2)' }}>
              Schedule content will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'energy-flow' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Energy Flow</h2>
            <p className="card-sub">Track energy flow and distribution</p>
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
              Energy flow visualization will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'load-duration' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Load Duration Curve</h2>
            <p className="card-sub">Analyze load distribution patterns</p>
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
              Load duration curve will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'annotations' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Annotations</h2>
            <p className="card-sub">Notes and comments on energy data</p>
          </div>
          <div
            className="rv"
            style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}
          >
            <Icon
              name="info"
              size={64}
              style={{ opacity: 0.3, marginBottom: '1rem' }}
            />
            <p style={{ color: 'var(--text-2)' }}>
              Annotations content will appear here
            </p>
          </div>
        </section>
      )}

      {activeTab === 'demand' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Demand</h2>
            <p className="card-sub">Peak demand analysis and forecasting</p>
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
              Demand analysis content will appear here
            </p>
          </div>
        </section>
      )}
    </>
  )
}

// MetricCard Component
function MetricCard({
  title,
  value,
  unit,
  icon,
  gradient,
  range,
  chartData,
  onClick,
  is3Phase = false,
  voltageMode = 'L-L',
  isMiniChart = false,
}: {
  title: string
  value: number
  unit: string
  icon: string
  gradient: string
  range: string
  chartData: ChartData | ParameterChartData | null
  onClick: () => void
  is3Phase?: boolean
  voltageMode?: 'L-L' | 'L-N'
  isMiniChart?: boolean
}) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current || !chartData) return

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current)
    }

    let allValues: number[] = []

    // Extract values based on data type
    if (!chartData) return

    // Handle different chart data types
    if ('values' in chartData) {
      // Single phase (frequency, neutral current, power factor)
      allValues = chartData.values?.filter((v) => !isNaN(v)) || []
    } else if ('P1' in chartData) {
      // 3-phase power data
      allValues = [
        ...(chartData.P1?.filter((v) => !isNaN(v)) || []),
        ...(chartData.P2?.filter((v) => !isNaN(v)) || []),
        ...(chartData.P3?.filter((v) => !isNaN(v)) || []),
      ]
      if (chartData.Psum_kW) {
        allValues = [
          ...allValues,
          ...(chartData.Psum_kW?.filter((v) => !isNaN(v)) || []),
        ]
      }
    } else if ('I1' in chartData) {
      // 3-phase current data
      allValues = [
        ...(chartData.I1?.filter((v) => !isNaN(v)) || []),
        ...(chartData.I2?.filter((v) => !isNaN(v)) || []),
        ...(chartData.I3?.filter((v) => !isNaN(v)) || []),
      ]
      if (chartData.Iavg_A) {
        allValues = [
          ...allValues,
          ...(chartData.Iavg_A?.filter((v) => !isNaN(v)) || []),
        ]
      }
    } else if ('In' in chartData && !('I1' in chartData || 'I2' in chartData || 'I3' in chartData)) {
      // Neutral Current (when no phase currents exist)
      allValues = chartData.In?.filter((v) => !isNaN(v)) || []
    } else if ('Q1' in chartData) {
      // 3-phase reactive power data
      allValues = [
        ...(chartData.Q1?.filter((v) => !isNaN(v)) || []),
        ...(chartData.Q2?.filter((v) => !isNaN(v)) || []),
        ...(chartData.Q3?.filter((v) => !isNaN(v)) || []),
      ]
      if (chartData.Qsum_kvar) {
        allValues = [
          ...allValues,
          ...(chartData.Qsum_kvar?.filter((v) => !isNaN(v)) || []),
        ]
      }
    } else if ('S1' in chartData) {
      // 3-phase apparent power data
      allValues = [
        ...(chartData.S1?.filter((v) => !isNaN(v)) || []),
        ...(chartData.S2?.filter((v) => !isNaN(v)) || []),
        ...(chartData.S3?.filter((v) => !isNaN(v)) || []),
      ]
      if (chartData.Ssum_kVA) {
        allValues = [
          ...allValues,
          ...(chartData.Ssum_kVA?.filter((v) => !isNaN(v)) || []),
        ]
      }
    } else if ('V12' in chartData || 'V1' in chartData) {
      // Voltage data - use voltageMode prop (L-L or L-N)
      if (voltageMode === 'L-L') {
        allValues = [
          ...(chartData.Vlavg_V?.filter((v) => !isNaN(v)) || []),
          ...(chartData.V12?.filter((v) => !isNaN(v)) || []),
        ]
      } else {
        allValues = [
          ...(chartData.Vnavg_V?.filter((v) => !isNaN(v)) || []),
          ...(chartData.V1?.filter((v) => !isNaN(v)) || []),
        ]
      }
    }

    if (allValues.length === 0) return

    const dataMin = Math.min(...allValues)
    const dataMax = Math.max(...allValues)
    const range = dataMax - dataMin
    const padding = range * 0.15

    const option: echarts.EChartsOption = {
      grid: {
        left: 0,
        right: 0,
        top: 5,
        bottom: 5,
      },
      xAxis: {
        type: 'category',
        show: false,
        data: chartData.timestamps.map((_, i) => i),
      },
      yAxis: {
        type: 'value',
        show: false,
        min: dataMin - padding,
        max: dataMax + padding,
      },
      series: [],
    }

    // Add series based on data type
    if ('values' in chartData) {
      option.series = [
        {
          data: chartData.values,
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.8)' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 165, 0, 0.3)' },
                { offset: 1, color: 'rgba(255, 165, 0, 0.05)' },
              ],
            },
          },
        },
      ]
    } else if (
      ('Psum_kW' in chartData && chartData.Psum_kW) ||
      ('Iavg_A' in chartData && chartData.Iavg_A) ||
      ('Qsum_kvar' in chartData && chartData.Qsum_kvar) ||
      ('Ssum_kVA' in chartData && chartData.Ssum_kVA)
    ) {
      // 3-phase data with system values (power, current, reactive, apparent)
      const isCurrent = 'Iavg_A' in chartData
      const isPower = 'Psum_kW' in chartData
      const isReactive = 'Qsum_kvar' in chartData
      const isApparent = 'Ssum_kVA' in chartData

      if (isMiniChart) {
        // Mini chart: only show system average
        const systemData = isPower
          ? chartData.Psum_kW
          : isCurrent
            ? (chartData as any).Iavg_A
            : isReactive
              ? (chartData as any).Qsum_kvar
              : (chartData as any).Ssum_kVA
        if (systemData) {
          option.series = [
            {
              data: systemData,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 2, color: 'rgba(79, 173, 254, 0.8)' },
            },
          ]
        }
      } else {
        // Full chart: show all 3 phases in blue colors
        const hasPhases: number[] = []
        const phase1Data: number[] = []
        const phase2Data: number[] = []
        const phase3Data: number[] = []
        const systemData: number[] = []

        if (isPower) {
          hasPhases.push(...chartData.P1!.filter((v: number) => !isNaN(v)))
          hasPhases.push(...chartData.P2!.filter((v: number) => !isNaN(v)))
          hasPhases.push(...chartData.P3!.filter((v: number) => !isNaN(v)))
          hasPhases.push(...chartData.Psum_kW!.filter((v: number) => !isNaN(v)))
          phase1Data.push(...(chartData.P1 || []))
          phase2Data.push(...(chartData.P2 || []))
          phase3Data.push(...(chartData.P3 || []))
          systemData.push(
            ...chartData.Psum_kW!.filter((v: number) => !isNaN(v)),
          )
        } else if (isCurrent) {
          hasPhases.push(
            ...(chartData as any).I1!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).I2!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).I3!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).Iavg_A!.filter((v: number) => !isNaN(v)),
          )
          phase1Data.push(...((chartData as any).I1 || []))
          phase2Data.push(...((chartData as any).I2 || []))
          phase3Data.push(...((chartData as any).I3 || []))
          systemData.push(
            ...(chartData as any).Iavg_A!.filter((v: number) => !isNaN(v)),
          )
        } else if (isReactive) {
          hasPhases.push(
            ...(chartData as any).Q1!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).Q2!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).Q3!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).Qsum_kvar!.filter((v: number) => !isNaN(v)),
          )
          phase1Data.push(...((chartData as any).Q1 || []))
          phase2Data.push(...((chartData as any).Q2 || []))
          phase3Data.push(...((chartData as any).Q3 || []))
          systemData.push(
            ...(chartData as any).Qsum_kvar!.filter((v: number) => !isNaN(v)),
          )
        } else if (isApparent) {
          hasPhases.push(
            ...(chartData as any).S1!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).S2!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).S3!.filter((v: number) => !isNaN(v)),
          )
          hasPhases.push(
            ...(chartData as any).Ssum_kVA!.filter((v: number) => !isNaN(v)),
          )
          phase1Data.push(...((chartData as any).S1 || []))
          phase2Data.push(...((chartData as any).S2 || []))
          phase3Data.push(...((chartData as any).S3 || []))
          systemData.push(
            ...(chartData as any).Ssum_kVA!.filter((v: number) => !isNaN(v)),
          )
        }

        if (
          phase1Data.length &&
          phase2Data.length &&
          phase3Data.length &&
          systemData.length
        ) {
          option.series = [
            {
              data: phase1Data,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(79, 173, 254, 0.9)' },
            }, // Blue (P1/I1)
            {
              data: phase2Data,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(79, 173, 254, 0.7)' },
            }, // Light blue (P2/I2)
            {
              data: phase3Data,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(79, 173, 254, 0.5)' },
            }, // Pale blue (P3/I3)
            {
              data: systemData,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 2, color: 'rgba(79, 173, 254, 1)' },
            }, // Bright blue (System)
          ]
        }
      }
    } else if ('V12' in chartData || 'V1' in chartData) {
      // Voltage data with mode selection (L-L or L-N)
      if (voltageMode === 'L-L') {
        if (isMiniChart) {
          // Mini chart: show system average
          option.series = [
            {
              data: chartData.Vlavg_V,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.8)' },
            },
          ]
        } else {
          // Full chart: show all phases + system average
          option.series = [
            {
              data: chartData.V12,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.9)' },
            },
            {
              data: chartData.V23,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.7)' },
            },
            {
              data: chartData.V31,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.5)' },
            },
            {
              data: chartData.Vlavg_V,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 2, color: 'rgba(255, 165, 0, 1)' },
            },
          ]
        }
      } else {
        // L-N mode
        if (isMiniChart) {
          // Mini chart: show system average
          option.series = [
            {
              data: chartData.Vnavg_V,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.8)' },
            },
          ]
        } else {
          // Full chart: show all phases + system average
          option.series = [
            {
              data: chartData.V1,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.9)' },
            },
            {
              data: chartData.V2,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.7)' },
            },
            {
              data: chartData.V3,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.5)' },
            },
            {
              data: chartData.Vnavg_V,
              type: 'line',
              smooth: true,
              showSymbol: false,
              lineStyle: { width: 2, color: 'rgba(255, 165, 0, 1)' },
            },
          ]
        }
      }
    }

    chartInstance.current.setOption(option)

    return () => {
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [chartData, isMiniChart, voltageMode])

  return (
    <section
      className="card rv"
      style={
        {
          '--d': '100ms',
          '--i': 0,
          padding: '1.25rem',
          cursor: 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s',
        } as any
      }
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = '0 12px 24px -8px rgba(0,0,0,0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'var(--shadow-card)'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.75rem',
        }}
      >
        <div
          style={{
            fontSize: '0.875rem',
            color: 'var(--muted)',
            fontWeight: 500,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: '1.75rem',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: 'var(--ink)',
            lineHeight: 1,
          }}
        >
          {value.toFixed(title === 'Power Factor' ? 3 : 1)}
          <span
            style={{
              fontSize: '0.875rem',
              fontWeight: 400,
              color: 'var(--muted)',
              marginLeft: '0.3rem',
            }}
          >
            {unit}
          </span>
        </div>
      </div>
      <div ref={chartRef} style={{ width: '100%', height: '60px' }} />
      <div
        style={{
          marginTop: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.25rem',
          fontSize: '0.625rem',
          color: 'var(--accent)',
          fontWeight: 500,
        }}
      >
        <Icon name="maximize" size={12} />
        <span>Click to expand</span>
      </div>
    </section>
  )
}

// ChartModal Component
function ChartModal({
  metric,
  data,
  currentValue,
  onClose,
  voltageMode,
  voltageModeProp,
  onVoltageModeChange,
}: {
  metric: string
  data: ChartData | ParameterChartData | null
  currentValue:
    | number
    | { avg: number; phase1: number; phase2: number; phase3: number }
    | { total: number; phase1: number; phase2: number; phase3: number }
    | {
        Psum_kW: number
        P1: number
        P2: number
        P3: number
        Qsum_kvar: number
        Q1: number
        Q2: number
        Q3: number
        Ssum_kVA: number
        S1: number
        S2: number
        S3: number
      }
  onClose: () => void
  voltageMode?: 'L-L' | 'L-N'
  voltageModeProp?: 'L-L' | 'L-N'
  onVoltageModeChange?: (mode: 'L-L' | 'L-N') => void
}) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)
  // Default voltage mode: use prop if provided, otherwise L-L for general voltage, L-N for voltage-ln
  const defaultVoltageMode: 'L-L' | 'L-N' =
    voltageModeProp || (metric === 'voltage-ln' ? 'L-N' : 'L-L')
  const [internalVoltageMode, setInternalVoltageMode] = useState<'L-L' | 'L-N'>(
    defaultVoltageMode,
  )
  // Derive isMultiSeries from metric - used in chart options
  const isMultiSeries =
    !['frequency', 'neutralCurrent', 'reactivePower', 'apparentPower'].includes(
      metric,
    ) &&
    metric !== 'voltage' &&
    metric !== 'voltage-ll' &&
    metric !== 'voltage-ln'

  // State for live data - handle different data types
  const [liveData, setLiveData] = useState<{
    P1?: number[]
    P2?: number[]
    P3?: number[]
    Psum_kW?: number[]
    I1?: number[]
    I2?: number[]
    I3?: number[]
    Iavg_A?: number[]
    Q1?: number[]
    Q2?: number[]
    Q3?: number[]
    Qsum_kvar?: number[]
    S1?: number[]
    S2?: number[]
    S3?: number[]
    Ssum_kVA?: number[]
    values?: number[]
    V12?: number[]
    V23?: number[]
    V31?: number[]
    Vlavg_V?: number[]
    V1?: number[]
    V2?: number[]
    V3?: number[]
    Vnavg_V?: number[]
  }>({} as any)

  // Initialize liveData based on incoming data
  useEffect(() => {
    if (!data) return

    if ('values' in data) {
      setLiveData({ values: data.values ? [...data.values] : [] })
    } else if ('P1' in data) {
      // Power data - map from array of objects
      setLiveData({
        P1: Array.isArray(data.P1) ? [...data.P1] : data.map((d: any) => d.P1).filter((v: any) => v != null),
        P2: Array.isArray(data.P2) ? [...data.P2] : data.map((d: any) => d.P2).filter((v: any) => v != null),
        P3: Array.isArray(data.P3) ? [...data.P3] : data.map((d: any) => d.P3).filter((v: any) => v != null),
        Psum_kW: Array.isArray(data.Psum_kW) ? [...data.Psum_kW] : data.map((d: any) => d.Psum_kW).filter((v: any) => v != null),
        Q1: Array.isArray(data.Q1) ? [...data.Q1] : data.map((d: any) => d.Q1).filter((v: any) => v != null),
        Q2: Array.isArray(data.Q2) ? [...data.Q2] : data.map((d: any) => d.Q2).filter((v: any) => v != null),
        Q3: Array.isArray(data.Q3) ? [...data.Q3] : data.map((d: any) => d.Q3).filter((v: any) => v != null),
        Qsum_kvar: Array.isArray(data.Qsum_kvar) ? [...data.Qsum_kvar] : data.map((d: any) => d.Qsum_kvar).filter((v: any) => v != null),
        S1: Array.isArray(data.S1) ? [...data.S1] : data.map((d: any) => d.S1).filter((v: any) => v != null),
        S2: Array.isArray(data.S2) ? [...data.S2] : data.map((d: any) => d.S2).filter((v: any) => v != null),
        S3: Array.isArray(data.S3) ? [...data.S3] : data.map((d: any) => d.S3).filter((v: any) => v != null),
        Ssum_kVA: Array.isArray(data.Ssum_kVA) ? [...data.Ssum_kVA] : data.map((d: any) => d.Ssum_kVA).filter((v: any) => v != null),
      })
    } else if ('V12' in data || 'V1' in data) {
      setLiveData({
        V12: Array.isArray(data.V12) ? [...data.V12] : data.map((d: any) => d.V12).filter((v: any) => v != null),
        V23: Array.isArray(data.V23) ? [...data.V23] : data.map((d: any) => d.V23).filter((v: any) => v != null),
        V31: Array.isArray(data.V31) ? [...data.V31] : data.map((d: any) => d.V31).filter((v: any) => v != null),
        Vlavg_V: Array.isArray(data.Vlavg_V) ? [...data.Vlavg_V] : data.map((d: any) => d.Vlavg_V).filter((v: any) => v != null),
        V1: Array.isArray(data.V1) ? [...data.V1] : data.map((d: any) => d.V1).filter((v: any) => v != null),
        V2: Array.isArray(data.V2) ? [...data.V2] : data.map((d: any) => d.V2).filter((v: any) => v != null),
        V3: Array.isArray(data.V3) ? [...data.V3] : data.map((d: any) => d.V3).filter((v: any) => v != null),
        Vnavg_V: Array.isArray(data.Vnavg_V) ? [...data.Vnavg_V] : data.map((d: any) => d.Vnavg_V).filter((v: any) => v != null),
      })
    } else if ('I1' in data || 'In' in data) {
      // Current data (3-phase + neutral)
      setLiveData({
        I1: Array.isArray(data.I1) ? [...data.I1] : data.map((d: any) => d.I1).filter((v: any) => v != null),
        I2: Array.isArray(data.I2) ? [...data.I2] : data.map((d: any) => d.I2).filter((v: any) => v != null),
        I3: Array.isArray(data.I3) ? [...data.I3] : data.map((d: any) => d.I3).filter((v: any) => v != null),
        Iavg_A: Array.isArray(data.Iavg_A) ? [...data.Iavg_A] : data.map((d: any) => d.Iavg_A).filter((v: any) => v != null),
        In: Array.isArray(data.In) ? [...data.In] : data.map((d: any) => d.In).filter((v: any) => v != null),
      })
    }
  }, [data])

  const metricConfig: Record<
    string,
    { title: string; unit: string; color: string[] }
  > = {
    voltage: { title: 'Voltage', unit: 'V', color: ['#667eea', '#764ba2'] },
    'voltage-ll': {
      title: 'Voltage L-L',
      unit: 'V',
      color: ['#ffa500', '#ff8c00'],
    },
    'voltage-ln': {
      title: 'Voltage L-N',
      unit: 'V',
      color: ['#ffa500', '#ff8c00'],
    },
    current: { title: 'Current', unit: 'A', color: ['#f093fb', '#f5576c'] },
    neutralCurrent: {
      title: 'Neutral Current',
      unit: 'A',
      color: ['#ff9a9e', '#fad0c4'],
    },
    power: { title: 'Active Power', unit: 'kW', color: ['#4facfe', '#00f2fe'] },
    reactivePower: {
      title: 'Reactive Power',
      unit: 'kvar',
      color: ['#a1c4fd', '#c2e9fb'],
    },
    apparentPower: {
      title: 'Apparent Power',
      unit: 'kVA',
      color: ['#d4edda', '#a8e6cf'],
    },
    frequency: {
      title: 'Frequency',
      unit: 'Hz',
      color: ['#43e97b', '#38f9d7'],
    },
    powerFactor: {
      title: 'Power Factor',
      unit: '',
      color: ['#fa709a', '#fee140'],
    },
    energy: {
      title: 'Energy Consumption',
      unit: 'kWh',
      color: ['#a8edea', '#fed6e3'],
    },
  }

  const config = metricConfig[metric]

  // Find current time index in the 24-hour timeline
  const getCurrentTimeIndex = () => {
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const minutesSinceStart = Math.floor(
      (now.getTime() - startOfDay.getTime()) / (5 * 60 * 1000),
    )
    return Math.min(minutesSinceStart, 287)
  }

  // Handle voltage mode change
  const handleVoltageModeChange = (mode: 'L-L' | 'L-N') => {
    setInternalVoltageMode(mode)
    if (onVoltageModeChange) {
      onVoltageModeChange(mode)
    }
  }

  // Initial setup effect - only runs when metric changes (not on data updates)
  useEffect(() => {
    if (!chartRef.current || !data) return

    // Dispose old chart when metric changes
    if (chartInstance.current) {
      chartInstance.current.dispose()
      chartInstance.current = null
    }

    chartInstance.current = echarts.init(chartRef.current)
    const chart = chartInstance.current

    // Initial chart configuration (without data)
    const initialOption: echarts.EChartsOption = {
      title: {
        text: `${config.title} - 24 Hours (00:00 - 23:59)`,
        left: 'center',
        top: 10,
        textStyle: {
          fontSize: 18,
          fontWeight: 600,
          color: 'var(--ink)',
        },
      },
      legend: isMultiSeries
        ? {
            top: 45,
            left: 'center',
            textStyle: { fontSize: 12 },
          }
        : undefined,
      toolbox: {
        feature: {
          dataZoom: {
            yAxisIndex: 'none',
            title: {
              zoom: 'Box Select Zoom',
              back: 'Reset Zoom',
            },
            iconStyle: {
              borderColor: '#4285f4',
            },
            emphasis: {
              iconStyle: {
                borderColor: '#1a73e8',
              },
            },
          },
          restore: {
            title: 'Restore',
            iconStyle: {
              borderColor: '#4285f4',
            },
            emphasis: {
              iconStyle: {
                borderColor: '#1a73e8',
              },
            },
          },
          saveAsImage: {
            title: 'Save as Image',
            name: `${config.title}_${new Date().toISOString().split('T')[0]}`,
            iconStyle: {
              borderColor: '#4285f4',
            },
            emphasis: {
              iconStyle: {
                borderColor: '#1a73e8',
              },
            },
          },
        },
        right: 20,
        top: 10,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e0e0e0',
        borderWidth: 1,
        textStyle: {
          color: '#333',
        },
        formatter: (params: any) => {
          if (!params || params.length === 0) return ''
          const time = new Date(data.timestamps[params[0].dataIndex])
          const currentIndex = getCurrentTimeIndex()
          const isCurrent = params[0].dataIndex === currentIndex

          let content = `<div style="padding: 8px;"><div style="font-weight: 600; margin-bottom: 8px; color: #333;">${time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}${isCurrent ? ' <span style="color: #4285f4;">(Now)</span>' : ''}</div>`

          params.forEach((param: any) => {
            if (!isNaN(param.value)) {
              content += `<div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
                <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${param.color};"></span>
                <span style="color: #666;">${param.seriesName}:</span>
                <strong style="color: #333;">${param.value.toFixed(metric === 'powerFactor' ? 3 : 2)} ${config.unit}</strong>
              </div>`
            }
          })

          content += '</div>'
          return content
        },
      },
      grid: {
        left: 60,
        right: 40,
        top: isMultiSeries ? 90 : 70,
        bottom: 60,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.timestamps.map((t) => {
          const time = new Date(t)
          return time.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        }),
        axisLine: {
          lineStyle: { color: '#e0e0e0' },
        },
        axisLabel: {
          color: '#666',
          fontSize: 11,
          interval: 35,
          formatter: (value: string) => value,
        },
        splitLine: {
          show: true,
          interval: 59,
          lineStyle: {
            color: '#f5f5f5',
            type: 'solid',
          },
        },
      },
      yAxis: {
        type: 'value',
        name: `${config.title} (${config.unit})`,
        nameTextStyle: {
          color: '#666',
          fontSize: 12,
        },
        axisLine: {
          lineStyle: { color: '#e0e0e0' },
        },
        axisLabel: {
          color: '#666',
          fontSize: 11,
          formatter: (value: number) =>
            value.toFixed(metric === 'powerFactor' ? 2 : 1),
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
          },
        },
      },
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
          minValueSpan: 35,
        },
        {
          type: 'slider',
          start: 0,
          end: 100,
          height: 30,
          bottom: 10,
          borderColor: '#e0e0e0',
          fillerColor: 'rgba(102, 126, 234, 0.2)',
          handleStyle: {
            color: config.color[0],
          },
          minValueSpan: 35,
        },
      ],
      series: [],
    }

    chart.setOption(initialOption)

    const handleResize = () => {
      chart.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metric, internalVoltageMode, data]) // eslint-disable-next-line react-hooks/exhaustive-deps

  // Data update effect - only updates series data and Y-axis range
  useEffect(() => {
    if (!chartInstance.current || !data || !chartInstance.current) return

    const chart = chartInstance.current
    const currentIndex = getCurrentTimeIndex()

    // Prepare series data based on metric type
    let seriesData: any[] = []
    let allValidValues: number[] = []

    // Use passed data param for single-phase metrics (frequency, neutral current, power factor)
    // or liveData for multi-phase metrics
    if ('values' in data && data.values) {
      // Single phase (frequency, neutral current, power factor)
      const values = (data as any).values as number[]
      allValidValues = values.filter((v: number) => !isNaN(v))
      seriesData = [
        {
          name: config.title,
          data: values,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(255, 165, 0, 0.8)' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 165, 0, 0.4)' },
                { offset: 1, color: 'rgba(255, 165, 0, 0.1)' },
              ],
            },
          },
        },
      ]
    } else if (
      (metric === 'voltage' ||
        metric === 'voltage-ll' ||
        metric === 'voltage-ln') &&
      liveData.V1
    ) {
      // Voltage data with mode selection
      const voltageData =
        internalVoltageMode === 'L-L'
          ? {
              L1: liveData.V12 || [],
              L2: liveData.V23 || [],
              L3: liveData.V31 || [],
              avg: liveData.Vlavg_V || [],
            }
          : {
              L1: liveData.V1 || [],
              L2: liveData.V2 || [],
              L3: liveData.V3 || [],
              avg: liveData.Vnavg_V || [],
            }

      allValidValues = [
        ...(voltageData.L1 || []).filter((v: number) => !isNaN(v)),
        ...(voltageData.L2 || []).filter((v: number) => !isNaN(v)),
        ...(voltageData.L3 || []).filter((v: number) => !isNaN(v)),
        ...(voltageData.avg || []).filter((v: number) => !isNaN(v)),
      ]

      seriesData = [
        {
          name: internalVoltageMode === 'L-L' ? 'L1-L2' : 'L1-N',
          data: voltageData.L1,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.9)' },
        },
        {
          name: internalVoltageMode === 'L-L' ? 'L2-L3' : 'L2-N',
          data: voltageData.L2,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.7)' },
        },
        {
          name: internalVoltageMode === 'L-L' ? 'L3-L1' : 'L3-N',
          data: voltageData.L3,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.5)' },
        },
        {
          name: 'System Avg',
          data: voltageData.avg,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(255, 165, 0, 1)' },
        },
      ]
    } else if (metric === 'neutralCurrent' && liveData.In) {
      // Neutral Current - single phase chart
      allValidValues = (liveData.In as number[]).filter(
        (v: number) => !isNaN(v),
      )
      seriesData = [
        {
          name: 'Neutral Current',
          data: liveData.In,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(255, 153, 153, 0.8)' },
        },
      ]
    } else if (metric === 'reactivePower' && liveData.Qsum_kvar) {
      // Reactive Power - show phases and system
      allValidValues = [
        ...(liveData.Q1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Q2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Q3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Qsum_kvar?.filter((v: number) => !isNaN(v)) || []),
      ]
      seriesData = [
        {
          name: 'Q1',
          data: liveData.Q1 || [],
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(161, 196, 253, 0.9)' },
        },
        {
          name: 'Q2',
          data: liveData.Q2 || [],
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(161, 196, 253, 0.7)' },
        },
        {
          name: 'Q3',
          data: liveData.Q3 || [],
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(161, 196, 253, 0.5)' },
        },
        {
          name: 'Qsum kvar',
          data: liveData.Qsum_kvar,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(161, 196, 253, 1)' },
        },
      ]
    } else if (metric === 'apparentPower' && liveData.Ssum_kVA) {
      // Apparent Power - show phases and system
      allValidValues = [
        ...(liveData.S1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.S2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.S3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Ssum_kVA?.filter((v: number) => !isNaN(v)) || []),
      ]
      seriesData = [
        {
          name: 'S1',
          data: liveData.S1 || [],
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(212, 237, 204, 0.9)' },
        },
        {
          name: 'S2',
          data: liveData.S2 || [],
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(212, 237, 204, 0.7)' },
        },
        {
          name: 'S3',
          data: liveData.S3 || [],
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(212, 237, 204, 0.5)' },
        },
        {
          name: 'Ssum kVA',
          data: liveData.Ssum_kVA,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(212, 237, 204, 1)' },
        },
      ]
    } else if (liveData.P1 && liveData.Psum_kW) {
      // 3-phase data with system values (power, reactive, apparent)
      allValidValues = [
        ...(liveData.P1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Psum_kW?.filter((v: number) => !isNaN(v)) || []),
      ]

      seriesData = [
        {
          name: 'P1',
          data: liveData.P1,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(79, 173, 254, 0.9)' },
        },
        {
          name: 'P2',
          data: liveData.P2,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(79, 173, 254, 0.7)' },
        },
        {
          name: 'P3',
          data: liveData.P3,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(79, 173, 254, 0.5)' },
        },
        {
          name: 'Psum kW',
          data: liveData.Psum_kW,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(79, 173, 254, 1)' },
        },
      ]
    } else if (metric === 'current' && liveData.Iavg_A) {
      // 3-phase current data with system values
      allValidValues = [
        ...(liveData.I1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.I2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.I3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Iavg_A?.filter((v: number) => !isNaN(v)) || []),
      ]

      seriesData = [
        {
          name: 'I1',
          data: liveData.I1,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(240, 147, 251, 0.9)' },
        },
        {
          name: 'I2',
          data: liveData.I2,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(240, 147, 251, 0.7)' },
        },
        {
          name: 'I3',
          data: liveData.I3,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(240, 147, 251, 0.5)' },
        },
        {
          name: 'Iavg A',
          data: liveData.Iavg_A,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 3, color: 'rgba(240, 147, 251, 1)' },
        },
      ]
    }

    if (allValidValues.length === 0) return

    // Calculate Y-axis range
    const dataMin = allValidValues.length > 0 ? Math.min(...allValidValues) : 0
    const dataMax =
      allValidValues.length > 0 ? Math.max(...allValidValues) : 100
    const range = dataMax - dataMin
    const padding = range * 0.1

    // Get current value for mark point
    let markPointValue = 0

    // Update chart
    chart.setOption(
      {
        legend:
          seriesData.length > 1
            ? {
                top: 45,
                left: 'center',
                data: seriesData.map((s: any) => s.name),
                textStyle: { fontSize: 12 },
              }
            : undefined,
        yAxis: {
          min: dataMin - padding,
          max: dataMax + padding,
        },
        series: seriesData.map((s: any, idx: number) => ({
          ...s,
          // Add markPoint to the last series (System Avg) for multi-phase, or first for single-phase
          markPoint: (
            seriesData.length > 1 ? idx === seriesData.length - 1 : idx === 0
          )
            ? {
                symbol: 'circle',
                symbolSize: 12,
                itemStyle: {
                  color: 'rgba(255, 165, 0, 0.8)',
                  borderColor: '#fff',
                  borderWidth: 2,
                  shadowBlur: 8,
                  shadowColor: 'rgba(255, 165, 0, 0.5)',
                },
                label: {
                  show: true,
                  position: 'top',
                  distance: 10,
                  formatter: () => {
                    const time = new Date(data.timestamps[currentIndex])
                    return `Now (${time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}): ${markPointValue.toFixed(metric === 'powerFactor' ? 3 : 2)} ${config.unit}`
                  },
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'rgba(255, 165, 0, 0.8)',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  padding: [4, 8],
                  borderRadius: 4,
                  borderColor: 'rgba(255, 165, 0, 0.8)',
                  borderWidth: 1,
                },
                data: [
                  {
                    coord: [currentIndex, markPointValue],
                    value: markPointValue,
                  },
                ],
                animation: true,
                animationDuration: 500,
                animationEasing: 'elasticOut',
              }
            : undefined,
          markLine:
            idx === 0
              ? {
                  silent: true,
                  symbol: 'none',
                  lineStyle: {
                    color: 'rgba(255, 165, 0, 0.3)',
                    type: 'solid',
                    width: 2,
                  },
                  label: { show: false },
                  data: [{ xAxis: currentIndex }],
                }
              : undefined,
        })),
      },
      { notMerge: false, lazyUpdate: true },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveData, currentValue, internalVoltageMode, data, metric, config])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose()
        chartInstance.current = null
      }
    }
  }, [])

  // Calculate statistics based on data type - use system values only
  const calculateStats = () => {
    let systemValues: number[] = []
    let currentVal = 0

    if (liveData.values) {
      // Single phase (frequency or neutral current) - no system, use values directly
      systemValues = liveData.values.filter((v: number) => !isNaN(v))
      currentVal = typeof currentValue === 'number' ? currentValue : 0
    } else if (metric === 'current' && liveData.Iavg_A) {
      // Current - use Iavg_A
      systemValues = liveData.Iavg_A.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Iavg_A' in currentValue) {
        currentVal = (currentValue as any).Iavg_A
      }
    } else if (metric === 'reactivePower' && liveData.Qsum_kvar) {
      // Reactive Power - use Qsum_kvar
      systemValues = liveData.Qsum_kvar.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Qsum_kvar' in currentValue) {
        currentVal = currentValue.Qsum_kvar
      }
    } else if (metric === 'apparentPower' && liveData.Ssum_kVA) {
      // Apparent Power - use Ssum_kVA
      systemValues = liveData.Ssum_kVA.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Ssum_kVA' in currentValue) {
        currentVal = currentValue.Ssum_kVA
      }
    } else if (liveData.P1 && liveData.Psum_kW) {
      // 3-phase power data with system - use ONLY system values
      systemValues = liveData.Psum_kW.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Psum_kW' in currentValue) {
        currentVal = currentValue.Psum_kW
      } else if (typeof currentValue === 'object' && 'avg' in currentValue) {
        currentVal = currentValue.avg
      }
    } else if (liveData.I1 && liveData.Iavg_A) {
      // 3-phase current data with system - use ONLY system values
      systemValues = liveData.Iavg_A.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Iavg_A' in currentValue) {
        currentVal = (currentValue as any).Iavg_A
      }
    } else if (liveData.V1) {
      // Voltage data - use ONLY system average
      const systemData =
        internalVoltageMode === 'L-L'
          ? liveData.Vlavg_V?.filter((v: number) => !isNaN(v)) || []
          : liveData.Vnavg_V?.filter((v: number) => !isNaN(v)) || []
      systemValues = systemData
      currentVal =
        typeof currentValue === 'object' && 'Vlavg_V' in currentValue
          ? (currentValue as any).Vlavg_V
          : 0
    }

    return {
      current: currentVal,
      avg:
        systemValues.length > 0
          ? systemValues.reduce((a, b) => a + b, 0) / systemValues.length
          : 0,
      max: systemValues.length > 0 ? Math.max(...systemValues) : 0,
      min: systemValues.length > 0 ? Math.min(...systemValues) : 0,
      hasData: systemValues.length > 0,
    }
  }

  const stats = calculateStats()

  // Internal voltage mode handler for ChartModal
  const handleInternalVoltageModeChange = (mode: 'L-L' | 'L-N') => {
    setInternalVoltageMode(mode)
    if (onVoltageModeChange) {
      onVoltageModeChange(mode)
    }
  }

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={`${config.title} Analysis`}
      sub="24-hour timeline (00:00 - 23:59) • 5-minute intervals • Updates in real-time"
      width={1200}
      footer={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            width: '100%',
          }}
        >
          <div
            style={{
              flex: 1,
              fontSize: '0.875rem',
              color: 'var(--muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#4285f4',
                animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              }}
            />
            <span>
              💡 Tip: Use mouse wheel to zoom, drag to pan • Timeline shows full
              24 hours from 00:00
            </span>
          </div>
          <button type="button" className="btn soft" onClick={onClose}>
            Close
          </button>
        </div>
      }
    >
      {/* Voltage Mode Selector - only show for 'voltage' metric, not for pre-selected 'voltage-ll'/'voltage-ln' */}
      {metric === 'voltage' && (
        <div className="voltage-mode-selector">
          <button
            type="button"
            className={`btn ${internalVoltageMode === 'L-L' ? 'solid' : 'soft'}`}
            onClick={() => handleInternalVoltageModeChange('L-L')}
            style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
          >
            Line-to-Line (L-L)
          </button>
          <button
            type="button"
            className={`btn ${internalVoltageMode === 'L-N' ? 'solid' : 'soft'}`}
            onClick={() => handleInternalVoltageModeChange('L-N')}
            style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
          >
            Line-to-Neutral (L-N)
          </button>
        </div>
      )}

      <div ref={chartRef} style={{ width: '100%', height: '500px' }} />

      <div className="stats-grid">
        <div
          style={{
            padding: '1rem',
            background: 'var(--soft)',
            borderRadius: '12px',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--muted)',
              marginBottom: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: '#4285f4',
                animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
              }}
            />
            Current{' '}
            {metric === 'energy'
              ? 'Total'
              : metric !== 'frequency'
                ? 'System'
                : ''}
          </div>
          <div
            style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--ink)' }}
          >
            {stats.current.toFixed(metric === 'powerFactor' ? 3 : 2)}{' '}
            <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
              {config.unit}
            </span>
          </div>
        </div>
        <div
          style={{
            padding: '1rem',
            background: 'var(--soft)',
            borderRadius: '12px',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--muted)',
              marginBottom: '0.5rem',
            }}
          >
            {metric === 'energy' ? 'Avg Total' : 'System Avg'} (Today)
          </div>
          <div
            style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--ink)' }}
          >
            {stats.hasData
              ? stats.avg.toFixed(metric === 'powerFactor' ? 3 : 2)
              : '-'}{' '}
            <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
              {config.unit}
            </span>
          </div>
        </div>
        <div
          style={{
            padding: '1rem',
            background: 'var(--soft)',
            borderRadius: '12px',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--muted)',
              marginBottom: '0.5rem',
            }}
          >
            {metric === 'energy' ? 'Max Total' : 'System Max'} (Today)
          </div>
          <div
            style={{
              fontSize: '1.5rem',
              fontWeight: 600,
              color: 'var(--green)',
            }}
          >
            {stats.hasData
              ? stats.max.toFixed(metric === 'powerFactor' ? 3 : 2)
              : '-'}{' '}
            <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
              {config.unit}
            </span>
          </div>
        </div>
        <div
          style={{
            padding: '1rem',
            background: 'var(--soft)',
            borderRadius: '12px',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--muted)',
              marginBottom: '0.5rem',
            }}
          >
            {metric === 'energy' ? 'Min Total' : 'System Min'} (Today)
          </div>
          <div
            style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--red)' }}
          >
            {stats.hasData
              ? stats.min.toFixed(metric === 'powerFactor' ? 3 : 2)
              : '-'}{' '}
            <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
              {config.unit}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
