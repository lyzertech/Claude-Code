'use client';

import { useState, useEffect, useRef } from 'react';
import { Segmented, Modal } from '@/components/ui';
import Icon from '@/components/Icon';
import * as echarts from 'echarts';
import { TreeNode, ChartData, ThreePhaseChartData, VoltageChartData, RealtimeData } from './types';

// Device tree structure - 12 facilities with 200+ devices
const DEVICE_TREE: TreeNode[] = [
  { id: 'FAC001', name: 'Main Office Building', type: 'facility', children: Array.from({ length: 25 }, (_, i) => ({
    id: `DEV${String(i + 1).padStart(3, '0')}`, name: `Office Floor ${Math.floor(i / 5) + 1} - Zone ${String.fromCharCode(65 + (i % 5))}`, type: 'device' as const, deviceId: `DEV${String(i + 1).padStart(3, '0')}`
  })) },
  { id: 'FAC002', name: 'Manufacturing Plant A', type: 'facility', children: Array.from({ length: 30 }, (_, i) => ({
    id: `DEV${String(i + 26).padStart(3, '0')}`, name: `Production Line ${Math.floor(i / 6) + 1} - Station ${(i % 6) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 26).padStart(3, '0')}`
  })) },
  { id: 'FAC003', name: 'Warehouse East', type: 'facility', children: Array.from({ length: 20 }, (_, i) => ({
    id: `DEV${String(i + 56).padStart(3, '0')}`, name: `Storage Section ${String.fromCharCode(65 + Math.floor(i / 5))} - Bay ${(i % 5) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 56).padStart(3, '0')}`
  })) },
  { id: 'FAC004', name: 'Research & Development Lab', type: 'facility', children: Array.from({ length: 22 }, (_, i) => ({
    id: `DEV${String(i + 76).padStart(3, '0')}`, name: `Lab ${Math.floor(i / 2) + 1} - ${i % 2 === 0 ? 'Main Meter' : 'HVAC Unit'}`, type: 'device' as const, deviceId: `DEV${String(i + 76).padStart(3, '0')}`
  })) },
  { id: 'FAC005', name: 'Data Center', type: 'facility', children: Array.from({ length: 28 }, (_, i) => ({
    id: `DEV${String(i + 98).padStart(3, '0')}`, name: `Rack Row ${Math.floor(i / 7) + 1} - Cabinet ${(i % 7) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 98).padStart(3, '0')}`
  })) },
  { id: 'FAC006', name: 'Manufacturing Plant B', type: 'facility', children: Array.from({ length: 26 }, (_, i) => ({
    id: `DEV${String(i + 126).padStart(3, '0')}`, name: `Assembly Line ${Math.floor(i / 5) + 1} - Module ${(i % 5) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 126).padStart(3, '0')}`
  })) },
  { id: 'FAC007', name: 'Distribution Center', type: 'facility', children: Array.from({ length: 24 }, (_, i) => ({
    id: `DEV${String(i + 152).padStart(3, '0')}`, name: `Loading Dock ${Math.floor(i / 4) + 1} - Zone ${(i % 4) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 152).padStart(3, '0')}`
  })) },
  { id: 'FAC008', name: 'Warehouse West', type: 'facility', children: Array.from({ length: 18 }, (_, i) => ({
    id: `DEV${String(i + 176).padStart(3, '0')}`, name: `Cold Storage ${Math.floor(i / 3) + 1} - Unit ${(i % 3) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 176).padStart(3, '0')}`
  })) },
  { id: 'FAC009', name: 'Corporate Campus North', type: 'facility', children: Array.from({ length: 21 }, (_, i) => ({
    id: `DEV${String(i + 194).padStart(3, '0')}`, name: `Building ${Math.floor(i / 7) + 1} - Wing ${String.fromCharCode(65 + (i % 7))}`, type: 'device' as const, deviceId: `DEV${String(i + 194).padStart(3, '0')}`
  })) },
  { id: 'FAC010', name: 'Training Center', type: 'facility', children: Array.from({ length: 15 }, (_, i) => ({
    id: `DEV${String(i + 215).padStart(3, '0')}`, name: `Training Room ${i + 1} Meter`, type: 'device' as const, deviceId: `DEV${String(i + 215).padStart(3, '0')}`
  })) },
  { id: 'FAC011', name: 'Quality Control Lab', type: 'facility', children: Array.from({ length: 16 }, (_, i) => ({
    id: `DEV${String(i + 230).padStart(3, '0')}`, name: `QC Station ${Math.floor(i / 4) + 1} - Equipment ${(i % 4) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 230).padStart(3, '0')}`
  })) },
  { id: 'FAC012', name: 'Maintenance Workshop', type: 'facility', children: Array.from({ length: 19 }, (_, i) => ({
    id: `DEV${String(i + 246).padStart(3, '0')}`, name: `Workshop Bay ${Math.floor(i / 4) + 1} - Tool ${(i % 4) + 1}`, type: 'device' as const, deviceId: `DEV${String(i + 246).padStart(3, '0')}`
  })) }
];

