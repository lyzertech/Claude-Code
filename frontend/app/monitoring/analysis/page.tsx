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
  P1?: number[]       // Power Phase 1
  P2?: number[]       // Power Phase 2
  P3?: number[]       // Power Phase 3
  Psum_kW?: number[]  // Total Active Power (system)
  // 3-phase Current data
  I1?: number[]       // Current Phase 1
  I2?: number[]       // Current Phase 2
  I3?: number[]       // Current Phase 3
  Iavg_A?: number[]   // Total Current (system)
  // 3-phase Reactive Power data
  Q1?: number[]       // Reactive Power Phase 1
  Q2?: number[]       // Reactive Power Phase 2
  Q3?: number[]       // Reactive Power Phase 3
  Qsum_kvar?: number[] // Total Reactive Power (system)
  // 3-phase Apparent Power data
  S1?: number[]       // Apparent Power Phase 1
  S2?: number[]       // Apparent Power Phase 2
  S3?: number[]       // Apparent Power Phase 3
  Ssum_kVA?: number[] // Total Apparent Power (system)
  // Voltage data - Line-to-Line
  V12?: number[]      // L1-L2
  V23?: number[]      // L2-L3
  V31?: number[]      // L3-L1
  Vlavg_V?: number[]  // System average for L-L
  // Voltage data - Line-to-Neutral
  V1?: number[]       // L1-N
  V2?: number[]       // L2-N
  V3?: number[]       // L3-N
  Vnavg_V?: number[]  // System average for L-N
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
function buildDeviceTree(facilities: Facility[], devicesByFacility: Record<string, Device[]>): TreeNode[] {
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
        deviceId: device.id
      }))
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
      createdAt: f.created_at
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
      createdAt: d.created_at
    }))
  }
  return []
}

