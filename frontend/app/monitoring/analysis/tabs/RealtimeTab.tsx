'use client'

import { useState, useEffect, useRef } from 'react'
import Icon from '@/components/Icon'
import '@/styles/analysis-responsive.css'
import { TreeNode, Device, Facility } from '../components/monitoring-types'
import { useDeviceTree } from '../components/useDeviceTree'
import { DeviceTreeNode } from '../components/DeviceTreeNode'
import * as echarts from 'echarts'

export interface ChartData {
  timestamps: string[]
  values: number[]
}

export interface ParameterChartData {
  timestamps: string[]
  I1?: number[]
  I2?: number[]
  I3?: number[]
  Iavg_A?: number[]
  values?: number[]
  Iavg_A_data?: number[] // For Current metric chart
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
}: RealtimeTabProps) {
  // Fetch data from API and build device tree
  useDeviceTree(setLoadingTree, setDeviceTree, setExpandedNodes)

  // Chart data state for Current metric
  const [chartData, setChartData] = useState<ParameterChartData | null>(null)
  const [currentValue, setCurrentValue] = useState(45.3)
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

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

    const values = chartData.Iavg_A_data || []
    const timestamps = chartData.timestamps

    const option: echarts.EChartsOption = {
      grid: { left: 0, right: 0, top: 5, bottom: 5 },
      xAxis: {
        type: 'category',
        show: false,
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

    chartInstance.current?.setOption(option)
  }, [chartData, currentValue])

  // Fetch current data from API
  useEffect(() => {
    const fetchCurrentData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/monitoring/current`);
        const data = await response.json();

        // Format data for Current metric (Iavg_A)
        const formattedData = {
          timestamps: data.timestamps,
          Iavg_A: data.Iavg_A || [],
          Iavg_A_data: data.Iavg_A || [], // For direct access in MetricCard
        }

        setChartData(formattedData)
        setCurrentValue(data.Iavg_A || 45.3)
      } catch (error) {
        console.error('Failed to fetch current data:', error);
        // Keep existing values
      }
    };

    fetchCurrentData();
  }, []);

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

        {/* Current Metric Card */}
        <MetricCard
          title="Current"
          value={currentValue}
          unit="A"
          gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
          range="3-Phase Avg"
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
  chartData: ParameterChartData | null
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

    const values = chartData.Iavg_A_data || []
    const timestamps = chartData.timestamps

    const option: echarts.EChartsOption = {
      grid: { left: 0, right: 0, top: 5, bottom: 5 },
      xAxis: {
        type: 'category',
        show: false,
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
        <div ref={chartRef} style={{ width: '100%', height: '60px', marginTop: '0.75rem' }} />
      </div>
    </section>
  )
}