// Chart data generation functions (dihilangkan untuk brevity, akan di-copy dari file utama)
// ... (fungsi generateVoltageData, generateThreePhaseData)

export default function RealtimeTab({
  dataInterval,
  setDataInterval,
  expandedNodes,
  setExpandedNodes,
  selectedDevice,
  setSelectedDevice,
  selectedMetric,
  setSelectedMetric,
  selectedMetricLl,
  setSelectedMetricLl,
  selectedMetricLn,
  setSelectedMetricLn
}: {
  dataInterval: number;
  setDataInterval: (interval: number) => void;
  expandedNodes: string[];
  setExpandedNodes: (nodes: string[]) => void;
  selectedDevice: string;
  setSelectedDevice: (device: string) => void;
  selectedMetric: string | null;
  setSelectedMetric: (metric: string | null) => void;
  selectedMetricLl: string | null;
  setSelectedMetricLl: (metric: string | null) => void;
  selectedMetricLn: string | null;
  setSelectedMetricLn: (metric: string | null) => void;
}) {
  // Real-time data state
  const [chartData, setChartData] = useState<{
    voltage: VoltageChartData;
    current: ThreePhaseChartData;
    power: ThreePhaseChartData;
    frequency: ChartData;
    powerFactor: ThreePhaseChartData;
  } | null>(null);

  const [realtimeData, setRealtimeData] = useState<RealtimeData>({
    voltageLN: { avg: 220.5, phase1: 220.3, phase2: 219.8, phase3: 221.2 },
    voltageLL: { avg: 380.5, phase1: 380.3, phase2: 379.8, phase3: 381.2 },
    current: { avg: 45.3, phase1: 45.1, phase2: 44.8, phase3: 46.0 },
    power: { avg: 9.98, phase1: 9.95, phase2: 9.87, phase3: 10.12 },
    frequency: 50.02,
    powerFactor: { avg: 0.98, phase1: 0.981, phase2: 0.976, phase3: 0.983 },
    status: 'normal'
  });

  // ... (initialize chart data, real-time simulation, etc.)

  return (
    <div className="analysis-layout">
      {/* Device Tree Sidebar */}
      <aside className="card rv analysis-sidebar" style={{ '--d': '60ms', '--i': 0 } as any}>
        {/* ... Device tree content */}
      </aside>

      {/* Main Content */}
      <div className="analysis-main">
        {/* Status Bar */}
        <section className="card rv" style={{ '--d': '80ms', '--i': 0 } as any}>
          {/* ... Status bar content */}
        </section>

        {/* Metrics Grid */}
        {chartData && (
          <div className="metrics-grid">
            {/* Metric cards */}
          </div>
        )}
      </div>

      {/* Chart Modals */}
      {/* ... modal content */}
    </div>
  );
}