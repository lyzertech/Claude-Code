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
  series: Array<{
    name: string
    data: (number | null)[]
  }>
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

interface RealtimeTabProps {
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

export default function RealtimeTab({
  selectedDevices = [],  // Changed: default to empty array
  setSelectedDevices,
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
  useDeviceTree(setLoadingTree, setDeviceTree, setExpandedNodes)

  // Chart data state
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [currentValue, setCurrentValue] = useState(45.3)
  const [timeRange, setTimeRange] = useState<{
    start: string
    end: string
  } | null>(null)
  const [activePreset, setActivePreset] = useState('today')
  const [viewMode, setViewMode] = useState<'normal' | 'latest'>('normal')
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo[]>([])
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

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

    const chart = chartInstance.current
    chart.clear()

    const timestamps = chartData.timestamps
    const config = MEASUREMENT_CONFIG[measurementType]

    // Calculate Y-Axis range across all series
    const allValues = chartData.series.flatMap(s => s.data.filter(v => v !== null) as number[])
    let yMin = 0
    let yMax = 100

    if (allValues.length > 0) {
      const dataMin = Math.min(...allValues)
      const dataMax = Math.max(...allValues)
      const range = dataMax - dataMin
      const margin = range * 0.1
      yMin = Math.max(0, Math.floor(dataMin - margin))
      yMax = Math.ceil(dataMax + margin)
    }

    // Format timestamps for display
    const displayTimestamps = timestamps.map((ts: string) => {
      const match = ts.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
      if (!match) return ts
      const [, year, month, day, hour, minute] = match
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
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
        formatter: function(params: any) {
          const ts = timestamps[params[0].dataIndex]
          const match = ts.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
          if (!match) return config.label
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
          const [, year, month, day, hour, minute] = match
          const monthName = months[parseInt(month) - 1]
          const dateStr = `${monthName} ${parseInt(day)}, ${year}`
          const timeStr = `${hour}:${minute}`

          // Build tooltip for all series (devices)
          let tooltip = `<div style="padding: 10px;">
            <div style="font-size: 13px; font-weight: 500; margin-bottom: 6px;">${config.label}</div>
            <div style="font-size: 11px; color: #666; line-height: 1.3;">${timeStr}<br>${dateStr}</div>`

          params.forEach((param: any, idx: number) => {
            const deviceName = param.seriesName || selectedDevices[idx] || `Device ${idx + 1}`
            const color = DEVICE_COLORS[idx % DEVICE_COLORS.length] || '#667eea'
            const value = typeof param.value === 'number' ? param.value.toFixed(2) : 'N/A'
            tooltip += `<div style="font-size: 14px; font-weight: 600; margin-top: 6px; color: ${color};">
              ${deviceName} - ${value} ${config.unit}
            </div>`
          })

          tooltip += '</div>'
          return tooltip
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
          handleStyle: { color: '#666' },
          textStyle: { fontSize: 11, color: '#999' },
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
        axisLabel: { show: true, margin: 14, fontSize: 11, color: '#666' },
        axisLine: { show: false },
        axisTick: { show: false },
        data: displayTimestamps,
      },
      yAxis: {
        type: 'value',
        show: true,
        min: yMin,
        max: yMax,
        axisLabel: { formatter: '{value}' as any, color: '#666', fontSize: 11 },
        splitNumber: 5,
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: chartData.series.map(s => ({
        name: s.name,
        type: 'line',
        smooth: true,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 4,
        connectEmpty: false,
        data: s.data,
        lineStyle: {
          width: 2,
          color: DEVICE_COLORS[selectedDevices.indexOf(s.name) % DEVICE_COLORS.length] || '#667eea',
          opacity: 0.9
        },
        itemStyle: {
          color: DEVICE_COLORS[selectedDevices.indexOf(s.name) % DEVICE_COLORS.length] || '#667eea'
        },
      })),
    }

    chartInstance.current?.setOption(option)
  }, [chartData, measurementType, dataInterval, selectedDevices])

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

        // Handle API error or no data
        if (!data.success || !data.data?.devices?.length) {
          if (data.error && !data.success) {
            console.error('Failed to fetch measurements:', data.error)
          }

          if (viewMode === 'latest') {
            setChartData({ timestamps: [], series: [] })
            setCurrentValue(0)
            return
          }

          const emptySeries = selectedDevices.map(device => ({
            name: device,
            data: predefinedTimestamps.map(() => null)
          }))
          setChartData({ timestamps: predefinedTimestamps, series: emptySeries })
          setCurrentValue(0)
          return
        }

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

        // Build chart data for all selected devices
        const toleranceMs = dataInterval * 60 * 1000

        const series = selectedDevices.map(deviceName => {
          const device = data.data.devices?.find((d: any) => d.device_name === deviceName)
          const measurements = device?.measurements || []

          const values: (number | null)[] = []

          predefinedTimestamps.forEach(ts => {
            const targetDate = new Date(ts).getTime()

            // Find measurement closest to our predefined timestamp
            let closestMeasurement: any = null
            let closestDiff = Infinity

            measurements.forEach((m: any) => {
              const mTime = new Date(m.timestamp).getTime()
              const diff = Math.abs(mTime - targetDate)

              if (diff < closestDiff && diff <= toleranceMs) {
                closestDiff = diff
                closestMeasurement = m
              }
            })

            values.push(closestMeasurement ? getMeasurementValue(closestMeasurement) : null)
          })

          return { name: deviceName, data: values }
        })

        // Calculate current value (average across all selected devices or last one)
        const allValues = series.flatMap(s => s.data.filter(v => v !== null) as number[])
        const hasData = allValues.length > 0

        if (viewMode === 'latest') {
          // In latest mode, filter out rows where all devices have null
          const filteredTimestamps: string[] = []
          const filteredSeries = series.map(s => ({ name: s.name, data: [] as (number | null)[] }))

          predefinedTimestamps.forEach((ts, idx) => {
            const hasAnyData = series.some(s => s.data[idx] !== null)
            if (hasAnyData) {
              filteredTimestamps.push(ts)
              series.forEach((s, sidx) => {
                filteredSeries[sidx].data.push(s.data[idx])
              })
            }
          })

          const finalSeries = filteredSeries
          setChartData({
            timestamps: filteredTimestamps,
            series: finalSeries
          })
          setCurrentValue(hasData ? (allValues[allValues.length - 1] ?? 0) : 0)
        } else {
          setChartData({ timestamps: predefinedTimestamps, series })
          setCurrentValue(
            hasData ? (allValues[allValues.length - 1] ?? 0) : 0
          )
        }
      } catch (error) {
        console.error('Failed to fetch measurements:', error)

        if (viewMode === 'latest') {
          setChartData({ timestamps: [], series: [] })
          setCurrentValue(0)
          return
        }

        const emptyTimestamps = generatePredefinedTimestamps(
          timeRange?.start || new Date().toISOString(),
          timeRange?.end || new Date().toISOString(),
          dataInterval,
        )
        const emptySeries = selectedDevices.map(device => ({
          name: device,
          data: emptyTimestamps.map(() => null)
        }))
        setChartData({ timestamps: emptyTimestamps, series: emptySeries })
        setCurrentValue(0)
      }
    }

    fetchMeasurements()
  }, [selectedDevices, measurementType, dataInterval, timeRange, viewMode])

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
          {selectedDevices.length === 0 && (
            <div
              style={{
                fontSize: '0.8125rem',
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

              {/* Date Preset Selector - Like Interval Select */}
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

              {/* View Mode Toggle - Always visible (DISABLED) */}
              {/*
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
              */}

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