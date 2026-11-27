'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import Icon from '@/components/Icon'
import type { ChartData, ParameterChartData } from '../types/monitoring'

export default function MetricCard({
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