export default function Analysis() {
  const [activeTab, setActiveTab] = useState('realtime')
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null)
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [selectedMetricLl, setSelectedMetricLl] = useState<string | null>(null)
  const [selectedMetricLn, setSelectedMetricLn] = useState<string | null>(null)
  const [dataInterval, setDataInterval] = useState(15) // Minutes between data points

  // Device tree state from API
  const [deviceTree, setDeviceTree] = useState<TreeNode[]>([]);
  const [loadingTree, setLoadingTree] = useState(true);

  // Fetch data from API and build device tree
  useEffect(() => {
    const loadData = async () => {
      setLoadingTree(true);
      try {
        const [facilities, devices] = await Promise.all([
          fetchFacilities(),
          fetchDevices()
        ]);

        // Group devices by facility ID
        const devicesByFacility: Record<string, Device[]> = {};
        devices.forEach(device => {
          if (!devicesByFacility[device.facilityId]) {
            devicesByFacility[device.facilityId] = [];
          }
          devicesByFacility[device.facilityId].push(device);
        });

        // Build tree structure
        const tree = buildDeviceTree(facilities, devicesByFacility);
        setDeviceTree(tree);

        // Auto-expand first facility by default
        if (tree.length > 0) {
          setExpandedNodes([tree[0].id]);
        }
      } catch (error) {
        console.error('Failed to load device tree:', error);
      } finally {
        setLoadingTree(false);
      }
    };

    loadData();
  }, []);

  // Generate 24 hours dummy data for 3-phase with independent system value
  const generateThreePhaseData = (baseValue: number, variance: number, now: Date, interval: number = 5): ParameterChartData => {
    const timestamps: string[] = []
    const P1: number[] = []
    const P2: number[] = []
    const P3: number[] = []
    const Psum_kW: number[] = []
    const I1: number[] = []
    const I2: number[] = []
    const I3: number[] = []
    const Iavg_A: number[] = []
    const Q1: number[] = []
    const Q2: number[] = []
    const Q3: number[] = []
    const Qsum_kvar: number[] = []
    const S1: number[] = []
    const S2: number[] = []
    const S3: number[] = []
    const Ssum_kVA: number[] = []

    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)

    const pointsPerDay = Math.floor(1440 / interval) // 1440 minutes per day

    for (let i = 0; i < pointsPerDay; i++) {
      const time = new Date(startOfDay.getTime() + i * interval * 60 * 1000)
      timestamps.push(time.toISOString())

      if (time <= now) {
        const hour = time.getHours()
        let multiplier = 1

        if (hour >= 8 && hour <= 17) {
          multiplier = 1.2 + Math.random() * 0.3
        } else if (hour >= 18 && hour <= 22) {
          multiplier = 0.9 + Math.random() * 0.2
        } else {
          multiplier = 0.5 + Math.random() * 0.2
        }

        // Generate independent values for each phase
        const p1 = baseValue * multiplier + (Math.random() - 0.5) * variance
        const p2 = baseValue * multiplier * 0.98 + (Math.random() - 0.5) * variance
        const p3 = baseValue * multiplier * 1.02 + (Math.random() - 0.5) * variance

        // Current is related to power: I = P / V (assuming ~220V line-to-neutral)
        const voltage = 220
        const i1 = Math.abs(p1) / voltage
        const i2 = Math.abs(p2) / voltage
        const i3 = Math.abs(p3) / voltage
        const iAvg = (i1 + i2 + i3) / 3

        // Power factor for reactive/apparent power calculation
        const pf1 = 0.97 + Math.random() * 0.03
        const pf2 = 0.96 + Math.random() * 0.03
        const pf3 = 0.98 + Math.random() * 0.03

        // Reactive Power: Q = P * tan(arccos(PF))
        const q1 = Math.abs(p1) * Math.tan(Math.acos(pf1))
        const q2 = Math.abs(p2) * Math.tan(Math.acos(pf2))
        const q3 = Math.abs(p3) * Math.tan(Math.acos(pf3))
        const qSum = q1 + q2 + q3

        // Apparent Power: S = P / PF
        const s1 = Math.abs(p1) / pf1
        const s2 = Math.abs(p2) / pf2
        const s3 = Math.abs(p3) / pf3
        const sSum = s1 + s2 + s3

        P1.push(p1)
        P2.push(p2)
        P3.push(p3)

        // Total Active Power (system) is independent (not calculated from phases)
        // In real implementation, this comes from separate measurement
        Psum_kW.push(baseValue * multiplier + (Math.random() - 0.5) * variance * 0.8)

        // Current data
        I1.push(i1)
        I2.push(i2)
        I3.push(i3)
        Iavg_A.push(iAvg)

        Q1.push(q1)
        Q2.push(q2)
        Q3.push(q3)
        Qsum_kvar.push(qSum)

        S1.push(s1)
        S2.push(s2)
        S3.push(s3)
        Ssum_kVA.push(sSum)
      } else {
        P1.push(NaN)
        P2.push(NaN)
        P3.push(NaN)
        Psum_kW.push(NaN)
        I1.push(NaN)
        I2.push(NaN)
        I3.push(NaN)
        Iavg_A.push(NaN)
        Q1.push(NaN)
        Q2.push(NaN)
        Q3.push(NaN)
        Qsum_kvar.push(NaN)
        S1.push(NaN)
        S2.push(NaN)
        S3.push(NaN)
        Ssum_kVA.push(NaN)
      }
    }

    return { timestamps, P1, P2, P3, Psum_kW, Q1, Q2, Q3, Qsum_kvar, S1, S2, S3, Ssum_kVA, I1, I2, I3, Iavg_A }
  }

  // Generate voltage data with independent system average (not calculated from phases)
  const generateVoltageData = (now: Date, interval: number = 5): ParameterChartData => {
    const timestamps: string[] = []
    const V12: number[] = []
    const V23: number[] = []
    const V31: number[] = []
    const Vlavg_V: number[] = []
    const V1: number[] = []
    const V2: number[] = []
    const V3: number[] = []
    const Vnavg_V: number[] = []

    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)

    const pointsPerDay = Math.floor(1440 / interval)

    for (let i = 0; i < pointsPerDay; i++) {
      const time = new Date(startOfDay.getTime() + i * interval * 60 * 1000)
      timestamps.push(time.toISOString())

      if (time <= now) {
        const hour = time.getHours()

        // Voltage is very stable, only small variations
        let variationFactor = 1.0

        // Slight voltage drop during peak hours (morning and evening)
        if (hour >= 7 && hour <= 9) {
          variationFactor = 0.97 + Math.random() * 0.02 // 97-99%
        } else if (hour >= 17 && hour <= 20) {
          variationFactor = 0.96 + Math.random() * 0.02 // 96-98%
        } else {
          variationFactor = 0.98 + Math.random() * 0.02 // 98-100%
        }

        // Line-to-Neutral (stable around 220V, range 215-230V)
        const baseVoltage = 220
        const ln1 = baseVoltage * variationFactor + (Math.random() - 0.5) * 3
        const ln2 = baseVoltage * variationFactor * 0.995 + (Math.random() - 0.5) * 3
        const ln3 = baseVoltage * variationFactor * 1.005 + (Math.random() - 0.5) * 3

        const ln1Safe = Math.max(ln1, 210)
        const ln2Safe = Math.max(ln2, 210)
        const ln3Safe = Math.max(ln3, 210)

        V1.push(ln1Safe)
        V2.push(ln2Safe)
        V3.push(ln3Safe)

        // System average L-N is independent (not calculated from phases)
        // In real implementation, this comes from separate measurement
        Vnavg_V.push(Math.max(baseVoltage * variationFactor + (Math.random() - 0.5) * 2.5, 210))

        // Line-to-Line (√3 times L-N, stable around 380V, range 370-395V)
        const ll1 = Math.max(ln1 * 1.732, 365)
        const ll2 = Math.max(ln2 * 1.732, 365)
        const ll3 = Math.max(ln3 * 1.732, 365)

        V12.push(ll1)
        V23.push(ll2)
        V31.push(ll3)

        // System average L-L is independent (not calculated from phases)
        Vlavg_V.push(Math.max(baseVoltage * 1.732 * variationFactor + (Math.random() - 0.5) * 4, 365))
      } else {
        V12.push(NaN)
        V23.push(NaN)
        V31.push(NaN)
        Vlavg_V.push(NaN)
        V1.push(NaN)
        V2.push(NaN)
        V3.push(NaN)
        Vnavg_V.push(NaN)
      }
    }

    return { timestamps, V12, V23, V31, Vlavg_V, V1, V2, V3, Vnavg_V }
  }

  const [chartData, setChartData] = useState<{
    voltage: ParameterChartData
    current: ParameterChartData
    power: ParameterChartData
    frequency: ChartData
    powerFactor: ChartData
    reactivePower: ParameterChartData
    apparentPower: ParameterChartData
  } | null>(null)

  // Initialize / Regenerate chart data
  useEffect(() => {
    const now = new Date
    const interval = dataInterval

    // Generate frequency data (single value, not 3-phase)
    const timestamps: string[] = []
    const freqValues: number[] = []
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)

    const pointsPerDay = Math.floor(1440 / interval)

    for (let i = 0; i < pointsPerDay; i++) {
      const time = new Date(startOfDay.getTime() + i * interval * 60 * 1000)
      timestamps.push(time.toISOString())
      if (time <= now) {
        freqValues.push(50 + (Math.random() - 0.5) * 0.1)
      } else {
        freqValues.push(NaN)
      }
    }

    // Generate Power Factor data (single channel, like frequency)
    const pfValues: number[] = []
    for (let i = 0; i < pointsPerDay; i++) {
      const time = new Date(startOfDay.getTime() + i * interval * 60 * 1000)
      if (time <= now) {
        pfValues.push(0.97 + (Math.random() - 0.5) * 0.03)
      } else {
        pfValues.push(NaN)
      }
    }

    setChartData({
      voltage: generateVoltageData(now, interval),
      current: generateThreePhaseData(45, 5, now, interval),
      power: generateThreePhaseData(9.9, 2, now, interval),
      frequency: { timestamps, values: freqValues },
      powerFactor: { timestamps, values: pfValues },
      reactivePower: generateThreePhaseData(1.5, 0.3, now, interval),
      apparentPower: generateThreePhaseData(10.1, 0.3, now, interval)
    })
  }, [dataInterval])

  // Current real-time values (averaged from 3-phase for display)
  const [realtimeData, setRealtimeData] = useState({
    Vnavg_V: 220.5, V1: 220.3, V2: 219.8, V3: 221.2, In: 0.1,  // L-N Voltage
    Vlavg_V: 380.5, V12: 380.3, V23: 379.8, V31: 381.2,         // L-L Voltage
    Iavg_A: 45.3, I1: 45.1, I2: 44.8, I3: 46.0,                 // Current
    Psum_kW: 9.98, P1: 9.95, P2: 9.87, P3: 10.12,               // Power
    Qsum_kvar: 1.5, Q1: 0.5, Q2: 0.4, Q3: 0.6,                  // Reactive Power
    Ssum_kVA: 10.1, S1: 10.0, S2: 10.2, S3: 10.3,              // Apparent Power
    Freq_Hz: 50.02,                                               // Frequency
    PF: 0.98, PF1: 0.981, PF2: 0.976, PF3: 0.983,               // Power Factor
    status: 'normal'
  })

  // Simulate real-time updates
  useEffect(() => {
    if (activeTab !== 'realtime') return

    const interval = setInterval(() => {
      setRealtimeData(prev => {
        // Generate L-N (Line-to-Neutral) voltage values: Vnavg_V, V1, V2, V3
        const lnBase = 220
        const lnVariation = 2.5
        const ln1 = lnBase + (Math.random() - 0.5) * lnVariation
        const ln2 = lnBase * 0.995 + (Math.random() - 0.5) * lnVariation
        const ln3 = lnBase * 1.005 + (Math.random() - 0.5) * lnVariation
        const lnMin = 210
        const voltageLN1 = Math.max(ln1, lnMin)
        const voltageLN2 = Math.max(ln2, lnMin)
        const voltageLN3 = Math.max(ln3, lnMin)

        // Generate L-L (Line-to-Line) voltage values: Vlavg_V, V12, V23, V31
        const llBase = 380
        const llVariation = 4
        const ll1 = llBase + (Math.random() - 0.5) * llVariation
        const ll2 = llBase * 0.995 + (Math.random() - 0.5) * llVariation
        const ll3 = llBase * 1.005 + (Math.random() - 0.5) * llVariation
        const llMin = 365
        const voltageLL1 = Math.max(ll1, llMin)
        const voltageLL2 = Math.max(ll2, llMin)
        const voltageLL3 = Math.max(ll3, llMin)

        // Generate 3-phase current
        const i1 = 45 + (Math.random() - 0.5) * 5
        const i2 = 44.1 + (Math.random() - 0.5) * 5
        const i3 = 45.9 + (Math.random() - 0.5) * 5

        // Generate 3-phase power
        const p1 = 9.9 + (Math.random() - 0.5) * 2
        const p2 = 9.65 + (Math.random() - 0.5) * 2
        const p3 = 10.08 + (Math.random() - 0.5) * 2

        // Generate 3-phase power factor
        const pf1 = 0.97 + Math.random() * 0.03
        const pf2 = 0.96 + Math.random() * 0.03
        const pf3 = 0.98 + Math.random() * 0.03

        // Generate 3-phase reactive power (Q = P * tan(arccos(PF)))
        const q1 = Math.abs(p1) * Math.tan(Math.acos(pf1))
        const q2 = Math.abs(p2) * Math.tan(Math.acos(pf2))
        const q3 = Math.abs(p3) * Math.tan(Math.acos(pf3))
        const qSum = q1 + q2 + q3

        // Generate 3-phase apparent power (S = P / PF)
        const s1 = Math.abs(p1) / pf1
        const s2 = Math.abs(p2) / pf2
        const s3 = Math.abs(p3) / pf3
        const sSum = s1 + s2 + s3

        // Generate neutral current (sqrt of sum of squares for balanced load)
        const inNeutral = Math.sqrt(i1*i1 + i2*i2 + i3*i3) * 0.1

        return {
          Vnavg_V: (voltageLN1 + voltageLN2 + voltageLN3) / 3, V1: voltageLN1, V2: voltageLN2, V3: voltageLN3, In: inNeutral,
          Vlavg_V: (voltageLL1 + voltageLL2 + voltageLL3) / 3, V12: voltageLL1, V23: voltageLL2, V31: voltageLL3,
          Iavg_A: (i1 + i2 + i3) / 3, I1: i1, I2: i2, I3: i3,
          Psum_kW: (p1 + p2 + p3) / 3, P1: p1, P2: p2, P3: p3,
          Qsum_kvar: qSum, Q1: q1, Q2: q2, Q3: q3,
          Ssum_kVA: sSum, S1: s1, S2: s2, S3: s3,
          Freq_Hz: 50 + (Math.random() - 0.5) * 0.1,
          PF: (pf1 + pf2 + pf3) / 3, PF1: pf1, PF2: pf2, PF3: pf3,
          status: Math.random() > 0.95 ? 'warning' : 'normal'
        }
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [activeTab])

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev =>
      prev.includes(nodeId)
        ? prev.filter(id => id !== nodeId)
        : [...prev, nodeId]
    )
  }

  const renderTreeNode = (node: TreeNode, level: number = 0) => {
    const isExpanded = expandedNodes.includes(node.id)
    const isSelected = node.deviceId === selectedDevice
    const isFacility = node.type === 'facility'

    return (
      <div key={node.id} style={{
        position: 'relative',
        marginBottom: isFacility ? '0.375rem' : '0.0625rem'
      }}>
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
                cursor: 'pointer'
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
                  flexShrink: 0
                }}
              />
              <span style={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                lineHeight: '1.4'
              }}>
                {node.name}
              </span>
              {node.children && (
                <span style={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  padding: '0.125rem 0.5rem',
                  borderRadius: '4px',
                  background: isExpanded ? 'var(--accent-soft)' : 'var(--soft-2)',
                  color: isExpanded ? 'var(--accent)' : 'var(--muted)',
                  flexShrink: 0
                }}>
                  {node.children.length}
                </span>
              )}
            </button>

            {/* Device List with connecting lines */}
            {node.children && isExpanded && (
              <div style={{
                marginTop: '0.375rem',
                marginLeft: '1rem',
                paddingLeft: '1rem',
                borderLeft: '2px solid var(--border)',
                position: 'relative'
              }}>
                {node.children.map((child, index) => (
                  <div key={child.id} style={{ position: 'relative' }}>
                    {/* Horizontal connecting line */}
                    <div style={{
                      position: 'absolute',
                      left: '-1rem',
                      top: '1rem',
                      width: '0.75rem',
                      height: '2px',
                      background: 'var(--border)',
                    }} />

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
              marginBottom: '0.125rem'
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
            <div style={{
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
              flexShrink: 0
            }}>
              <Icon name="gear" size={12} style={{ color: isSelected ? '#fff' : 'var(--muted)' }} />
            </div>
            <span style={{
              flex: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: '1.4'
            }}>
              {node.name}
            </span>
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: isSelected ? 'var(--accent)' : 'var(--green)',
              boxShadow: isSelected ? '0 0 0 2px var(--accent-soft)' : '0 0 0 2px rgba(34, 197, 94, 0.2)',
              animation: isSelected ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none',
              flexShrink: 0
            }} />
          </button>
        )}
      </div>
    )
  }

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
        <div className="analysis-layout">
          {/* Sidebar - Device Tree */}
          <aside className="card rv analysis-sidebar" style={{ '--d': '60ms', '--i': 0 } as any}>
            <div style={{ padding: '0.75rem 0.5rem 0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.625rem' }}>
                <Icon name="database" size={16} style={{ color: 'var(--accent)' }} />
                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--ink)' }}>Devices</h3>
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--muted)', marginBottom: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <div style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: 'var(--green)',
                  animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                }} />
                <span>Live Monitoring</span>
              </div>
            </div>
            <div className="device-tree-scroll" style={{ padding: '0 0.5rem' }}>
              {loadingTree ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--muted)' }}>
                  Loading device tree...
                </div>
              ) : deviceTree.length === 0 ? (
                <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--muted)' }}>
                  No facilities found
                </div>
              ) : (
                deviceTree.map(node => renderTreeNode(node))
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="analysis-main">
            {/* Status Bar - compact without padding */}
            <section className="card rv" style={{ '--d': '80ms', '--i': 0 } as any}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '0.5rem 0.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'grid',
                    placeItems: 'center'
                  }}>
                    <Icon name="bolt" size={20} style={{ color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--ink)' }}>
                      {deviceTree
                        .flatMap(f => f.children || [])
                        .find(d => d.deviceId === selectedDevice)?.name || 'Select Device'}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <span>Last update: 2s ago</span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span className={`status ${realtimeData.status === 'normal' ? 'green' : 'amber'}`}>
                    {realtimeData.status === 'normal' ? 'Normal Operation' : 'Warning'}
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
                      cursor: 'pointer'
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

            {/* Metrics Grid */}
            {chartData && (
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
      {selectedMetric && chartData && chartData[selectedMetric as keyof typeof chartData] && (
        <ChartModal
          metric={selectedMetric}
          data={chartData[selectedMetric as keyof typeof chartData]}
          currentValue={realtimeData[selectedMetric as keyof typeof realtimeData] as any}
          onClose={() => setSelectedMetric(null)}
        />
      )}
      {selectedMetricLl && chartData && (
        <ChartModal
          metric={selectedMetricLl}
          data={chartData.voltage}
          currentValue={realtimeData.Vlavg_V}
          onClose={() => setSelectedMetricLl(null)}
          voltageMode="L-L"
          voltageModeProp="L-L"
        />
      )}
      {selectedMetricLn && chartData && (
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
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Energy analysis content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'accumulative' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Accumulative</h2>
            <p className="card-sub">Cumulative energy consumption over time</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Accumulative data will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'heatmap' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Heatmap</h2>
            <p className="card-sub">Visualize consumption patterns by time and location</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Heatmap visualization will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'schedule' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Schedule</h2>
            <p className="card-sub">Scheduled billing and reporting periods</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="calendar" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Schedule content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'energy-flow' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Energy Flow</h2>
            <p className="card-sub">Track energy flow and distribution</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Energy flow visualization will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'load-duration' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Load Duration Curve</h2>
            <p className="card-sub">Analyze load distribution patterns</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Load duration curve will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'annotations' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Annotations</h2>
            <p className="card-sub">Notes and comments on energy data</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="info" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Annotations content will appear here</p>
          </div>
        </section>
      )}

      {activeTab === 'demand' && (
        <section className="card" style={{ '--d': '60ms' } as any}>
          <div className="section-head rv" style={{ '--i': 0 } as any}>
            <h2 className="card-title">Demand</h2>
            <p className="card-sub">Peak demand analysis and forecasting</p>
          </div>
          <div className="rv" style={{ '--i': 1, padding: '2rem', textAlign: 'center' } as any}>
            <Icon name="chart" size={64} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-2)' }}>Demand analysis content will appear here</p>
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
  isMiniChart = false
}: {
  title: string
  value: number
  unit: string
  icon: string
  gradient: string
  range: string
  chartData: ChartData | ParameterChartData
  onClick: () => void
  is3Phase?: boolean
  voltageMode?: 'L-L' | 'L-N'
  isMiniChart?: boolean
}) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current)
    }

    let allValues: number[] = []

    // Extract values based on data type
    if (!chartData) return

    if ('values' in chartData) {
      // Single phase (frequency)
      allValues = chartData.values?.filter(v => !isNaN(v)) || []
    } else if ('P1' in chartData) {
      // 3-phase data with system
      allValues = [
        ...(chartData.P1?.filter(v => !isNaN(v)) || []),
        ...(chartData.P2?.filter(v => !isNaN(v)) || []),
        ...(chartData.P3?.filter(v => !isNaN(v)) || [])
      ]
      if (chartData.Psum_kW) {
        allValues = [...allValues, ...(chartData.Psum_kW?.filter(v => !isNaN(v)) || [])]
      }
    } else if ('V12' in chartData || 'V1' in chartData) {
      // Voltage data - use voltageMode prop (L-L or L-N)
      if (voltageMode === 'L-L') {
        allValues = [
          ...(chartData.Vlavg_V?.filter(v => !isNaN(v)) || []),
          ...(chartData.V12?.filter(v => !isNaN(v)) || [])
        ]
      } else {
        allValues = [
          ...(chartData.Vnavg_V?.filter(v => !isNaN(v)) || []),
          ...(chartData.V1?.filter(v => !isNaN(v)) || [])
        ]
      }
    }

    const dataMin = Math.min(...allValues)
    const dataMax = Math.max(...allValues)
    const range = dataMax - dataMin
    const padding = range * 0.15

    const option: echarts.EChartsOption = {
      grid: {
        left: 0,
        right: 0,
        top: 5,
        bottom: 5
      },
      xAxis: {
        type: 'category',
        show: false,
        data: chartData.timestamps.map((_, i) => i)
      },
      yAxis: {
        type: 'value',
        show: false,
        min: dataMin - padding,
        max: dataMax + padding
      },
      series: []
    }

    // Add series based on data type
    if ('values' in chartData) {
      option.series = [{
        data: chartData.values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.8)' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 165, 0, 0.3)' },
              { offset: 1, color: 'rgba(255, 165, 0, 0.05)' }
            ]
          }
        }
      }]
    } else if (('Psum_kW' in chartData && chartData.Psum_kW) || ('Iavg_A' in chartData && chartData.Iavg_A) || ('Qsum_kvar' in chartData && chartData.Qsum_kvar) || ('Ssum_kVA' in chartData && chartData.Ssum_kVA)) {
      // 3-phase data with system values (power, current, reactive, apparent)
      const isCurrent = !('Psum_kW' in chartData) && 'Iavg_A' in chartData
      const isPower = 'Psum_kW' in chartData
      const isReactive = !('Psum_kW' in chartData) && !('Iavg_A' in chartData) && !('Ssum_kVA' in chartData) && 'Qsum_kvar' in chartData
      const isApparent = 'Ssum_kVA' in chartData

      let systemData: number[] | undefined
      let phase1: number[] | undefined
      let phase2: number[] | undefined
      let phase3: number[] | undefined

      if (isPower) {
        systemData = chartData.Psum_kW
        phase1 = chartData.P1
        phase2 = chartData.P2
        phase3 = chartData.P3
      } else if (isCurrent) {
        systemData = (chartData as any).Iavg_A
        phase1 = (chartData as any).I1
        phase2 = (chartData as any).I2
        phase3 = (chartData as any).I3
      } else if (isReactive) {
        systemData = (chartData as any).Qsum_kvar
        phase1 = (chartData as any).Q1
        phase2 = (chartData as any).Q2
        phase3 = (chartData as any).Q3
      } else if (isApparent) {
        systemData = (chartData as any).Ssum_kVA
        phase1 = (chartData as any).S1
        phase2 = (chartData as any).S2
        phase3 = (chartData as any).S3
      }

      if (isMiniChart && systemData) {
        // Mini chart: only show system average
        option.series = [{
          data: systemData,
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: 'rgba(79, 173, 254, 0.8)' }
        }]
      } else if (phase1 && phase2 && phase3 && systemData) {
        // Full chart: show all 3 phases in blue colors
        option.series = [
          { data: phase1, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(79, 173, 254, 0.9)' } },  // Blue (P1/I1)
          { data: phase2, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(79, 173, 254, 0.7)' } },  // Light blue (P2/I2)
          { data: phase3, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(79, 173, 254, 0.5)' } },   // Pale blue (P3/I3)
          { data: systemData, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 2, color: 'rgba(79, 173, 254, 1)' } }   // Bright blue (System)
        ]
      }
    } else if ('V12' in chartData || 'V1' in chartData) {
      // Voltage data with mode selection (L-L or L-N)
      if (voltageMode === 'L-L') {
        if (isMiniChart) {
          // Mini chart: show system average
          option.series = [{
            data: chartData.Vlavg_V,
            type: 'line',
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.8)' }
          }]
        } else {
          // Full chart: show all phases + system average
          option.series = [
            { data: chartData.V12, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.9)' } },
            { data: chartData.V23, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.7)' } },
            { data: chartData.V31, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.5)' } },
            { data: chartData.Vlavg_V, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 1)' } }
          ]
        }
      } else {
        // L-N mode
        if (isMiniChart) {
          // Mini chart: show system average
          option.series = [{
            data: chartData.Vnavg_V,
            type: 'line',
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.8)' }
          }]
        } else {
          // Full chart: show all phases + system average
          option.series = [
            { data: chartData.V1, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.9)' } },
            { data: chartData.V2, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.7)' } },
            { data: chartData.V3, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.5)' } },
            { data: chartData.Vnavg_V, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 1)' } }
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
      style={{ '--d': '100ms', '--i': 0, padding: '1.25rem', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' } as any}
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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div style={{ fontSize: '0.875rem', color: 'var(--muted)', fontWeight: 500 }}>
          {title}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--ink)', lineHeight: 1 }}>
          {value.toFixed(title === 'Power Factor' ? 3 : 1)}<span style={{ fontSize: '0.875rem', fontWeight: 400, color: 'var(--muted)', marginLeft: '0.3rem' }}>{unit}</span>
        </div>
      </div>
      <div ref={chartRef} style={{ width: '100%', height: '60px' }} />
      <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', fontSize: '0.625rem', color: 'var(--accent)', fontWeight: 500 }}>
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
  onVoltageModeChange
}: {
  metric: string
  data: ChartData | ParameterChartData
  currentValue: number | { avg: number; phase1: number; phase2: number; phase3: number } | { total: number; phase1: number; phase2: number; phase3: number } | { Psum_kW: number; P1: number; P2: number; P3: number; Qsum_kvar: number; Q1: number; Q2: number; Q3: number; Ssum_kVA: number; S1: number; S2: number; S3: number }
  onClose: () => void
  voltageMode?: 'L-L' | 'L-N'
  voltageModeProp?: 'L-L' | 'L-N'
  onVoltageModeChange?: (mode: 'L-L' | 'L-N') => void
}) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)
  // Default voltage mode: use prop if provided, otherwise L-L for general voltage, L-N for voltage-ln
  const defaultVoltageMode: 'L-L' | 'L-N' = voltageModeProp || (metric === 'voltage-ln' ? 'L-N' : 'L-L')
  const [internalVoltageMode, setInternalVoltageMode] = useState<'L-L' | 'L-N'>(defaultVoltageMode)
  // Derive isMultiSeries from metric - used in chart options
  const isMultiSeries = !['frequency', 'neutralCurrent', 'reactivePower', 'apparentPower'].includes(metric) && metric !== 'voltage' && metric !== 'voltage-ll' && metric !== 'voltage-ln'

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
      setLiveData({
        P1: data.P1 ? [...data.P1] : [],
        P2: data.P2 ? [...data.P2] : [],
        P3: data.P3 ? [...data.P3] : [],
        Psum_kW: data.Psum_kW ? [...data.Psum_kW] : undefined,
        Q1: data.Q1 ? [...data.Q1] : undefined,
        Q2: data.Q2 ? [...data.Q2] : undefined,
        Q3: data.Q3 ? [...data.Q3] : undefined,
        Qsum_kvar: data.Qsum_kvar ? [...data.Qsum_kvar] : undefined,
        S1: data.S1 ? [...data.S1] : undefined,
        S2: data.S2 ? [...data.S2] : undefined,
        S3: data.S3 ? [...data.S3] : undefined,
        Ssum_kVA: data.Ssum_kVA ? [...data.Ssum_kVA] : undefined
      })
    } else if ('V12' in data || 'V1' in data) {
      setLiveData({
        V12: data.V12 ? [...data.V12] : undefined,
        V23: data.V23 ? [...data.V23] : undefined,
        V31: data.V31 ? [...data.V31] : undefined,
        Vlavg_V: data.Vlavg_V ? [...data.Vlavg_V] : undefined,
        V1: data.V1 ? [...data.V1] : undefined,
        V2: data.V2 ? [...data.V2] : undefined,
        V3: data.V3 ? [...data.V3] : undefined,
        Vnavg_V: data.Vnavg_V ? [...data.Vnavg_V] : undefined
      })
    }
  }, [data])

  const metricConfig: Record<string, { title: string; unit: string; color: string[] }> = {
    voltage: { title: 'Voltage', unit: 'V', color: ['#667eea', '#764ba2'] },
    'voltage-ll': { title: 'Voltage L-L', unit: 'V', color: ['#ffa500', '#ff8c00'] },
    'voltage-ln': { title: 'Voltage L-N', unit: 'V', color: ['#ffa500', '#ff8c00'] },
    current: { title: 'Current', unit: 'A', color: ['#f093fb', '#f5576c'] },
    'neutralCurrent': { title: 'Neutral Current', unit: 'A', color: ['#ff9a9e', '#fad0c4'] },
    power: { title: 'Active Power', unit: 'kW', color: ['#4facfe', '#00f2fe'] },
    reactivePower: { title: 'Reactive Power', unit: 'kvar', color: ['#a1c4fd', '#c2e9fb'] },
    apparentPower: { title: 'Apparent Power', unit: 'kVA', color: ['#d4edda', '#a8e6cf'] },
    frequency: { title: 'Frequency', unit: 'Hz', color: ['#43e97b', '#38f9d7'] },
    powerFactor: { title: 'Power Factor', unit: '', color: ['#fa709a', '#fee140'] },
    energy: { title: 'Energy Consumption', unit: 'kWh', color: ['#a8edea', '#fed6e3'] }
  }

  const config = metricConfig[metric]

  // Find current time index in the 24-hour timeline
  const getCurrentTimeIndex = () => {
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)
    const minutesSinceStart = Math.floor((now.getTime() - startOfDay.getTime()) / (5 * 60 * 1000))
    return Math.min(minutesSinceStart, 287)
  }

  // Handle voltage mode change
  const handleVoltageModeChange = (mode: 'L-L' | 'L-N') => {
    setInternalVoltageMode(mode)
    if (onVoltageModeChange) {
      onVoltageModeChange(mode)
    }
  }

  // Update live data when currentValue changes (simulating real-time updates)
  useEffect(() => {
    // Initialize liveData from data prop - no live updates in modal
    if (!data) return

    if ('values' in data) {
      setLiveData({ values: data.values ? [...data.values] : [] })
    } else if ('Psum_kW' in data) {
      setLiveData({
        P1: data.P1 ? [...data.P1] : undefined,
        P2: data.P2 ? [...data.P2] : undefined,
        P3: data.P3 ? [...data.P3] : undefined,
        Psum_kW: data.Psum_kW ? [...data.Psum_kW] : undefined,
        I1: data.I1 ? [...data.I1] : undefined,
        I2: data.I2 ? [...data.I2] : undefined,
        I3: data.I3 ? [...data.I3] : undefined,
        Iavg_A: data.Iavg_A ? [...data.Iavg_A] : undefined,
        Q1: data.Q1 ? [...data.Q1] : undefined,
        Q2: data.Q2 ? [...data.Q2] : undefined,
        Q3: data.Q3 ? [...data.Q3] : undefined,
        Qsum_kvar: data.Qsum_kvar ? [...data.Qsum_kvar] : undefined,
        S1: data.S1 ? [...data.S1] : undefined,
        S2: data.S2 ? [...data.S2] : undefined,
        S3: data.S3 ? [...data.S3] : undefined,
        Ssum_kVA: data.Ssum_kVA ? [...data.Ssum_kVA] : undefined
      })
    } else if ('V12' in data || 'V1' in data) {
      setLiveData({
        V12: data.V12 ? [...data.V12] : undefined,
        V23: data.V23 ? [...data.V23] : undefined,
        V31: data.V31 ? [...data.V31] : undefined,
        Vlavg_V: data.Vlavg_V ? [...data.Vlavg_V] : undefined,
        V1: data.V1 ? [...data.V1] : undefined,
        V2: data.V2 ? [...data.V2] : undefined,
        V3: data.V3 ? [...data.V3] : undefined,
        Vnavg_V: data.Vnavg_V ? [...data.Vnavg_V] : undefined
      })
    }
  }, [data])

  // Initial setup effect - only runs when metric changes (not on data updates)
  useEffect(() => {
    if (!chartRef.current) return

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
          color: 'var(--ink)'
        }
      },
      legend: isMultiSeries ? {
        top: 45,
        left: 'center',
        textStyle: { fontSize: 12 }
      } : undefined,
      toolbox: {
        feature: {
          dataZoom: {
            yAxisIndex: 'none',
            title: {
              zoom: 'Box Select Zoom',
              back: 'Reset Zoom'
            },
            iconStyle: {
              borderColor: '#4285f4'
            },
            emphasis: {
              iconStyle: {
                borderColor: '#1a73e8'
              }
            }
          },
          restore: {
            title: 'Restore',
            iconStyle: {
              borderColor: '#4285f4'
            },
            emphasis: {
              iconStyle: {
                borderColor: '#1a73e8'
              }
            }
          },
          saveAsImage: {
            title: 'Save as Image',
            name: `${config.title}_${new Date().toISOString().split('T')[0]}`,
            iconStyle: {
              borderColor: '#4285f4'
            },
            emphasis: {
              iconStyle: {
                borderColor: '#1a73e8'
              }
            }
          }
        },
        right: 20,
        top: 10
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e0e0e0',
        borderWidth: 1,
        textStyle: {
          color: '#333'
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
        }
      },
      grid: {
        left: 60,
        right: 40,
        top: isMultiSeries ? 90 : 70,
        bottom: 60
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.timestamps.map(t => {
          const time = new Date(t)
          return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }),
        axisLine: {
          lineStyle: { color: '#e0e0e0' }
        },
        axisLabel: {
          color: '#666',
          fontSize: 11,
          interval: 35,
          formatter: (value: string) => value
        },
        splitLine: {
          show: true,
          interval: 59,
          lineStyle: {
            color: '#f5f5f5',
            type: 'solid'
          }
        }
      },
      yAxis: {
        type: 'value',
        name: `${config.title} (${config.unit})`,
        nameTextStyle: {
          color: '#666',
          fontSize: 12
        },
        axisLine: {
          lineStyle: { color: '#e0e0e0' }
        },
        axisLabel: {
          color: '#666',
          fontSize: 11,
          formatter: (value: number) => value.toFixed(metric === 'powerFactor' ? 2 : 1)
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0',
            
          }
        }
      },
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100,
          minValueSpan: 35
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
            color: config.color[0]
          },
          minValueSpan: 35
        }
      ],
      series: []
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
  }, [metric, internalVoltageMode]) // Added internalVoltageMode to re-init chart when voltage mode changes

  // Data update effect - only updates series data and Y-axis range
  useEffect(() => {
    if (!chartInstance.current) return

    const chart = chartInstance.current
    const currentIndex = getCurrentTimeIndex()

    // Prepare series data based on metric type
    let seriesData: any[] = []
    let allValidValues: number[] = []

    if ('values' in liveData && liveData.values) {
      // Single phase (frequency or neutral current)
      allValidValues = liveData.values.filter(v => !isNaN(v))
      seriesData = [{
        data: liveData.values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        connectNulls: false,
        lineStyle: { width: 3, color: 'rgba(255, 165, 0, 0.8)' },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(255, 165, 0, 0.4)' }, { offset: 1, color: 'rgba(255, 165, 0, 0.1)' }] } }
      }]
    } else if ((metric === 'voltage' || metric === 'voltage-ll' || metric === 'voltage-ln') && 'V1' in liveData) {
      // Voltage data with mode selection
      const voltageData = internalVoltageMode === 'L-L'
        ? { L1: liveData.V12 || [], L2: liveData.V23 || [], L3: liveData.V31 || [], avg: liveData.Vlavg_V || [] }
        : { L1: liveData.V1 || [], L2: liveData.V2 || [], L3: liveData.V3 || [], avg: liveData.Vnavg_V || [] }

      allValidValues = [...voltageData.L1.filter(v => !isNaN(v)), ...voltageData.L2.filter(v => !isNaN(v)), ...voltageData.L3.filter(v => !isNaN(v)), ...voltageData.avg.filter(v => !isNaN(v))]

      seriesData = [
        { name: internalVoltageMode === 'L-L' ? 'L1-L2' : 'L1-N', data: voltageData.L1, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.9)' } },      // Orange (L1)
        { name: internalVoltageMode === 'L-L' ? 'L2-L3' : 'L2-N', data: voltageData.L2, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.7)' } },      // Light orange (L2)
        { name: internalVoltageMode === 'L-L' ? 'L3-L1' : 'L3-N', data: voltageData.L3, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.5)' } },     // Pale orange (L3)
        { name: 'System Avg', data: voltageData.avg, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(255, 165, 0, 1)',  } }                            // Bright orange (System/Netral)
      ]
    } else if (metric === 'neutralCurrent' && 'values' in liveData && liveData.values) {
      // Neutral Current - single phase chart
      allValidValues = liveData.values.filter(v => !isNaN(v))
      seriesData = [{
        name: 'Neutral Current',
        data: liveData.values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        connectNulls: false,
        lineStyle: { width: 3, color: 'rgba(255, 153, 153, 0.8)' }
      }]
    } else if (metric === 'reactivePower' && liveData.Qsum_kvar) {
      // Reactive Power - show phases and system
      allValidValues = [
        ...(liveData.P1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Qsum_kvar?.filter((v: number) => !isNaN(v)) || [])
      ]
      seriesData = [
        { name: 'Q1', data: liveData.Q1 || [], type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(161, 196, 253, 0.9)' } },    // Light blue (Q1)
        { name: 'Q2', data: liveData.Q2 || [], type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(161, 196, 253, 0.7)' } },    // Medium blue (Q2)
        { name: 'Q3', data: liveData.Q3 || [], type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(161, 196, 253, 0.5)' } },    // Pale blue (Q3)
        { name: 'Qsum kvar', data: liveData.Qsum_kvar, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(161, 196, 253, 1)', } }  // Bright blue (System)
      ]
    } else if (metric === 'apparentPower' && liveData.Ssum_kVA) {
      // Apparent Power - show phases and system
      allValidValues = [
        ...(liveData.P1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Ssum_kVA?.filter((v: number) => !isNaN(v)) || [])
      ]
      seriesData = [
        { name: 'S1', data: liveData.S1 || [], type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(212, 237, 204, 0.9)' } },    // Light green (S1)
        { name: 'S2', data: liveData.S2 || [], type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(212, 237, 204, 0.7)' } },    // Medium green (S2)
        { name: 'S3', data: liveData.S3 || [], type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(212, 237, 204, 0.5)' } },    // Pale green (S3)
        { name: 'Ssum kVA', data: liveData.Ssum_kVA, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(212, 237, 204, 1)', } }  // Bright green (System)
      ]
    } else if ('Psum_kW' in liveData && liveData.P1) {
      // 3-phase data with system values (power, reactive, apparent)
      allValidValues = [
        ...(liveData.P1?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P2?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.P3?.filter((v: number) => !isNaN(v)) || []),
        ...(liveData.Psum_kW?.filter((v: number) => !isNaN(v)) || [])
      ]

      seriesData = [
        { name: 'P1', data: liveData.P1, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(79, 173, 254, 0.9)' } },      // Blue (P1)
        { name: 'P2', data: liveData.P2, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(79, 173, 254, 0.7)' } },      // Light blue (P2)
        { name: 'P3', data: liveData.P3, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(79, 173, 254, 0.5)' } },      // Pale blue (P3)
        { name: 'Psum kW', data: liveData.Psum_kW, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(79, 173, 254, 1)',  } }  // Bright blue (System)
      ]
    } else if ('values' in liveData && liveData.values) {
      // Frequency or other single-phase data
      allValidValues = liveData.values.filter((v: number) => !isNaN(v))
      seriesData = [{
        name: config.title,
        data: liveData.values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        connectNulls: false,
        lineStyle: { width: 3, color: 'rgba(255, 165, 0, 0.8)' },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(255, 165, 0, 0.4)' }, { offset: 1, color: 'rgba(255, 165, 0, 0.1)' }] } }
      }]
    }

    // Calculate Y-axis range
    const dataMin = allValidValues.length > 0 ? Math.min(...allValidValues) : 0
    const dataMax = allValidValues.length > 0 ? Math.max(...allValidValues) : 100
    const range = dataMax - dataMin
    const padding = range * 0.1

    // Get current value for mark point
    let markPointValue = 0
    if (typeof currentValue === 'number') {
      markPointValue = currentValue
    } else if (typeof currentValue === 'object' && 'avg' in currentValue) {
      markPointValue = currentValue.avg
    } else if (typeof currentValue === 'object' && 'total' in currentValue) {
      markPointValue = currentValue.total
    }

    // Update chart
    chart.setOption({
      legend: seriesData.length > 1 ? {
        top: 45,
        left: 'center',
        data: seriesData.map(s => s.name),
        textStyle: { fontSize: 12 }
      } : undefined,
      yAxis: {
        min: dataMin - padding,
        max: dataMax + padding
      },
      series: seriesData.map((s, idx) => ({
        ...s,
        // Add markPoint to the last series (System Avg) for multi-phase, or first for single-phase
        markPoint: (seriesData.length > 1 ? idx === seriesData.length - 1 : idx === 0) ? {
          symbol: 'circle',
          symbolSize: 12,
          itemStyle: { color: 'rgba(255, 165, 0, 0.8)', borderColor: '#fff', borderWidth: 2, shadowBlur: 8, shadowColor: 'rgba(255, 165, 0, 0.5)' },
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
            borderWidth: 1
          },
          data: [{ coord: [currentIndex, markPointValue], value: markPointValue }],
          animation: true,
          animationDuration: 500,
          animationEasing: 'elasticOut'
        } : undefined,
        markLine: idx === 0 ? {
          silent: true,
          symbol: 'none',
          lineStyle: { color: 'rgba(255, 165, 0, 0.3)', type: 'solid', width: 2 },
          label: { show: false },
          data: [{ xAxis: currentIndex }]
        } : undefined
      }))
    }, { notMerge: false, lazyUpdate: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveData, currentValue, internalVoltageMode])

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

    if ('values' in liveData && liveData.values) {
      // Single phase (frequency or neutral current) - no system, use values directly
      systemValues = liveData.values.filter(v => !isNaN(v))
      currentVal = typeof currentValue === 'number' ? currentValue : 0
    } else if (metric === 'current' && liveData.Iavg_A) {
      // Current - use Iavg_A
      systemValues = liveData.Iavg_A.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Iavg_A' in currentValue) {
        currentVal = (currentValue as any).Iavg_A
      }
    } else if (metric === 'reactivePower' && liveData.Qsum_kvar) {
      // Reactive Power - use Qsum_kvar
      systemValues = liveData.Qsum_kvar.filter(v => !isNaN(v))
      if (typeof currentValue === 'object' && 'Qsum_kvar' in currentValue) {
        currentVal = currentValue.Qsum_kvar
      }
    } else if (metric === 'apparentPower' && liveData.Ssum_kVA) {
      // Apparent Power - use Ssum_kVA
      systemValues = liveData.Ssum_kVA.filter(v => !isNaN(v))
      if (typeof currentValue === 'object' && 'Ssum_kVA' in currentValue) {
        currentVal = currentValue.Ssum_kVA
      }
    } else if ('P1' in liveData && liveData.Psum_kW) {
      // 3-phase power data with system - use ONLY system values
      systemValues = liveData.Psum_kW.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Psum_kW' in currentValue) {
        currentVal = currentValue.Psum_kW
      } else if (typeof currentValue === 'object' && 'avg' in currentValue) {
        currentVal = currentValue.avg
      }
    } else if ('I1' in liveData && liveData.Iavg_A) {
      // 3-phase current data with system - use ONLY system values
      systemValues = liveData.Iavg_A.filter((v: number) => !isNaN(v))
      if (typeof currentValue === 'object' && 'Iavg_A' in currentValue) {
        currentVal = (currentValue as any).Iavg_A
      }
    } else if ('V1' in liveData) {
      // Voltage data - use ONLY system average
      const systemData = internalVoltageMode === 'L-L'
        ? (liveData.Vlavg_V?.filter(v => !isNaN(v)) || [])
        : (liveData.Vnavg_V?.filter(v => !isNaN(v)) || [])
      systemValues = systemData
      currentVal = typeof currentValue === 'object' && 'Vlavg_V' in currentValue ? (currentValue as any).Vlavg_V : 0
    }

    return {
      current: currentVal,
      avg: systemValues.length > 0 ? systemValues.reduce((a, b) => a + b, 0) / systemValues.length : 0,
      max: systemValues.length > 0 ? Math.max(...systemValues) : 0,
      min: systemValues.length > 0 ? Math.min(...systemValues) : 0,
      hasData: systemValues.length > 0
    }
  }

  const stats = calculateStats()

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={`${config.title} Analysis`}
      sub="24-hour timeline (00:00 - 23:59) • 5-minute intervals • Updates in real-time"
      width={1200}
      footer={
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
          <div style={{ flex: 1, fontSize: '0.875rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#4285f4',
              animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }} />
            <span>💡 Tip: Use mouse wheel to zoom, drag to pan • Timeline shows full 24 hours from 00:00</span>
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
            onClick={() => handleVoltageModeChange('L-L')}
            style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
          >
            Line-to-Line (L-L)
          </button>
          <button
            type="button"
            className={`btn ${internalVoltageMode === 'L-N' ? 'solid' : 'soft'}`}
            onClick={() => handleVoltageModeChange('L-N')}
            style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
          >
            Line-to-Neutral (L-N)
          </button>
        </div>
      )}

      <div ref={chartRef} style={{ width: '100%', height: '500px' }} />

      <div className="stats-grid">
        <div style={{ padding: '1rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#4285f4',
              animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
            }} />
            Current {metric === 'energy' ? 'Total' : metric !== 'frequency' ? 'System' : ''}
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--ink)' }}>
            {stats.current.toFixed(metric === 'powerFactor' ? 3 : 2)} <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{config.unit}</span>
          </div>
        </div>
        <div style={{ padding: '1rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>{metric === 'energy' ? 'Avg Total' : 'System Avg'} (Today)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--ink)' }}>
            {stats.hasData ? stats.avg.toFixed(metric === 'powerFactor' ? 3 : 2) : '-'} <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{config.unit}</span>
          </div>
        </div>
        <div style={{ padding: '1rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>{metric === 'energy' ? 'Max Total' : 'System Max'} (Today)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--green)' }}>
            {stats.hasData ? stats.max.toFixed(metric === 'powerFactor' ? 3 : 2) : '-'} <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{config.unit}</span>
          </div>
        </div>
        <div style={{ padding: '1rem', background: 'var(--soft)', borderRadius: '12px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>{metric === 'energy' ? 'Min Total' : 'System Min'} (Today)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--red)' }}>
            {stats.hasData ? stats.min.toFixed(metric === 'powerFactor' ? 3 : 2) : '-'} <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{config.unit}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
