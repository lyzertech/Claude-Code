'use client'

import { useState, useEffect, useRef } from 'react'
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

interface ThreePhaseChartData {
  timestamps: string[]
  phase1: number[]
  phase2: number[]
  phase3: number[]
  system?: number[] // System average or total
}

interface VoltageChartData {
  timestamps: string[]
  lineToLine: {
    L1L2: number[]
    L2L3: number[]
    L3L1: number[]
    avg: number[] // System average for L-L
  }
  lineToNeutral: {
    L1N: number[]
    L2N: number[]
    L3N: number[]
    avg: number[] // System average for L-N
  }
}

export default function Analysis() {
  const [activeTab, setActiveTab] = useState('realtime')
  const [selectedDevice, setSelectedDevice] = useState('DEV001')
  const [expandedNodes, setExpandedNodes] = useState<string[]>(['FAC001']) // Only expand first facility by default
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null)
  const [selectedMetricLl, setSelectedMetricLl] = useState<string | null>(null)
  const [selectedMetricLn, setSelectedMetricLn] = useState<string | null>(null)
  const [voltageMode, setVoltageMode] = useState<'L-L' | 'L-N'>('L-L') // Line-to-Line or Line-to-Neutral
  const [voltageModalMode, setVoltageModalMode] = useState<'L-L' | 'L-N'>('L-L') // Track which voltage modal is open
  const [dataInterval, setDataInterval] = useState(15) // Minutes between data points

  // Device tree structure - 12 facilities with 200+ devices
  const deviceTree: TreeNode[] = [
    {
      id: 'FAC001',
      name: 'Main Office Building',
      type: 'facility',
      children: Array.from({ length: 25 }, (_, i) => ({
        id: `DEV${String(i + 1).padStart(3, '0')}`,
        name: `Office Floor ${Math.floor(i / 5) + 1} - Zone ${String.fromCharCode(65 + (i % 5))}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 1).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC002',
      name: 'Manufacturing Plant A',
      type: 'facility',
      children: Array.from({ length: 30 }, (_, i) => ({
        id: `DEV${String(i + 26).padStart(3, '0')}`,
        name: `Production Line ${Math.floor(i / 6) + 1} - Station ${(i % 6) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 26).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC003',
      name: 'Warehouse East',
      type: 'facility',
      children: Array.from({ length: 20 }, (_, i) => ({
        id: `DEV${String(i + 56).padStart(3, '0')}`,
        name: `Storage Section ${String.fromCharCode(65 + Math.floor(i / 5))} - Bay ${(i % 5) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 56).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC004',
      name: 'Research & Development Lab',
      type: 'facility',
      children: Array.from({ length: 22 }, (_, i) => ({
        id: `DEV${String(i + 76).padStart(3, '0')}`,
        name: `Lab ${Math.floor(i / 2) + 1} - ${i % 2 === 0 ? 'Main Meter' : 'HVAC Unit'}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 76).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC005',
      name: 'Data Center',
      type: 'facility',
      children: Array.from({ length: 28 }, (_, i) => ({
        id: `DEV${String(i + 98).padStart(3, '0')}`,
        name: `Rack Row ${Math.floor(i / 7) + 1} - Cabinet ${(i % 7) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 98).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC006',
      name: 'Manufacturing Plant B',
      type: 'facility',
      children: Array.from({ length: 26 }, (_, i) => ({
        id: `DEV${String(i + 126).padStart(3, '0')}`,
        name: `Assembly Line ${Math.floor(i / 5) + 1} - Module ${(i % 5) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 126).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC007',
      name: 'Distribution Center',
      type: 'facility',
      children: Array.from({ length: 24 }, (_, i) => ({
        id: `DEV${String(i + 152).padStart(3, '0')}`,
        name: `Loading Dock ${Math.floor(i / 4) + 1} - Zone ${(i % 4) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 152).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC008',
      name: 'Warehouse West',
      type: 'facility',
      children: Array.from({ length: 18 }, (_, i) => ({
        id: `DEV${String(i + 176).padStart(3, '0')}`,
        name: `Cold Storage ${Math.floor(i / 3) + 1} - Unit ${(i % 3) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 176).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC009',
      name: 'Corporate Campus North',
      type: 'facility',
      children: Array.from({ length: 21 }, (_, i) => ({
        id: `DEV${String(i + 194).padStart(3, '0')}`,
        name: `Building ${Math.floor(i / 7) + 1} - Wing ${String.fromCharCode(65 + (i % 7))}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 194).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC010',
      name: 'Training Center',
      type: 'facility',
      children: Array.from({ length: 15 }, (_, i) => ({
        id: `DEV${String(i + 215).padStart(3, '0')}`,
        name: `Training Room ${i + 1} Meter`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 215).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC011',
      name: 'Quality Control Lab',
      type: 'facility',
      children: Array.from({ length: 16 }, (_, i) => ({
        id: `DEV${String(i + 230).padStart(3, '0')}`,
        name: `QC Station ${Math.floor(i / 4) + 1} - Equipment ${(i % 4) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 230).padStart(3, '0')}`
      }))
    },
    {
      id: 'FAC012',
      name: 'Maintenance Workshop',
      type: 'facility',
      children: Array.from({ length: 19 }, (_, i) => ({
        id: `DEV${String(i + 246).padStart(3, '0')}`,
        name: `Workshop Bay ${Math.floor(i / 4) + 1} - Tool ${(i % 4) + 1}`,
        type: 'device' as const,
        deviceId: `DEV${String(i + 246).padStart(3, '0')}`
      }))
    }
  ]

  // Generate 24 hours dummy data for 3-phase with independent system value
  const generateThreePhaseData = (baseValue: number, variance: number, now: Date, interval: number = 5): ThreePhaseChartData => {
    const timestamps: string[] = []
    const phase1: number[] = []
    const phase2: number[] = []
    const phase3: number[] = []
    const system: number[] = []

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

        phase1.push(p1)
        phase2.push(p2)
        phase3.push(p3)

        // System average is independent (not calculated from phases)
        // In real implementation, this comes from separate sensor/calculation
        system.push(baseValue * multiplier + (Math.random() - 0.5) * variance * 0.8)
      } else {
        phase1.push(NaN)
        phase2.push(NaN)
        phase3.push(NaN)
        system.push(NaN)
      }
    }

    return { timestamps, phase1, phase2, phase3, system }
  }

  // Generate voltage data with independent system average (not calculated from phases)
  const generateVoltageData = (now: Date, interval: number = 5): VoltageChartData => {
    const timestamps: string[] = []
    const lineToLine = { L1L2: [] as number[], L2L3: [] as number[], L3L1: [] as number[], avg: [] as number[] }
    const lineToNeutral = { L1N: [] as number[], L2N: [] as number[], L3N: [] as number[], avg: [] as number[] }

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

        lineToNeutral.L1N.push(ln1Safe)
        lineToNeutral.L2N.push(ln2Safe)
        lineToNeutral.L3N.push(ln3Safe)

        // System average L-N is independent (not calculated from phases)
        // In real implementation, this comes from separate measurement
        lineToNeutral.avg.push(Math.max(baseVoltage * variationFactor + (Math.random() - 0.5) * 2.5, 210))

        // Line-to-Line (√3 times L-N, stable around 380V, range 370-395V)
        const ll1 = Math.max(ln1 * 1.732, 365)
        const ll2 = Math.max(ln2 * 1.732, 365)
        const ll3 = Math.max(ln3 * 1.732, 365)

        lineToLine.L1L2.push(ll1)
        lineToLine.L2L3.push(ll2)
        lineToLine.L3L1.push(ll3)

        // System average L-L is independent (not calculated from phases)
        lineToLine.avg.push(Math.max(baseVoltage * 1.732 * variationFactor + (Math.random() - 0.5) * 4, 365))
      } else {
        lineToLine.L1L2.push(NaN)
        lineToLine.L2L3.push(NaN)
        lineToLine.L3L1.push(NaN)
        lineToLine.avg.push(NaN)
        lineToNeutral.L1N.push(NaN)
        lineToNeutral.L2N.push(NaN)
        lineToNeutral.L3N.push(NaN)
        lineToNeutral.avg.push(NaN)
      }
    }

    return { timestamps, lineToLine, lineToNeutral }
  }

  // Generate energy data with independent system total (not sum of phases)
  const generateEnergyData = (now: Date, interval: number = 5): ThreePhaseChartData => {
    const timestamps: string[] = []
    const phase1: number[] = []
    const phase2: number[] = []
    const phase3: number[] = []
    const system: number[] = []

    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)

    const pointsPerDay = Math.floor(1440 / interval)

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

        const p1 = 10 * multiplier + (Math.random() - 0.5) * 3
        const p2 = 10 * multiplier * 0.97 + (Math.random() - 0.5) * 3
        const p3 = 10 * multiplier * 1.03 + (Math.random() - 0.5) * 3

        phase1.push(p1)
        phase2.push(p2)
        phase3.push(p3)

        // System total is independent (not sum of phases)
        // In real implementation, this comes from main meter
        system.push(10 * multiplier * 3 + (Math.random() - 0.5) * 8)
      } else {
        phase1.push(NaN)
        phase2.push(NaN)
        phase3.push(NaN)
        system.push(NaN)
      }
    }

    return { timestamps, phase1, phase2, phase3, system }
  }

  const [chartData, setChartData] = useState<{
    voltage: VoltageChartData
    current: ThreePhaseChartData
    power: ThreePhaseChartData
    frequency: ChartData
    powerFactor: ThreePhaseChartData
    energy: ThreePhaseChartData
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

    setChartData({
      voltage: generateVoltageData(now, interval),
      current: generateThreePhaseData(45, 5, now, interval),
      power: generateThreePhaseData(9.9, 2, now, interval),
      frequency: { timestamps, values: freqValues },
      powerFactor: generateThreePhaseData(0.97, 0.03, now, interval),
      energy: generateEnergyData(now, interval)
    })
  }, [dataInterval])

  // Current real-time values (averaged from 3-phase for display)
  const [realtimeData, setRealtimeData] = useState({
    voltage: { avg: 220.5, phase1: 220.3, phase2: 219.8, phase3: 221.2 },
    current: { avg: 45.3, phase1: 45.1, phase2: 44.8, phase3: 46.0 },
    power: { avg: 9.98, phase1: 9.95, phase2: 9.87, phase3: 10.12 },
    frequency: 50.02,
    powerFactor: { avg: 0.98, phase1: 0.981, phase2: 0.976, phase3: 0.983 },
    energy: { total: 1247.8, phase1: 415.2, phase2: 410.8, phase3: 421.8 },
    status: 'normal'
  })

  // Simulate real-time updates
  useEffect(() => {
    if (activeTab !== 'realtime') return

    const interval = setInterval(() => {
      setRealtimeData(prev => {
        // Generate stable voltage values based on mode (L-N: 215-230V, L-L: 370-395V)
        const baseVoltage = voltageMode === 'L-L' ? 380 : 220
        const variationRange = voltageMode === 'L-L' ? 4 : 2.5

        // Very stable voltage with minimal variation
        const v1 = baseVoltage + (Math.random() - 0.5) * variationRange
        const v2 = baseVoltage * 0.995 + (Math.random() - 0.5) * variationRange
        const v3 = baseVoltage * 1.005 + (Math.random() - 0.5) * variationRange

        // Ensure voltage never goes below threshold
        const minVoltage = voltageMode === 'L-L' ? 365 : 210
        const voltage1 = Math.max(v1, minVoltage)
        const voltage2 = Math.max(v2, minVoltage)
        const voltage3 = Math.max(v3, minVoltage)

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

        // Generate 3-phase energy
        const e1 = prev.energy.phase1 + (Math.random() * 0.017)
        const e2 = prev.energy.phase2 + (Math.random() * 0.016)
        const e3 = prev.energy.phase3 + (Math.random() * 0.017)

        return {
          voltage: { avg: (voltage1 + voltage2 + voltage3) / 3, phase1: voltage1, phase2: voltage2, phase3: voltage3 },
          current: { avg: (i1 + i2 + i3) / 3, phase1: i1, phase2: i2, phase3: i3 },
          power: { avg: (p1 + p2 + p3) / 3, phase1: p1, phase2: p2, phase3: p3 },
          frequency: 50 + (Math.random() - 0.5) * 0.1,
          powerFactor: { avg: (pf1 + pf2 + pf3) / 3, phase1: pf1, phase2: pf2, phase3: pf3 },
          energy: { total: e1 + e2 + e3, phase1: e1, phase2: e2, phase3: e3 },
          status: Math.random() > 0.95 ? 'warning' : 'normal'
        }
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [activeTab, voltageMode])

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
            onClick={() => setSelectedDevice(node.deviceId!)}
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
              {deviceTree.map(node => renderTreeNode(node))}
            </div>
          </aside>

          {/* Main Content */}
          <div className="analysis-main">
            {/* Status Bar */}
            <section className="card rv" style={{ '--d': '80ms', '--i': 0 } as any}>
              <div className="status-bar-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'grid',
                    placeItems: 'center'
                  }}>
                    <Icon name="bolt" size={24} style={{ color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '0.25rem' }}>
                      {deviceTree
                        .flatMap(f => f.children || [])
                        .find(d => d.deviceId === selectedDevice)?.name || 'Select Device'}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                      Last update: 2 seconds ago
                    </div>
                  </div>
                </div>
                <div className="status-bar-actions">
                  <span className={`status ${realtimeData.status === 'normal' ? 'green' : 'amber'}`}>
                    {realtimeData.status === 'normal' ? 'Normal Operation' : 'Warning'}
                  </span>
                  <select
                    value={dataInterval}
                    onChange={(e) => setDataInterval(Number(e.target.value))}
                    style={{
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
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
                  value={realtimeData.voltage.avg}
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
                  value={realtimeData.voltage.avg}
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
                  value={realtimeData.current.avg}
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
                  value={realtimeData.power.avg}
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
                  value={realtimeData.frequency}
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
                  value={realtimeData.powerFactor.avg}
                  unit=""
                  icon="percent"
                  gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
                  range={`${(realtimeData.powerFactor.avg * 100).toFixed(1)}% Avg`}
                  chartData={chartData.powerFactor}
                  onClick={() => setSelectedMetric('powerFactor')}
                  is3Phase
                  isMiniChart={true}
                />
                <MetricCard
                  title="Energy Today"
                  value={realtimeData.energy.total}
                  unit="kWh"
                  icon="chart"
                  gradient="linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
                  range={`Cost: $${(realtimeData.energy.total * 0.12).toFixed(2)}`}
                  chartData={chartData.energy}
                  onClick={() => setSelectedMetric('energy')}
                  is3Phase
                  isMiniChart={true}
                />
                  title="Current"
                  value={realtimeData.current.avg}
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
                  value={realtimeData.power.avg}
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
                  value={realtimeData.frequency}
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
                  value={realtimeData.powerFactor.avg}
                  unit=""
                  icon="percent"
                  gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
                  range={`${(realtimeData.powerFactor.avg * 100).toFixed(1)}% Avg`}
                  chartData={chartData.powerFactor}
                  onClick={() => setSelectedMetric('powerFactor')}
                  is3Phase
                  isMiniChart={true}
                />
                <MetricCard
                  title="Energy Today"
                  value={realtimeData.energy.total}
                  unit="kWh"
                  icon="chart"
                  gradient="linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
                  range={`Cost: $${(realtimeData.energy.total * 0.12).toFixed(2)}`}
                  chartData={chartData.energy}
                  onClick={() => setSelectedMetric('energy')}
                  is3Phase
                  isMiniChart={true}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chart Pop-out Modal */}
      {selectedMetricLl && chartData && (
        <ChartModal
          metric={selectedMetricLl}
          data={chartData['voltage-ll']}
          currentValue={realtimeData.voltage}
          onClose={() => setSelectedMetricLl(null)}
          voltageMode="L-L"
          voltageModeProp="L-L"
        />
      )}
      {selectedMetricLn && chartData && (
        <ChartModal
          metric={selectedMetricLn}
          data={chartData['voltage-ln']}
          currentValue={realtimeData.voltage}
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
  chartData: ChartData | ThreePhaseChartData | VoltageChartData
  onClick: () => void
  is3Phase?: boolean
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
    if ('values' in chartData) {
      // Single phase (frequency)
      allValues = chartData.values.filter(v => !isNaN(v))
    } else if ('phase1' in chartData) {
      // 3-phase data with system
      allValues = [
        ...chartData.phase1.filter(v => !isNaN(v)),
        ...chartData.phase2.filter(v => !isNaN(v)),
        ...chartData.phase3.filter(v => !isNaN(v))
      ]
      if (chartData.system) {
        allValues = [...allValues, ...chartData.system.filter(v => !isNaN(v))]
      }
    } else if ('lineToLine' in chartData) {
      // Voltage data - use L-N for preview with system avg
      allValues = [
        ...chartData.lineToNeutral.L1N.filter(v => !isNaN(v)),
        ...chartData.lineToNeutral.L2N.filter(v => !isNaN(v)),
        ...chartData.lineToNeutral.L3N.filter(v => !isNaN(v)),
        ...chartData.lineToNeutral.avg.filter(v => !isNaN(v))
      ]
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
    } else if ('phase1' in chartData) {
      if (isMiniChart && chartData.system) {
        // Mini chart: only show system average in orange
        option.series = [{
          data: chartData.system,
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.8)',  }
        }]
      } else {
        // Full chart: show all 3 phases in orange colors
        option.series = [
          { data: chartData.phase1, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.8)' } },  // Orange (L1)
          { data: chartData.phase2, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.6)' } },  // Light orange (L2)
          { data: chartData.phase3, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.4)' } }   // Pale orange (L3)
        ]
        if (chartData.system) {
          option.series.push({ data: chartData.system, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.9)',  } })
        }
      }
    } else if ('lineToLine' in chartData) {
      // Determine which data series to show based on mini chart mode
      const useLN = voltageMode === 'L-N'

      if (isMiniChart) {
        // Mini chart: only show the average line in orange
        const avgData = useLN ? chartData.lineToNeutral.avg : chartData.lineToLine.avg
        option.series = [{
          data: avgData,
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.8)',  }
        }]
      } else {
        // Full chart (modal): show all phases + system average in orange
        option.series = [
          { data: chartData.lineToNeutral.L1N, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.9)' } },       // Orange (L1)
          { data: chartData.lineToNeutral.L2N, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.7)' } },      // Light orange (L2)
          { data: chartData.lineToNeutral.L3N, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 1.5, color: 'rgba(255, 165, 0, 0.5)' } },     // Pale orange (L3)
          { data: chartData.lineToNeutral.avg, type: 'line', smooth: true, showSymbol: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 1)',  } }  // Bright orange (System/Netral)
        ]
      }
    }

    chartInstance.current.setOption(option)

    return () => {
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [chartData, is3Phase, isMiniChart, voltageMode])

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
  data: ChartData | ThreePhaseChartData | VoltageChartData
  currentValue: number | { avg: number; phase1: number; phase2: number; phase3: number } | { total: number; phase1: number; phase2: number; phase3: number }
  onClose: () => void
  voltageMode?: 'L-L' | 'L-N'
  voltageModeProp?: 'L-L' | 'L-N'
  onVoltageModeChange?: (mode: 'L-L' | 'L-N') => void
}) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)
  const [internalVoltageMode, setInternalVoltageMode] = useState<'L-L' | 'L-N'>(voltageMode || 'L-L')

  // State for live data - handle different data types
  const [liveData, setLiveData] = useState<{
    phase1?: number[]
    phase2?: number[]
    phase3?: number[]
    system?: number[]
    values?: number[]
    L1L2?: number[]
    L2L3?: number[]
    L3L1?: number[]
    L1N?: number[]
    L2N?: number[]
    L3N?: number[]
    L1L2Avg?: number[]
    L1NAvg?: number[]
  }>(() => {
    if ('values' in data) {
      return { values: [...data.values] }
    } else if ('phase1' in data) {
      return {
        phase1: [...data.phase1],
        phase2: [...data.phase2],
        phase3: [...data.phase3],
        system: data.system ? [...data.system] : undefined
      }
    } else if ('lineToLine' in data) {
      return {
        L1L2: [...data.lineToLine.L1L2],
        L2L3: [...data.lineToLine.L2L3],
        L3L1: [...data.lineToLine.L3L1],
        L1L2Avg: [...data.lineToLine.avg],
        L1N: [...data.lineToNeutral.L1N],
        L2N: [...data.lineToNeutral.L2N],
        L3N: [...data.lineToNeutral.L3N],
        L1NAvg: [...data.lineToNeutral.avg]
      }
    }
    return {}
  })

  const metricConfig: Record<string, { title: string; unit: string; color: string[] }> = {
    voltage: { title: 'Voltage', unit: 'V', color: ['#667eea', '#764ba2'] },
    current: { title: 'Current', unit: 'A', color: ['#f093fb', '#f5576c'] },
    power: { title: 'Active Power', unit: 'kW', color: ['#4facfe', '#00f2fe'] },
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
    const currentIndex = getCurrentTimeIndex()

    setLiveData(prev => {
      const newData = { ...prev }

      if ('values' in prev && typeof currentValue === 'number') {
        // Single phase (frequency)
        newData.values = [...(prev.values || [])]
        newData.values[currentIndex] = currentValue
      } else if ('phase1' in prev && typeof currentValue === 'object' && 'avg' in currentValue) {
        // 3-phase data (current, power, powerFactor) with system average
        newData.phase1 = [...(prev.phase1 || [])]
        newData.phase2 = [...(prev.phase2 || [])]
        newData.phase3 = [...(prev.phase3 || [])]
        if (prev.system) {
          newData.system = [...prev.system]
          newData.system[currentIndex] = currentValue.avg
        }
        newData.phase1[currentIndex] = currentValue.phase1
        newData.phase2[currentIndex] = currentValue.phase2
        newData.phase3[currentIndex] = currentValue.phase3
      } else if ('phase1' in prev && typeof currentValue === 'object' && 'total' in currentValue) {
        // Energy data with system total
        newData.phase1 = [...(prev.phase1 || [])]
        newData.phase2 = [...(prev.phase2 || [])]
        newData.phase3 = [...(prev.phase3 || [])]
        if (prev.system) {
          newData.system = [...prev.system]
          newData.system[currentIndex] = currentValue.total
        }
        newData.phase1[currentIndex] = currentValue.phase1
        newData.phase2[currentIndex] = currentValue.phase2
        newData.phase3[currentIndex] = currentValue.phase3
      } else if ('L1N' in prev && typeof currentValue === 'object' && 'avg' in currentValue) {
        // Voltage data with system average
        const vBase = internalVoltageMode === 'L-L' ? 380 : 220
        newData.L1L2 = [...(prev.L1L2 || [])]
        newData.L2L3 = [...(prev.L2L3 || [])]
        newData.L3L1 = [...(prev.L3L1 || [])]
        newData.L1N = [...(prev.L1N || [])]
        newData.L2N = [...(prev.L2N || [])]
        newData.L3N = [...(prev.L3N || [])]
        newData.L1L2Avg = [...(prev.L1L2Avg || [])]
        newData.L1NAvg = [...(prev.L1NAvg || [])]

        // Estimate L-L values (roughly √3 times L-N)
        const ll1 = currentValue.phase1 * (vBase === 380 ? 1 : 1.732)
        const ll2 = currentValue.phase2 * (vBase === 380 ? 1 : 1.732)
        const ll3 = currentValue.phase3 * (vBase === 380 ? 1 : 1.732)

        newData.L1L2[currentIndex] = ll1
        newData.L2L3[currentIndex] = ll2
        newData.L3L1[currentIndex] = ll3
        newData.L1L2Avg[currentIndex] = (ll1 + ll2 + ll3) / 3

        newData.L1N[currentIndex] = currentValue.phase1
        newData.L2N[currentIndex] = currentValue.phase2
        newData.L3N[currentIndex] = currentValue.phase3
        newData.L1NAvg[currentIndex] = currentValue.avg
      }

      return newData
    })
  }, [currentValue, internalVoltageMode])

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

    // Determine if this is 3-phase metric
    const is3Phase = metric !== 'frequency'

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
      legend: is3Phase ? {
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
        top: is3Phase ? 90 : 70,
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
      // Single phase (frequency)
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
    } else if (metric === 'voltage' && 'L1N' in liveData) {
      // Voltage data with mode selection
      const voltageData = internalVoltageMode === 'L-L'
        ? { L1: liveData.L1L2 || [], L2: liveData.L2L3 || [], L3: liveData.L3L1 || [], avg: liveData.L1L2Avg || [] }
        : { L1: liveData.L1N || [], L2: liveData.L2N || [], L3: liveData.L3N || [], avg: liveData.L1NAvg || [] }

      allValidValues = [...voltageData.L1.filter(v => !isNaN(v)), ...voltageData.L2.filter(v => !isNaN(v)), ...voltageData.L3.filter(v => !isNaN(v)), ...voltageData.avg.filter(v => !isNaN(v))]

      seriesData = [
        { name: internalVoltageMode === 'L-L' ? 'L1-L2' : 'L1-N', data: voltageData.L1, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.9)' } },      // Orange (L1)
        { name: internalVoltageMode === 'L-L' ? 'L2-L3' : 'L2-N', data: voltageData.L2, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.7)' } },      // Light orange (L2)
        { name: internalVoltageMode === 'L-L' ? 'L3-L1' : 'L3-N', data: voltageData.L3, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.5)' } },     // Pale orange (L3)
        { name: 'System Avg', data: voltageData.avg, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(255, 165, 0, 1)',  } }                            // Bright orange (System/Netral)
      ]
    } else if (metric === 'energy' && liveData.system) {
      // Energy with system total
      allValidValues = [...(liveData.phase1?.filter(v => !isNaN(v)) || []), ...(liveData.phase2?.filter(v => !isNaN(v)) || []), ...(liveData.phase3?.filter(v => !isNaN(v)) || []), ...(liveData.system?.filter(v => !isNaN(v)) || [])]

      seriesData = [
        { name: 'Phase 1', data: liveData.phase1, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.9)' } },      // Orange (L1)
        { name: 'Phase 2', data: liveData.phase2, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.7)' } },      // Light orange (L2)
        { name: 'Phase 3', data: liveData.phase3, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2, color: 'rgba(255, 165, 0, 0.5)' } },     // Pale orange (L3)
        { name: 'System Total', data: liveData.system, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(255, 165, 0, 1)',  } }  // Bright orange (System)
      ]
    } else if ('phase1' in liveData && liveData.system) {
      // 3-phase data with system average (current, power, powerFactor)
      allValidValues = [...(liveData.phase1?.filter(v => !isNaN(v)) || []), ...(liveData.phase2?.filter(v => !isNaN(v)) || []), ...(liveData.phase3?.filter(v => !isNaN(v)) || []), ...(liveData.system?.filter(v => !isNaN(v)) || [])]

      seriesData = [
        { name: 'Phase 1', data: liveData.phase1, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.9)' } },      // Orange (L1)
        { name: 'Phase 2', data: liveData.phase2, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.7)' } },      // Light orange (L2)
        { name: 'Phase 3', data: liveData.phase3, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.5)' } },     // Pale orange (L3)
        { name: 'System Avg', data: liveData.system, type: 'line', smooth: true, showSymbol: false, connectNulls: false, lineStyle: { width: 3, color: 'rgba(255, 165, 0, 1)',  } }  // Bright orange (System)
      ]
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
      // Single phase (frequency) - no system, use values directly
      systemValues = liveData.values.filter(v => !isNaN(v))
      currentVal = typeof currentValue === 'number' ? currentValue : 0
    } else if ('phase1' in liveData && liveData.system) {
      // 3-phase data with system - use ONLY system values
      systemValues = liveData.system.filter(v => !isNaN(v))
      if (typeof currentValue === 'object' && 'avg' in currentValue) {
        currentVal = currentValue.avg
      } else if (typeof currentValue === 'object' && 'total' in currentValue) {
        currentVal = currentValue.total
      }
    } else if ('L1N' in liveData) {
      // Voltage data - use ONLY system average
      const systemData = internalVoltageMode === 'L-L'
        ? (liveData.L1L2Avg?.filter(v => !isNaN(v)) || [])
        : (liveData.L1NAvg?.filter(v => !isNaN(v)) || [])
      systemValues = systemData
      currentVal = typeof currentValue === 'object' && 'avg' in currentValue ? currentValue.avg : 0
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
      {/* Voltage Mode Selector */}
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
