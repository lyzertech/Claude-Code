'use client'

import { useState, useEffect, useRef } from 'react'
import Icon from '@/components/Icon'
import '@/styles/analysis-responsive.css'
import { TreeNode } from '../components/monitoring-types'
import { useDeviceTree } from '../components/useDeviceTree'
import { DeviceTreeNode } from '../components/DeviceTreeNode'

export type MeasurementType =
  | 'current'
  | 'ln_voltage'
  | 'll_voltage'
  | 'active_power'
  | 'energy'
  | 'frequency'
  | 'reactive_power'
  | 'apparent_power'

export interface TableRow {
  timestamp: string
  formattedTime: string
  formattedDate: string
  values: Record<string, number | null>  // Changed: key is device name
}

// Table configuration constants
const MEASUREMENT_CONFIG = {
  current: {
    label: 'Current',
    unit: 'A',
    range: '3-Phase Avg',
  },
  ln_voltage: {
    label: 'LN Voltage',
    unit: 'V',
    range: '3-Phase Avg',
  },
  ll_voltage: {
    label: 'LL Voltage',
    unit: 'V',
    range: '3-Phase Avg',
  },
  active_power: {
    label: 'Active Power',
    unit: 'kW',
    range: '3-Phase Avg',
  },
  energy: {
    label: 'Energy',
    unit: 'kWh',
    range: 'Total kWh',
  },
  frequency: {
    label: 'Frequency',
    unit: 'Hz',
    range: 'System',
  },
  reactive_power: {
    label: 'Reactive Power',
    unit: 'kvar',
    range: '3-Phase Avg',
  },
  apparent_power: {
    label: 'Apparent Power',
    unit: 'kVA',
    range: '3-Phase Avg',
  },
} as const

// Device colors for multi-device selection
const DEVICE_COLORS = [
  '#667eea',
  '#764ba2',
  '#17a2b8',
  '#28a745',
  '#dc3545',
  '#ffc107',
  '#17a2b8',
  '#6f42c1',
  '#e07b39',
  '#505050',
]

interface DeviceInfo {
  name: string
  color: string
}

interface TableViewTabProps {
  selectedDevices: string[]  // Changed: array instead of single
  setSelectedDevices: (deviceIds: string[]) => void
  expandedNodes: string[]
  setExpandedNodes: (nodes: string[]) => void
  dataInterval: number
  setDataInterval: (interval: number) => void
  deviceTree: TreeNode[]
  setDeviceTree: (tree: TreeNode[]) => void
  loadingTree: boolean
  setLoadingTree: (loading: boolean) => void
  measurementType: MeasurementType
  setMeasurementType: (type: MeasurementType) => void
}

