'use client'

import { useState, useEffect, useRef } from 'react'
import Icon from '@/components/Icon'
import '@/styles/analysis-responsive.css'
import { TreeNode } from '../components/monitoring-types'
import { useDeviceTree } from '../components/useDeviceTree'
import { DeviceTreeNode } from '../components/DeviceTreeNode'
import * as echarts from 'echarts'

export type MeasurementType = 'current' | 'voltage' | 'power' | 'energy'

export interface ChartData {
  timestamps: string[]
  values: (number | null)[]
}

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
  useDeviceTree(setLoadingTree, setDeviceTree, setExpandedNodes)

  // Chart data state for Current metric
  const [chartData, setChartData] = useState<ChartData | null>(null)
  const [currentValue, setCurrentValue] = useState(45.3)
  const [timeRange, setTimeRange] = useState<{ start: string; end: string } | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  // Initialize time range on client side only
  useEffect(() => {
    const now = new Date()
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000)
    setTimeRange({
      start: twoHoursAgo.toISOString().slice(0, 16),
      end: now.toISOString().slice(0, 16),
    })
  }, [])

  // Map measurement type to API type
  const measurementApiMap: Record<MeasurementType, 'current' | 'voltage' | 'power' | 'energy'> = {
    current: 'current',
    voltage: 'voltage',
    power: 'power',
    energy: 'energy',
  }

  // Initialize chart on mount
  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)
    const chart = chartInstance.current

    const option: echarts.EChartsOption = {
      grid: { left: 0, right: 0, top: 5, bottom: 5 },
      xAxis: {
        type: 'category',
        show: false,
        data: [],
      },
      yAxis: {
        type: 'value',
        show: false,
      },
      series: [],
    }

    chart.setOption(option)

    return () => {
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [])

  // Update chart when data changes
  useEffect(() => {
    if (!chartInstance.current || !chartData) return

    const values = chartData.values || []
    const timestamps = chartData.timestamps
    // Format timestamps for display (HH:mm)
    const displayTimestamps = timestamps.map((ts: string) => {
      const date = new Date(ts)
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    })

    const option: echarts.EChartsOption = {
      grid: { left: 5, right: 5, top: 5, bottom: 30 },
      xAxis: {
        type: 'category',
        show: true,
        axisLabel: {
          show: true,
          rotate: 45,
          margin: 10,
          fontSize: 11,
          color: '#666',
        },
        axisLine: { show: false },
        axisTick: { show: false },
        data: displayTimestamps,
      },
      yAxis: {
        type: 'value',
        show: false,
      },
      series: [{
        data: values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: 'rgba(240, 147, 251, 0.8)' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(240, 147, 251, 0.3)' },
              { offset: 1, color: 'rgba(240, 147, 251, 0.05)' },
            ],
          },
        },
      }],
    }

    chartInstance.current?.setOption(option)
  }, [chartData, currentValue])

  // Fetch measurements data from API
  useEffect(() => {
    if (!selectedDevice || !timeRange) return

    const fetchMeasurements = async () => {
      if (!selectedDevice || !timeRange) return

      try {
        const apiType = measurementApiMap[measurementType]

        // Format datetime to ISO string with timezone
        const startTime = timeRange.start ? new Date(`${timeRange.start}:00`).toISOString() : ''
        const endTime = timeRange.end ? new Date(`${timeRange.end}:00`).toISOString() : ''

        const requestBody = {
          device_names: [selectedDevice],
          types: [apiType],
          start_time: startTime,
          end_time: endTime,
          interval: `${dataInterval}m`,
        }

        console.log('Request body:', requestBody)

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/monitoring/measurements`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        })

        const data = await response.json()
        console.log('Response:', data)

        if (!data.success) {
          console.error('Failed to fetch measurements:', data.error)

          // Fallback to empty chart data
          setChartData({ timestamps: [], values: [] })
          return
        }

        // Process response data from measurement API
        const device = data.data.devices?.find((d: any) => d.device_name === selectedDevice)
        if (!device || !device.measurements?.length) return

        // Transform to chart format
        const timestamps: string[] = []
        const values: (number | null)[] = []

        device.measurements.forEach((m: any) => {
          timestamps.push(m.timestamp)

          // Get the value based on measurement type
          if (measurementType === 'current') {
            values.push(m.current?.Iavg_A ?? null)
          } else if (measurementType === 'voltage') {
            values.push(m.voltage?.Vnavg_V ?? null)
          } else if (measurementType === 'power') {
            values.push(m.power?.Psum_kW ?? null)
          } else {
            values.push(m.energy?.EP_TOTAL_kWh ?? null)
          }
        })

        setChartData({ timestamps, values })
        setCurrentValue(values[values.length - 1] ?? 0)
      } catch (error) {
        console.error('Failed to fetch measurements:', error)
      }
    }

    fetchMeasurements()
  }, [selectedDevice, measurementType, dataInterval, timeRange])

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
                    { key: 'voltage', label: 'Voltage', unit: 'V' },
                    { key: 'power', label: 'Active Power', unit: 'kW' },
                    { key: 'energy', label: 'Energy', unit: 'kWh' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.key}
                    onClick={() => setMeasurementType(btn.key)}
                    style={{
                      padding: '0.25rem 0.5rem',
                      background: measurementType === btn.key ? 'var(--accent)' : 'transparent',
                      color: measurementType === btn.key ? '#fff' : 'var(--muted)',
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
                <option value={1}>1 min</option>
                <option value={2}>2 min</option>
                <option value={5}>5 min</option>
                <option value={10}>10 min</option>
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
              </select>

              {/* Time Range Inputs */}
              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.625rem', color: 'var(--muted)' }}>Start</label>
                  <input
                    type="datetime-local"
                    value={timeRange?.start || ''}
                    onChange={(e) => timeRange && setTimeRange({ ...timeRange, start: e.target.value })}
                    style={{
                      padding: '0.25rem',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                      fontSize: '0.7rem',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.625rem', color: 'var(--muted)' }}>End</label>
                  <input
                    type="datetime-local"
                    value={timeRange?.end || ''}
                    onChange={(e) => timeRange && setTimeRange({ ...timeRange, end: e.target.value })}
                    style={{
                      padding: '0.25rem',
                      borderRadius: '4px',
                      border: '1px solid var(--border)',
                      fontSize: '0.7rem',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Metric Card - dynamically configured */}
        <MetricCard
          title={measurementType === 'current' ? 'Current' : measurementType === 'voltage' ? 'Voltage' : measurementType === 'power' ? 'Active Power' : 'Energy'}
          value={currentValue}
          unit={measurementType === 'current' ? 'A' : measurementType === 'voltage' ? 'V' : measurementType === 'power' ? 'kW' : 'kWh'}
          gradient={
            measurementType === 'current' ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' :
            measurementType === 'voltage' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' :
            measurementType === 'power' ? 'linear-gradient(135deg, #11cd98 0%, #38a896 100%)' :
            'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)'
          }
          range={
            measurementType === 'current' ? '3-Phase Avg' :
            measurementType === 'voltage' ? '3-Phase Avg' :
            measurementType === 'power' ? 'Total kW' :
            'Total kWh'
          }
          chartData={chartData}
          currentValue={currentValue}
        />
      </div>
    </div>
  )
}

// MetricCard Component - adapted from page_old.tsx
interface MetricCardProps {
  title: string
  value: number
  unit: string
  gradient: string
  range: string
  chartData: ChartData | null
  currentValue?: number
}

function MetricCard({
  title,
  value,
  unit,
  gradient,
  range,
  chartData,
  currentValue,
}: MetricCardProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current || !chartData) return

    chartInstance.current = echarts.init(chartRef.current)
    const chart = chartInstance.current

    const values = chartData.values || []
    const timestamps = chartData.timestamps

    const option: echarts.EChartsOption = {
      grid: { left: 5, right: 5, top: 5, bottom: 30 },
      xAxis: {
        type: 'category',
        show: true,
        axisLabel: {
          show: true,
          rotate: 45,
          margin: 10,
          fontSize: 11,
          color: '#666',
        },
        axisLine: { show: false },
        axisTick: { show: false },
        data: timestamps,
      },
      yAxis: {
        type: 'value',
        show: false,
      },
      series: [{
        data: values,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: 'rgba(240, 147, 251, 0.8)' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(240, 147, 251, 0.3)' },
              { offset: 1, color: 'rgba(240, 147, 251, 0.05)' },
            ],
          },
        },
      }],
    }

    chart.setOption(option)

    return () => {
      chartInstance.current?.dispose()
      chartInstance.current = null
    }
  }, [chartData, value])

  return (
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
            {value.toFixed(1)}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <span
            style={{
              fontSize: '0.625rem',
              color: 'var(--muted)',
            }}
          >
            {range}
          </span>
        </div>
        <div ref={chartRef} style={{ width: '100%', height: '360px', marginTop: '0.75rem' }} />
      </div>
    </section>
  )
}