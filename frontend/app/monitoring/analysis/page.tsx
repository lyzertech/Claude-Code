'use client'

import { useState } from 'react'
import { Segmented } from '@/components/ui'
import EnergyTab from './tabs/EnergyTab'
import TableViewTab from './tabs/TableViewTab'
import HeatmapTab from './tabs/HeatmapTab'
import ScheduleTab from './tabs/ScheduleTab'
import EnergyFlowTab from './tabs/EnergyFlowTab'
import LoadDurationTab from './tabs/LoadDurationTab'
import AnnotationsTab from './tabs/AnnotationsTab'
import DemandTab from './tabs/DemandTab'
import RealtimeTab from './tabs/RealtimeTab'
import type { MeasurementType } from './tabs/RealtimeTab'
import type { TreeNode } from '@/app/monitoring/analysis/components/monitoring-types'

export default function Analysis() {
  const [activeTab, setActiveTab] = useState('realtime')
  const [selectedDevices, setSelectedDevices] = useState<string[]>([])  // Changed: array for multi-select
  const [expandedNodes, setExpandedNodes] = useState<string[]>([])
  const [dataInterval, setDataInterval] = useState(15)
  const [measurementType, setMeasurementType] = useState<MeasurementType>('current')
  const [deviceTree, setDeviceTree] = useState<TreeNode[]>([])
  const [loadingTree, setLoadingTree] = useState(true)

  return (
    <>
      <div className="rv" style={{ '--d': '0ms', '--i': 0, marginBottom: '1.5rem' } as any}>
        <Segmented
          items={[
            { key: 'realtime', label: 'Realtime' },
            { key: 'energy', label: 'Energy' },
            { key: 'table-view', label: 'Table View' },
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
        <RealtimeTab
          selectedDevices={selectedDevices}  // Changed: array
          setSelectedDevices={setSelectedDevices}  // Changed: array setter
          expandedNodes={expandedNodes}
          setExpandedNodes={setExpandedNodes}
          dataInterval={dataInterval}
          setDataInterval={setDataInterval}
          deviceTree={deviceTree}
          setDeviceTree={setDeviceTree}
          loadingTree={loadingTree}
          setLoadingTree={setLoadingTree}
          measurementType={measurementType}
          setMeasurementType={setMeasurementType}
        />
      )}

      {activeTab === 'energy' && <EnergyTab />}

      {activeTab === 'table-view' && (
        <TableViewTab
          selectedDevices={selectedDevices}  // Changed: array
          setSelectedDevices={setSelectedDevices}  // Changed: array setter
          expandedNodes={expandedNodes}
          setExpandedNodes={setExpandedNodes}
          dataInterval={dataInterval}
          setDataInterval={setDataInterval}
          deviceTree={deviceTree}
          setDeviceTree={setDeviceTree}
          loadingTree={loadingTree}
          setLoadingTree={setLoadingTree}
          measurementType={measurementType}
          setMeasurementType={setMeasurementType}
        />
      )}

      {activeTab === 'heatmap' && <HeatmapTab />}

      {activeTab === 'schedule' && <ScheduleTab />}

      {activeTab === 'energy-flow' && <EnergyFlowTab />}

      {activeTab === 'load-duration' && <LoadDurationTab />}

      {activeTab === 'annotations' && <AnnotationsTab />}

      {activeTab === 'demand' && <DemandTab />}
    </>
  )
}