export default function TableViewTab({
  selectedDevices = [],  // Changed: default to empty array
  setSelectedDevices,
  expandedNodes,
  setExpandedNodes,
  dataInterval,
  setDataInterval,
  deviceTree = [],
  setDeviceTree,
  loadingTree = false,
  setLoadingTree,
  measurementType,
  setMeasurementType,
}: TableViewTabProps) {
  // Fetch data from API and build device tree
  useDeviceTree(setLoadingTree, setDeviceTree, setExpandedNodes)

  // Table data state
  const [tableData, setTableData] = useState<TableRow[]>([])
  const [currentValue, setCurrentValue] = useState(45.3)
  const [timeRange, setTimeRange] = useState<{
    start: string
    end: string
  } | null>(null)
  const [activePreset, setActivePreset] = useState('today')
  const [viewMode, setViewMode] = useState<'normal' | 'latest'>('normal')
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo[]>([])

  // Get device info with colors
  useEffect(() => {
    if (selectedDevices.length === 0) {
      setDeviceInfo([])
      return
    }
    const info = selectedDevices.map((name, idx) => ({
      name,
      color: DEVICE_COLORS[idx % DEVICE_COLORS.length],
    }))
    setDeviceInfo(info)
  }, [selectedDevices])

  // Interval options based on preset
  type IntervalOption = { value: number; label: string }
  const INTERVAL_OPTIONS: Record<string, IntervalOption[]> = {
    today: [
      { value: 5, label: '5 min' },
      { value: 10, label: '10 min' },
      { value: 15, label: '15 min' },
      { value: 30, label: '30 min' },
    ],
    yesterday: [
      { value: 5, label: '5 min' },
      { value: 10, label: '10 min' },
      { value: 15, label: '15 min' },
      { value: 30, label: '30 min' },
    ],
    'this-week': [
      { value: 15, label: '15 min' },
      { value: 30, label: '30 min' },
    ],
    'last-month': [
      { value: 15, label: '15 min' },
      { value: 30, label: '30 min' },
      { value: 60, label: '1 hour' },
      { value: 1440, label: '1 day' },
    ],
    'this-month': [
      { value: 15, label: '15 min' },
      { value: 30, label: '30 min' },
      { value: 60, label: '1 hour' },
      { value: 1440, label: '1 day' },
    ],
    'this-year': [
      { value: 1440, label: '1 day' },
      { value: 10080, label: '1 week' },
    ],
    'last-year': [
      { value: 1440, label: '1 day' },
      { value: 10080, label: '1 week' },
    ],
  }

  // Get default interval for preset (stored in state for persistence)
  const getDefaultInterval = (preset: string): number => {
    const defaults: Record<string, number> = {
      today: 5,
      yesterday: 5,
      'this-week': 15,
      'this-month': 1440,
      'last-month': 1440,
      'this-year': 1440,
      'last-year': 1440,
    }
    return defaults[preset] ?? 15
  }

  // Update dataInterval when activePreset changes
  useEffect(() => {
    setDataInterval(getDefaultInterval(activePreset))
  }, [activePreset])

  // Helper to get ISO date parts (YYYY-MM-DDTHH:mm) - always local timezone 00:00
  const getISODatePart = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}T00:00`
  }

  // Compute date range based on preset - all times are 00:00
  const computeDateRange = (preset: string): { start: string; end: string } => {
    const now = new Date()
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    )
    const tomorrowStart = new Date(todayStart)
    tomorrowStart.setDate(tomorrowStart.getDate() + 1)

    switch (preset) {
      case 'today':
        return {
          start: getISODatePart(todayStart),
          end: getISODatePart(tomorrowStart),
        }
      case 'yesterday': {
        const yesterday = new Date(todayStart)
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayNext = new Date(yesterday)
        yesterdayNext.setDate(yesterdayNext.getDate() + 1)
        return {
          start: getISODatePart(yesterday),
          end: getISODatePart(yesterdayNext),
        }
      }
      case 'this-week': {
        const dayOfWeek = now.getDay()
        const monday = new Date(todayStart)
        if (dayOfWeek === 0) {
          monday.setDate(monday.getDate() - 6)
        } else {
          monday.setDate(monday.getDate() - dayOfWeek + 1)
        }
        const weekNext = new Date(monday)
        weekNext.setDate(weekNext.getDate() + 7)
        return { start: getISODatePart(monday), end: getISODatePart(weekNext) }
      }
      case 'this-month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        const nextMonthStart = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          1,
        )
        return {
          start: getISODatePart(monthStart),
          end: getISODatePart(nextMonthStart),
        }
      }
      case 'last-month': {
        const lastMonthStart = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1,
        )
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
        const lastMonthNext = new Date(lastMonthEnd)
        lastMonthNext.setDate(lastMonthNext.getDate() + 1)
        return {
          start: getISODatePart(lastMonthStart),
          end: getISODatePart(lastMonthNext),
        }
      }
      case 'this-year': {
        const yearStart = new Date(now.getFullYear(), 0, 1)
        const nextYearStart = new Date(now.getFullYear() + 1, 0, 1)
        return {
          start: getISODatePart(yearStart),
          end: getISODatePart(nextYearStart),
        }
      }
      case 'last-year': {
        const lastYearStart = new Date(now.getFullYear() - 1, 0, 1)
        const thisYearStart = new Date(now.getFullYear(), 0, 1)
        return {
          start: getISODatePart(lastYearStart),
          end: getISODatePart(thisYearStart),
        }
      }
      default:
        return {
          start: getISODatePart(todayStart),
          end: getISODatePart(tomorrowStart),
        }
    }
  }

  // Generate timestamps from now going back 24 hours based on latest measurement
  const generatePredefinedTimestampsForLatest = (
    deviceMeasurements: any[],
    intervalMinutes: number,
  ): string[] => {
    if (!deviceMeasurements?.length) return []

    const sorted = [...deviceMeasurements].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )

    if (!sorted.length) return []

    const latestTimestamp = new Date(sorted[sorted.length - 1].timestamp)
    const startDate = new Date(latestTimestamp.getTime() - 24 * 60 * 60 * 1000)

    const timestamps: string[] = []
    let currentDate = new Date(startDate)

    while (currentDate <= latestTimestamp) {
      const year = currentDate.getFullYear()
      const month = String(currentDate.getMonth() + 1).padStart(2, '0')
      const day = String(currentDate.getDate()).padStart(2, '0')
      const hour = String(currentDate.getHours()).padStart(2, '0')
      const minute = String(currentDate.getMinutes()).padStart(2, '0')

      timestamps.push(`${year}-${month}-${day}T${hour}:${minute}`)
      currentDate.setTime(currentDate.getTime() + intervalMinutes * 60 * 1000)
    }

    return timestamps
  }

  // Generate predefined timestamps based on time range and interval
  const generatePredefinedTimestamps = (
    start: string,
    end: string,
    intervalMinutes: number,
  ): string[] => {
    const timestamps: string[] = []

    const [startDateStr, startTimeStr] = start.split('T')
    const [endDateStr, endTimeStr] = end.split('T')

    const parseToLocalDate = (dateStr: string, timeStr?: string): Date => {
      const [year, month, day] = dateStr.split('-').map(Number)
      const [hour = 0, minute = 0] = timeStr
        ? timeStr.split(':').map(Number)
        : [0, 0]
      return new Date(year, month - 1, day, hour, minute, 0, 0)
    }

    let currentDate = parseToLocalDate(startDateStr, startTimeStr)
    const endDate = parseToLocalDate(endDateStr, endTimeStr)

    const intervalMs = intervalMinutes * 60 * 1000

    while (currentDate < endDate) {
      const year = currentDate.getFullYear()
      const month = String(currentDate.getMonth() + 1).padStart(2, '0')
      const day = String(currentDate.getDate()).padStart(2, '0')
      const hour = String(currentDate.getHours()).padStart(2, '0')
      const minute = String(currentDate.getMinutes()).padStart(2, '0')

      timestamps.push(`${year}-${month}-${day}T${hour}:${minute}`)
      currentDate.setTime(currentDate.getTime() + intervalMs)
    }

    return timestamps
  }

  // Initialize time range on client side only
  useEffect(() => {
    const range = computeDateRange(activePreset)
    setTimeRange(range)
  }, [activePreset])

  // Map measurement type to API type
  const measurementApiMap: Record<
    MeasurementType,
    | 'current'
    | 'ln_voltage'
    | 'll_voltage'
    | 'active_power'
    | 'energy'
    | 'frequency'
    | 'reactive_power'
    | 'apparent_power'
  > = {
    current: 'current',
    ln_voltage: 'ln_voltage',
    ll_voltage: 'll_voltage',
    active_power: 'active_power',
    energy: 'energy',
    frequency: 'frequency',
    reactive_power: 'reactive_power',
    apparent_power: 'apparent_power',
  }

  // Format timestamp for display
  const formatTimestamp = (ts: string): { time: string; date: string } => {
    const match = ts.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
    if (!match) return { time: ts, date: '' }
    const [, year, month, day, hour, minute] = match
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const monthName = months[parseInt(month) - 1]
    const dateStr = `${monthName} ${parseInt(day)}, ${year}`
    const timeStr = `${hour}:${minute}`
    return { time: timeStr, date: dateStr }
  }

  // Fetch measurements data from API
  useEffect(() => {
    // Require at least one device selected
    if (!timeRange || selectedDevices.length === 0) return

    const fetchMeasurements = async () => {
      if (!timeRange || selectedDevices.length === 0) return

      try {
        const apiType = measurementApiMap[measurementType]

        if (!apiType) {
          throw new Error(
            `Invalid measurementType: ${measurementType}. API type not found in mapping.`,
          )
        }

        const startTime = timeRange?.start || ''
        const endTime = timeRange?.end || ''

        // Fetch data for all selected devices
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/monitoring/measurements`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              device_names: selectedDevices,
              types: [apiType],
              start_time: startTime,
              end_time: endTime,
              interval: `${dataInterval}m`,
            }),
          },
        )

        const data = await response.json()

        // Get raw measurements for latest mode calculation
        const rawMeasurements = data.data?.devices?.flatMap((d: any) => d.measurements || []) || []

        // Generate timestamps based on view mode
        let predefinedTimestamps: string[]
        if (viewMode === 'latest' && rawMeasurements.length > 0) {
          predefinedTimestamps = generatePredefinedTimestampsForLatest(
            rawMeasurements,
            dataInterval
          )
        } else {
          predefinedTimestamps = generatePredefinedTimestamps(
            timeRange.start,
            timeRange.end,
            dataInterval,
          )
        }

        if (!data.success || !data.data?.devices?.length) {
          if (data.error && !data.success) {
            console.error('Failed to fetch measurements:', data.error)
          }
          const emptyRows = predefinedTimestamps.map((ts) => {
            const { time, date } = formatTimestamp(ts)
            const values: Record<string, number | null> = {}
            selectedDevices.forEach(device => {
              values[device] = null
            })
            return {
              timestamp: ts,
              formattedTime: time,
              formattedDate: date,
              values,
            }
          })
          setTableData(viewMode === 'latest' ? emptyRows.filter(() => false) : emptyRows)
          setCurrentValue(0)
          return
        }

        // Create a map of measurement data for quick lookup (indexed by timestamp) per device
        const deviceData: Record<string, any[]> = {}
        data.data.devices.forEach((d: any) => {
          deviceData[d.device_name] = d.measurements || []
        })

        // Helper function to get value based on measurement type
        const getMeasurementValue = (m: any): number | null => {
          if (measurementType === 'current') {
            return m.current?.Iavg_A ?? null
          } else if (measurementType === 'ln_voltage') {
            return m.ln_voltage?.Vnavg_V ?? null
          } else if (measurementType === 'll_voltage') {
            const vData = m.ll_voltage
            return vData?.Vlavg_V ?? vData?.V12 ?? null
          } else if (measurementType === 'active_power') {
            return m.active_power?.Psum_kW ?? null
          } else if (measurementType === 'frequency') {
            return m.frequency?.Freq_Hz ?? null
          } else if (measurementType === 'reactive_power') {
            return m.reactive_power?.Qsum_kvar ?? null
          } else if (measurementType === 'apparent_power') {
            return m.apparent_power?.Ssum_kVA ?? null
          } else {
            return m.energy?.EP_TOTAL_kWh ?? null
          }
        }

        const values: (number | null)[] = []
        const TOLERANCE_MS = dataInterval * 60 * 1000

        const rows: TableRow[] = []

        predefinedTimestamps.forEach((ts) => {
          const targetDate = new Date(ts).getTime()
          const { time, date } = formatTimestamp(ts)

          const rowValues: Record<string, number | null> = {}

          selectedDevices.forEach(deviceName => {
            const measurements = deviceData[deviceName] || []

            // Find measurement closest to our predefined timestamp
            let closestMeasurement: any = null
            let closestDiff = Infinity

            measurements.forEach((m: any) => {
              const mTime = new Date(m.timestamp).getTime()
              const diff = Math.abs(mTime - targetDate)

              if (diff < closestDiff && diff <= TOLERANCE_MS) {
                closestDiff = diff
                closestMeasurement = m
              }
            })

            rowValues[deviceName] = closestMeasurement ? getMeasurementValue(closestMeasurement) : null
          })

          rows.push({
            timestamp: ts,
            formattedTime: time,
            formattedDate: date,
            values: rowValues,
          })

          // For currentValue, use the last selected device's value
          const lastDevice = selectedDevices[selectedDevices.length - 1]
          values.push(rowValues[lastDevice])
        })

        const hasData = values.some((v) => v !== null)

        if (viewMode === 'latest') {
          // In latest mode, only show the single most recent row with data
          const rowsWithData = rows.filter(row => {
            return selectedDevices.some(device => row.values[device] !== null)
          })

          if (rowsWithData.length > 0) {
            const latestRow = rowsWithData[rowsWithData.length - 1]
            setTableData([latestRow])

            // Get value from last selected device
            const lastDevice = selectedDevices[selectedDevices.length - 1]
            setCurrentValue(latestRow.values[lastDevice] ?? 0)
          } else {
            setTableData([])
            setCurrentValue(0)
          }
        } else {
          setTableData(rows)
          setCurrentValue(
            hasData ? (values.filter((v) => v !== null)[values.length - 1] ?? 0) : 0
          )
        }
      } catch (error) {
        console.error('Failed to fetch measurements:', error)

        if (viewMode === 'latest') {
          setTableData([])
          setCurrentValue(0)
          return
        }

        const emptyTimestamps = generatePredefinedTimestamps(
          timeRange?.start || new Date().toISOString(),
          timeRange?.end || new Date().toISOString(),
          dataInterval,
        )
        const emptyRows = emptyTimestamps.map((ts) => {
          const { time, date } = formatTimestamp(ts)
          const values: Record<string, number | null> = {}
          selectedDevices.forEach(device => {
            values[device] = null
          })
          return {
            timestamp: ts,
            formattedTime: time,
            formattedDate: date,
            values,
          }
        })
        setTableData(emptyRows)
        setCurrentValue(0)
      }
    }

    fetchMeasurements()
  }, [selectedDevices, measurementType, dataInterval, timeRange, viewMode])

  const config = MEASUREMENT_CONFIG[measurementType] || MEASUREMENT_CONFIG.current

  // Check if no devices selected
  const noDevicesSelected = selectedDevices.length === 0

  return (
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
          {noDevicesSelected && (
            <div
              style={{
                fontSize: '0.875rem',
                color: 'var(--muted)',
                marginBottom: '0.5rem',
              }}
            >
              Click on devices to select them
            </div>
          )}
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
            deviceTree.map((node) => (
              <DeviceTreeNode
                key={node.id}
                node={node}
                selectedDevices={selectedDevices}
                setSelectedDevices={setSelectedDevices}
                expandedNodes={expandedNodes}
                setExpandedNodes={setExpandedNodes}
              />
            ))
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="analysis-main">
        {/* Status Bar */}
        <section className="card rv" style={{ '--d': '80ms', '--i': 0 } as any}>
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
                  {selectedDevices.length === 0
                    ? 'Select Device'
                    : selectedDevices.join(', ')}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Measurement Type Buttons */}
              <div
                style={{
                  display: 'flex',
                  gap: '0.25rem',
                  background: 'var(--soft)',
                  padding: '0.25rem',
                  borderRadius: '4px',
                }}
              >
                {(
                  [
                    { key: 'current', label: 'Current', unit: 'A' },
                    { key: 'ln_voltage', label: 'LN Voltage', unit: 'V' },
                    { key: 'll_voltage', label: 'LL Voltage', unit: 'V' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => setMeasurementType(btn.key)}
                    style={{
                      padding: '0.25rem 0.5rem',
                      background:
                        measurementType === btn.key
                          ? 'var(--accent)'
                          : 'transparent',
                      color:
                        measurementType === btn.key ? '#fff' : 'var(--muted)',
                      border: 'none',
                      borderRadius: '2px',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
                {/* Divider between LL Voltage and Active Power */}
                <div
                  style={{
                    width: '1px',
                    height: '48px',
                    background: '#EF6537',
                    margin: '0 0.5rem',
                  }}
                />
                {(
                  [
                    { key: 'active_power', label: 'Active Power', unit: 'kW' },
                    {
                      key: 'reactive_power',
                      label: 'Reactive Power',
                      unit: 'kvar',
                    },
                    {
                      key: 'apparent_power',
                      label: 'Apparent Power',
                      unit: 'kVA',
                    },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => setMeasurementType(btn.key)}
                    style={{
                      padding: '0.25rem 0.5rem',
                      background:
                        measurementType === btn.key
                          ? 'var(--accent)'
                          : 'transparent',
                      color:
                        measurementType === btn.key ? '#fff' : 'var(--muted)',
                      border: 'none',
                      borderRadius: '2px',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
                {/* Divider between Active Power and Energy */}
                <div
                  style={{
                    width: '1px',
                    height: '48px',
                    background: '#EF6537',
                    margin: '0 0.5rem',
                  }}
                />
                {(
                  [
                    { key: 'energy', label: 'Energy', unit: 'kWh' },
                    { key: 'frequency', label: 'Frequency', unit: 'Hz' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => setMeasurementType(btn.key)}
                    style={{
                      padding: '0.25rem 0.5rem',
                      background:
                        measurementType === btn.key
                          ? 'var(--accent)'
                          : 'transparent',
                      color:
                        measurementType === btn.key ? '#fff' : 'var(--muted)',
                      border: 'none',
                      borderRadius: '2px',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                    }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Interval Select - Hidden in latest mode */}
              {viewMode === 'normal' && (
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
                  {(
                    INTERVAL_OPTIONS[activePreset] || INTERVAL_OPTIONS['today']
                  ).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}

              {/* Date Preset Selector - Hidden in latest mode */}
              {viewMode === 'normal' && (
                <select
                  value={activePreset}
                  onChange={(e) => setActivePreset(e.target.value)}
                  style={{
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    border: '1px solid var(--border)',
                    background: 'var(--soft)',
                    fontSize: '0.75rem',
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    marginRight: '0.5rem',
                  }}
                >
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="this-week">This Week</option>
                  <option value="this-month">This Month</option>
                  <option value="last-month">Last Month</option>
                  <option value="this-year">This Year</option>
                  <option value="last-year">Last Year</option>
                </select>
              )}

              {/* View Mode Toggle - Always visible */}
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value as 'normal' | 'latest')}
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
                <option value="normal">Normal</option>
                <option value="latest">Latest Data</option>
              </select>

              {/* Time Range Inputs - Hidden in latest mode */}
              {viewMode === 'normal' && (
                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <label
                      style={{ fontSize: '0.625rem', color: 'var(--muted)' }}
                    >
                      Start
                    </label>
                    <input
                      type="date"
                      value={timeRange?.start?.slice(0, 10) || ''}
                      onChange={(e) => {
                        const date = e.target.value
                        if (date && timeRange) {
                          setTimeRange({ ...timeRange, start: `${date}T00:00` })
                        }
                      }}
                      style={{
                        padding: '0.25rem',
                        borderRadius: '4px',
                        border: '1px solid var(--border)',
                        fontSize: '0.7rem',
                        width: '120px',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    <label
                      style={{ fontSize: '0.625rem', color: 'var(--muted)' }}
                    >
                      End
                    </label>
                    <input
                      type="date"
                      value={timeRange?.end?.slice(0, 10) || ''}
                      onChange={(e) => {
                        const date = e.target.value
                        if (date && timeRange) {
                          setTimeRange({ ...timeRange, end: `${date}T00:00` })
                        }
                      }}
                      style={{
                        padding: '0.25rem',
                        borderRadius: '4px',
                        border: '1px solid var(--border)',
                        fontSize: '0.7rem',
                        width: '120px',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Table Section */}
        <section className="card rv" style={{ '--d': '60ms', '--i': 0 } as any}>
          <div style={{ padding: '1rem' }}>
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
                {config.label}
                {selectedDevices.length > 1 && (
                  <span style={{ fontSize: '0.625rem', opacity: 0.7 }}>
                    ({selectedDevices.length} devices)
                  </span>
                )}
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
                {currentValue.toFixed(1)}
                <span
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: 400,
                    color: 'var(--muted)',
                    marginLeft: '0.3rem',
                  }}
                >
                  {config.unit}
                </span>
              </div>
            </div>
            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.75rem',
              }}
            >
              <span>{config.range}</span>
              <span>•</span>
              <span>{viewMode === 'latest' ? 'Latest data' : `Showing ${tableData.length} rows`}</span>
            </div>

            {/* Data Table */}
            <div
              style={{
                width: '100%',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                overflow: 'hidden',
                background: 'var(--card)',
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: 'var(--soft)',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <th
                      style={{
                        padding: '0.75rem 1rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: 'var(--ink)',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      Time
                    </th>
                    <th
                      style={{
                        padding: '0.75rem 1rem',
                        textAlign: 'left',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: 'var(--ink)',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      Date
                    </th>
                    {selectedDevices.map((deviceName) => {
                      const devInfo = deviceInfo.find(d => d.name === deviceName)
                      return (
                        <th
                          key={deviceName}
                          style={{
                            padding: '0.75rem 1rem',
                            textAlign: 'right',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'var(--ink)',
                            borderBottom: '1px solid var(--border)',
                          }}
                        >
                          <span
                            style={{
                              display: 'inline-block',
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: devInfo?.color || '#667eea',
                              marginRight: '0.25rem',
                            }}
                          />
                          {deviceName.split(' ')[0]}
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, idx) => (
                    <tr
                      key={row.timestamp}
                      style={{
                        borderBottom: idx < tableData.length - 1 ? '1px solid var(--border)' : 'none',
                      }}
                    >
                      <td
                        style={{
                          padding: '0.75rem 1rem',
                          fontSize: '0.875rem',
                          borderBottom: '1px solid var(--border)',
                        }}
                      >
                        {row.formattedTime}
                      </td>
                      <td
                        style={{
                          padding: '0.75rem 1rem',
                          fontSize: '0.75rem',
                          color: 'var(--muted)',
                          borderBottom: '1px solid var(--border)',
                        }}
                      >
                        {row.formattedDate}
                      </td>
                      {selectedDevices.map((deviceName) => (
                        <td
                          key={deviceName}
                          style={{
                            padding: '0.75rem 1rem',
                            textAlign: 'right',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            borderBottom: '1px solid var(--border)',
                          }}
                        >
                          {row.values[deviceName] !== null ? row.values[deviceName]?.toFixed(2) : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}