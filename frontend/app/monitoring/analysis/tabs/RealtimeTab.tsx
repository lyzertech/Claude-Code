'use client'

import { useState, useEffect, useRef } from 'react'
import Icon from '@/components/Icon'
import '@/styles/analysis-responsive.css'
import { TreeNode } from '../components/monitoring-types'
import { useDeviceTree } from '../components/useDeviceTree'
import { DeviceTreeNode } from '../components/DeviceTreeNode'
import * as echarts from 'echarts'

export type MeasurementType =
  | 'current'
  | 'ln_voltage'
  | 'll_voltage'
  | 'active_power'
  | 'energy'
  | 'frequency'
  | 'reactive_power'
  | 'apparent_power'

export interface ChartData {
  timestamps: string[]
  values: (number | null)[]
}

// Chart configuration constants
const MEASUREMENT_CONFIG = {
  current: {
    label: 'Current',
    unit: 'A',
    range: '3-Phase Avg',
    color: 'rgba(240, 147, 251, 0.8)',
  },
  ln_voltage: {
    label: 'LN Voltage',
    unit: 'V',
    range: '3-Phase Avg',
    color: 'rgba(102, 126, 234, 0.8)',
  },
  ll_voltage: {
    label: 'LL Voltage',
    unit: 'V',
    range: '3-Phase Avg',
    color: 'rgba(255, 152, 158, 0.8)',
  },
  active_power: {
    label: 'Active Power',
    unit: 'kW',
    range: '3-Phase Avg',
    color: 'rgba(17, 205, 152, 0.8)',
  },
  energy: {
    label: 'Energy',
    unit: 'kWh',
    range: 'Total kWh',
    color: 'rgba(255, 154, 158, 0.8)',
  },
  frequency: {
    label: 'Frequency',
    unit: 'Hz',
    range: 'System',
    color: 'rgba(255, 99, 132, 0.8)',
  },
  reactive_power: {
    label: 'Reactive Power',
    unit: 'kvar',
    range: '3-Phase Avg',
    color: 'rgba(255, 193, 7, 0.8)',
  },
  apparent_power: {
    label: 'Apparent Power',
    unit: 'kVA',
    range: '3-Phase Avg',
    color: 'rgba(156, 39, 176, 0.8)',
  },
} as const

interface RealtimeTabProps {
  selectedDevice: string | null
  setSelectedDevice: (deviceId: string | null) => void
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

export default function RealtimeTab({
  selectedDevice,
  setSelectedDevice,
  expandedNodes,
  setExpandedNodes,
  dataInterval,
  setDataInterval,
  deviceTree,
  setDeviceTree,
  loadingTree,
  setLoadingTree,
  measurementType,
  setMeasurementType,
}: RealtimeTabProps) {
  // Fetch data from API and build device tree
  // Hook akan auto-expand facility pertama via callback setExpandedNodes
  useDeviceTree(setLoadingTree, setDeviceTree, setExpandedNodes)

  // Chart data state
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [currentValue, setCurrentValue] = useState(45.3)
  const [timeRange, setTimeRange] = useState<{
    start: string
    end: string
  } | null>(null)
  const [activePreset, setActivePreset] = useState('today')
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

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
    // Gunakan timezone lokal untuk menghitung hari ini
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    )
    const tomorrowStart = new Date(todayStart)
    tomorrowStart.setDate(tomorrowStart.getDate() + 1)

