'use client'

import { useEffect, useRef, useState } from 'react'
import { Modal } from '@/components/ui'
import * as echarts from 'echarts'
import type { ChartData, ParameterChartData } from '../types/monitoring'

export default function ChartModal({
  metric,
  data,
  currentValue,
  onClose,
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
}) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)
  // Derive isMultiSeries from metric - used in chart options
  const isMultiSeries =
    !['frequency', 'neutralCurrent', 'reactivePower', 'apparentPower'].includes(
      metric,
    ) && metric !== 'voltage'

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

    // Convert incoming data into an array of values
    const getSeries = (key: string): number[] => {
      const source = data as any

      if (Array.isArray(source[key])) {
        return [...source[key]]
      }

      if (Array.isArray(source)) {
        return source
          .map((item: any) => item?.[key])
          .filter((value: any) => value != null)
      }

      return []
    }

    // Simple values
    if ('values' in data) {
      setLiveData({ values: getSeries('values') })
      return
    }

    // Active, Reactive, and Apparent Power
    const powerKeys = ['P1', 'Q1', 'Qsum_kvar', 'Ssum_kVA']

    if (powerKeys.some((key) => key in data)) {
      const keys = [
        'P1',
        'P2',
        'P3',
        'Psum_kW',
        'Q1',
        'Q2',
        'Q3',
        'Qsum_kvar',
        'S1',
        'S2',
        'S3',
        'Ssum_kVA',
      ]

      setLiveData(Object.fromEntries(keys.map((key) => [key, getSeries(key)])))
      return
    }

    // Voltage
    if ('V12' in data || 'V1' in data) {
      const keys = ['V12', 'V23', 'V31', 'Vlavg_V', 'V1', 'V2', 'V3', 'Vnavg_V']

      setLiveData(Object.fromEntries(keys.map((key) => [key, getSeries(key)])))
      return
    }

    // Current
    if ('I1' in data || 'In' in data) {
      const keys = ['I1', 'I2', 'I3', 'Iavg_A', 'In']

      setLiveData(Object.fromEntries(keys.map((key) => [key, getSeries(key)])))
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
  }, [metric, data]) // eslint-disable-next-line react-hooks/exhaustive-deps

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
    } else if (metric === 'voltage-ll' && liveData.V12) {
      // Voltage L-L: dedicated chart for line-to-line values
      const voltageData = {
        L1: liveData.V12,
        L2: liveData.V23 || [],
        L3: liveData.V31 || [],
        avg: liveData.Vlavg_V || [],
      }

      allValidValues = Object.values(voltageData)
        .flat()
        .filter((value: number) => !isNaN(value))

      seriesData = [
        {
          name: 'L1-L2',
          data: voltageData.L1,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.9)' },
        },
        {
          name: 'L2-L3',
          data: voltageData.L2,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.7)' },
        },
        {
          name: 'L3-L1',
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
    } else if (metric === 'voltage-ln' && liveData.V1) {
      // Voltage L-N: dedicated chart for line-to-neutral values
      const voltageData = {
        L1: liveData.V1,
        L2: liveData.V2 || [],
        L3: liveData.V3 || [],
        avg: liveData.Vnavg_V || [],
      }

      allValidValues = Object.values(voltageData)
        .flat()
        .filter((value: number) => !isNaN(value))

      seriesData = [
        {
          name: 'L1-N',
          data: voltageData.L1,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.9)' },
        },
        {
          name: 'L2-N',
          data: voltageData.L2,
          type: 'line',
          smooth: true,
          showSymbol: false,
          connectNulls: false,
          lineStyle: { width: 2.5, color: 'rgba(255, 165, 0, 0.7)' },
        },
        {
          name: 'L3-N',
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
  }, [liveData, currentValue, data, metric, config])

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
    } else if (metric === 'voltage-ll') {
      // Voltage L-L statistics use the L-L system average
      systemValues = liveData.Vlavg_V?.filter((v: number) => !isNaN(v)) || []
      currentVal =
        typeof currentValue === 'object' && currentValue !== null
          ? 'avg' in currentValue
            ? currentValue.avg
            : 'total' in currentValue
              ? currentValue.total
              : 0
          : 0
    } else if (metric === 'voltage-ln') {
      // Voltage L-N statistics use the L-N system average
      systemValues = liveData.Vnavg_V?.filter((v: number) => !isNaN(v)) || []
      currentVal =
        typeof currentValue === 'object' && currentValue !== null
          ? 'avg' in currentValue
            ? currentValue.avg
            : 'total' in currentValue
              ? currentValue.total
              : 0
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
