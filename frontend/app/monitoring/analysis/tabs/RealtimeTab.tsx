'use client'

import { useState } from 'react'
import Icon from '@/components/Icon'
import '@/styles/analysis-responsive.css'
import { TreeNode, Device, Facility } from '../components/monitoring-types'
import { useDeviceTree } from '../components/useDeviceTree'
import { DeviceTreeNode } from '../components/DeviceTreeNode'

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
      </div>
    </div>
  )
}