    switch (preset) {
      case 'today':
        // Today: today 00:00 until tomorrow 00:00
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
        // Week starts from Monday (day 1)
        const dayOfWeek = now.getDay() // 0 = Sunday, 1 = Monday, etc.
        const monday = new Date(todayStart)
        // If today is Sunday (0), go back 6 days, else go back to Monday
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

  // Generate predefined timestamps based on time range and interval
  const generatePredefinedTimestamps = (
    start: string,
    end: string,
    intervalMinutes: number,
  ): string[] => {
    const timestamps: string[] = []

    // Parse start and end as LOCAL time (not UTC)
    // start format: "YYYY-MM-DDTHH:mm" (e.g., "2026-12-05T00:00")
    const [startDateStr, startTimeStr] = start.split('T')
    const [endDateStr, endTimeStr] = end.split('T')

    const parseToLocalDate = (dateStr: string, timeStr?: string): Date => {
      const [year, month, day] = dateStr.split('-').map(Number)
      // timeStr format: "HH:mm" or undefined
      const [hour = 0, minute = 0] = timeStr
        ? timeStr.split(':').map(Number)
        : [0, 0]
      // Create date in LOCAL timezone
      return new Date(year, month - 1, day, hour, minute, 0, 0)
    }

    let currentDate = parseToLocalDate(startDateStr, startTimeStr)
    const endDate = parseToLocalDate(endDateStr, endTimeStr)

    const intervalMs = intervalMinutes * 60 * 1000

    while (currentDate < endDate) {
      // Format back to YYYY-MM-DDTHH:mm format (local time) - matches input format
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

  // Initialize chart on mount
  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)
    const chart = chartInstance.current

    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      grid: { left: 10, right: 35, top: 10, bottom: 50 },
      xAxis: {
        type: 'category',
        show: true,
        axisLabel: {
          show: true,
          rotate: -45,
          margin: 8,
          fontSize: 11,
          color: '#666',
        },
        axisLine: { show: false },
        axisTick: { show: false },
        data: [],
      },
      yAxis: {
        type: 'value',
        show: false,
        axisLabel: {
          show: true,
          formatter: '{value}' as any,
          color: '#666',
          fontSize: 11,
        },
        splitNumber: 5,
      },
      series: [],
    }

    chart.setOption(option)

    return () => {
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [])

  // Update chart when data changes - with animation reset
  useEffect(() => {
    if (!chartInstance.current || !chartData) return

    // Reset chart to trigger animation from scratch
    const chart = chartInstance.current
    chart.clear()

    const values = chartData.values || []
    const timestamps = chartData.timestamps
    const config = MEASUREMENT_CONFIG[measurementType]

    // Calculate Y-Axis range with margin (±10% from data range, rounded)
    const numericValues = values.filter((v): v is number => v !== null)
    if (numericValues.length === 0) {
      // Default range if no data
      var yMin = 0
      var yMax = 100
    } else {
      const dataMin = Math.min(...numericValues)
      const dataMax = Math.max(...numericValues)
      const range = dataMax - dataMin
      const margin = range * 0.1 // 10% margin
      const rawMin = dataMin - margin
      const rawMax = dataMax + margin
      var yMin = Math.max(0, Math.floor(rawMin)) // Round down to nearest integer
      var yMax = Math.ceil(rawMax) // Round up to nearest integer
    }

    // Format timestamps for display with 2-line format:
    // Line 1: HH:mm
    // Line 2: Month DD, YYYY (e.g., Dec 30, 2026)
    const displayTimestamps = timestamps.map((ts: string) => {
      // Parse ISO timestamp without timezone conversion
      const match = ts.match(
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/,
      )
      if (!match) return ts
      const [, year, month, day, hour, minute] = match
      const months = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ]
      const monthName = months[parseInt(month) - 1]
      const dateStr = `${monthName} ${parseInt(day)}, ${year}`
      const timeStr = `${hour}:${minute}`
      return `${timeStr}\n${dateStr}`
    })

    const option: echarts.EChartsOption = {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 2000,
      animationEasing: 'cubicOut',
      animationThreshold: 3000,
      animationDurationUpdate: 1000,
      grid: { left: 10, right: 10, top: 10, bottom: 100 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          const point = params[0]
          const ts = timestamps[point.dataIndex]
          const match = ts.match(
            /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/,
          )
          if (!match) return config.label
          const months = [
            'Jan',
            'Feb',
            'Mar',
            'Apr',
            'May',
            'Jun',
            'Jul',
            'Aug',
            'Sep',
            'Oct',
            'Nov',
            'Dec',
          ]
          const [, year, month, day, hour, minute] = match
          const monthName = months[parseInt(month) - 1]
          const dateStr = `${monthName} ${parseInt(day)}, ${year}`
          const timeStr = `${hour}:${minute}`
          const value =
            typeof point.value === 'number' ? point.value.toFixed(2) : 'N/A'
          return `<div style="padding: 10px;">
            <div style="font-size: 13px; font-weight: 500; margin-bottom: 6px;">${config.label}</div>
            <div style="font-size: 11px; color: #666; line-height: 1.3;">${timeStr}<br>${dateStr}</div>
            <div style="font-size: 14px; font-weight: 600; margin-top: 6px; color: #333;">${value} ${config.unit}</div>
          </div>`
        },
      },
      dataZoom: [
        {
          type: 'slider',
          xAxisIndex: 0,
          start: 0,
          end: 100,
          bottom: 10,
          height: 30,
          handleStyle: {
            color: '#666',
          },
          textStyle: {
            fontSize: 11,
            color: '#999',
          },
        },
        {
          type: 'inside',
          xAxisIndex: 0,
          start: 0,
          end: 100,
        },
      ],
      xAxis: {
        type: 'category',
        show: true,
        axisLabel: {
          show: true,
          margin: 14,
          fontSize: 11,
          color: '#666',
        },
        axisLine: { show: false },
        axisTick: { show: false },
        data: displayTimestamps,
      },
      yAxis: {
        type: 'value',
        show: true,
        min: yMin,
        max: yMax,
        axisLabel: {
          formatter: '{value}' as any,
          color: '#666',
          fontSize: 11,
        },
        splitNumber: 5,
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: config.label,
          type: 'line',
          smooth: true,
          showSymbol: true,
          symbol: 'circle',
          symbolSize: 4,
          connectEmpty: false, // Show gaps in the line where data is null
          data: values,
          lineStyle: { width: 2, color: config.color },
          itemStyle: { color: config.color },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: config.color.replace('0.8', '0.3') },
                { offset: 1, color: config.color.replace('0.8', '0.05') },
              ],
            },
          },
        },
      ] as any,
    }

    chartInstance.current?.setOption(option)
  }, [chartData, measurementType, dataInterval])

  // Fetch measurements data from API
  useEffect(() => {
    if (!selectedDevice || !timeRange) return

    const fetchMeasurements = async () => {
      if (!selectedDevice || !timeRange) return

      try {
        const apiType = measurementApiMap[measurementType]

        // Debug: validate apiType
        if (!apiType) {
          throw new Error(
            `Invalid measurementType: ${measurementType}. API type not found in mapping.`,
          )
        }

        // Format datetime - treat as local time (WIB/UTC+7)
        // Input format: YYYY-MM-DDTHH:mm -> send to backend as local time
        // Backend will handle timezone conversion
        const startTime = timeRange?.start || ''
        const endTime = timeRange?.end || ''

        const requestBody = {
          device_names: [selectedDevice],
          types: [apiType],
          start_time: startTime,
          end_time: endTime,
          interval: `${dataInterval}m`,
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/monitoring/measurements`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody),
          },
        )

        const data = await response.json()

        // Always generate predefined timestamps for X-axis
        const predefinedTimestamps = generatePredefinedTimestamps(
          timeRange.start,
          timeRange.end,
          dataInterval,
        )

        // Handle API error or no data - show empty chart with predefined timestamps
        if (!data.success || !data.data?.devices?.length) {
          // Only log error if there's an actual error message (not just no data)
          if (data.error && !data.success) {
            console.error('Failed to fetch measurements:', data.error)
          }
          const emptyValues = predefinedTimestamps.map(() => null)
          setChartData({
            timestamps: predefinedTimestamps,
            values: emptyValues,
          })
          setCurrentValue(0)
          return
        }

        // Process response data from measurement API
        const device = data.data.devices?.find(
          (d: any) => d.device_name === selectedDevice,
        )

        // If device not found but we have other devices, use predefined timestamps with nulls
        if (!device) {
          const emptyValues = predefinedTimestamps.map(() => null)
          setChartData({
            timestamps: predefinedTimestamps,
            values: emptyValues,
          })
          setCurrentValue(0)
          return
        }

        // Create a map of measurement data for quick lookup (indexed by timestamp)
        const measurementMap = new Map<string, any>()
        device.measurements.forEach((m: any) => {
          measurementMap.set(m.timestamp, m)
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

        // Build chart data: merge predefined timestamps with available measurements
        // Match by finding closest measurement within a small tolerance
        const values: (number | null)[] = []
        const TOLERANCE_MS = dataInterval * 60 * 1000 // Allow within interval

        predefinedTimestamps.forEach((ts) => {
          const targetDate = new Date(ts).getTime()

          // Find measurement with timestamp closest to our predefined timestamp
          let closestMeasurement: any = null
          let closestDiff = Infinity

          device.measurements.forEach((m: any) => {
            const mTime = new Date(m.timestamp).getTime()
            const diff = Math.abs(mTime - targetDate)

            if (diff < closestDiff && diff <= TOLERANCE_MS) {
              closestDiff = diff
              closestMeasurement = m
            }
          })

          if (closestMeasurement) {
            const value = getMeasurementValue(closestMeasurement)
            values.push(value)
          } else {
            // No data for this timestamp - show as gap (null)
            values.push(null)
          }
        })

        // Check if we have any data values
        const hasData = values.some((v) => v !== null)
        setChartData({ timestamps: predefinedTimestamps, values })
        setCurrentValue(
          hasData
            ? (values.filter((v) => v !== null)[values.length - 1] ?? 0)
            : 0,
        )
      } catch (error) {
        console.error('Failed to fetch measurements:', error)
        // Show empty chart with predefined timestamps on error
        const emptyTimestamps = generatePredefinedTimestamps(
          timeRange?.start || new Date().toISOString(),
          timeRange?.end || new Date().toISOString(),
          dataInterval,
        )
        const emptyValues = emptyTimestamps.map(() => null)
        setChartData({ timestamps: emptyTimestamps, values: emptyValues })
        setCurrentValue(0)
      }
    }

    fetchMeasurements()
  }, [selectedDevice, measurementType, dataInterval, timeRange])

  const config = MEASUREMENT_CONFIG[measurementType]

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
                selectedDevice={selectedDevice}
                setSelectedDevice={setSelectedDevice}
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

              {/* Interval Select */}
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

              {/* Date Preset Selector - Like Interval Select */}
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

              {/* Time Range Inputs */}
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
            </div>
          </div>
        </section>

        {/* Chart Section - Integrated metric display */}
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
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <span
                style={{
                  fontSize: '0.625rem',
                  color: 'var(--muted)',
                }}
              >
                {config.range}
              </span>
            </div>
            <div
              ref={chartRef}
              style={{ width: '100%', height: '310px', marginTop: '0.75rem' }}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
