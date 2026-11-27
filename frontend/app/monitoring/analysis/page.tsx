// Electrical Parameters (from parameter.txt)

'use client'

import { useState, useEffect } from 'react'
import { Segmented } from '@/components/ui'
import Icon from '@/components/Icon'
import MetricCard from './components/MetricCard'
import ChartModal from './components/ChartModal'
import {
  buildDeviceTree,
  fetchDevices,
  fetchFacilities,
} from './services/monitoringApi'
import type {
  ChartData,
  Device,
  Facility,
  ParameterChartData,
  TreeNode,
} from './types/monitoring'
import '@/styles/analysis-responsive.css'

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
        />
      )}
      {selectedMetricLn && (
        <ChartModal
          metric={selectedMetricLn}
          data={chartData.voltage}
          currentValue={realtimeData.Vnavg_V}
          onClose={() => setSelectedMetricLn(null)}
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
