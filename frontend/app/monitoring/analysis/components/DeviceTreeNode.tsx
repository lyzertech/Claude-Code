'use client'

import Icon from '@/components/Icon'
import { TreeNode } from './monitoring-types'

interface DeviceTreeNodeProps {
  node: TreeNode
  selectedDevice: string | null
  setSelectedDevice: (deviceId: string | null) => void
  expandedNodes: string[]
  setExpandedNodes: (nodes: string[]) => void
}

export function DeviceTreeNode({
  node,
  selectedDevice,
  setSelectedDevice,
  expandedNodes,
  setExpandedNodes,
}: DeviceTreeNodeProps) {
  const isExpanded = expandedNodes.includes(node.id)

  const toggleNode = () => {
    const newExpanded = expandedNodes.includes(node.id)
      ? expandedNodes.filter((id) => id !== node.id)
      : [...expandedNodes, node.id]
    setExpandedNodes(newExpanded)
  }

  const isDevice = node.type === 'device'
  const isSelected = node.name === selectedDevice
  const isFacility = node.type === 'facility'

  // Check if facility contains the selected device
  const containsSelectedDevice = (facilityNode: TreeNode): boolean => {
    if (!facilityNode.children) return false
    return facilityNode.children.some((child) => {
      if (child.type === 'device' && child.name === selectedDevice) {
        return true
      }
      if (child.type === 'facility') {
        return containsSelectedDevice(child)
      }
      return false
    })
  }
  const isFacilityActive = isFacility && containsSelectedDevice(node)

  if (isDevice) {
    return (
      <button
        type="button"
        onClick={() => node.name && setSelectedDevice(node.name)}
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
    )
  }

  // Facility Node
  return (
    <>
      <button
        type="button"
        onClick={toggleNode}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.625rem 0.75rem',
          borderRadius: '6px',
          background: isFacilityActive
            ? 'var(--accent-soft)'
            : isExpanded
              ? 'var(--soft)'
              : 'transparent',
          border: '1px solid',
          borderColor: isFacilityActive
            ? 'var(--accent)'
            : isExpanded
              ? 'var(--border-2)'
              : 'transparent',
          color: isFacilityActive ? 'var(--accent)' : 'var(--ink)',
          fontSize: '0.875rem',
          fontWeight: isFacilityActive ? 500 : 500,
          transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
          textAlign: 'left',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          if (!isFacilityActive) {
            e.currentTarget.style.background = 'var(--soft)'
            e.currentTarget.style.borderColor = 'var(--border)'
          }
        }}
        onMouseLeave={(e) => {
          if (!isExpanded) {
            if (!isFacilityActive) {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.borderColor = 'transparent'
            }
          } else {
            if (!isFacilityActive) {
              e.currentTarget.style.background = 'var(--soft)'
              e.currentTarget.style.borderColor = 'var(--border-2)'
            }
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
        {node.children && node.type === 'facility' && (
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

      {/* Device List with connecting lines - ONLY show when facility is expanded */}
      {isExpanded && node.children && node.type === 'facility' && (
        <div
          style={{
            marginTop: '0.375rem',
            marginLeft: '1rem',
            paddingLeft: '1rem',
            borderLeft: '2px solid var(--border)',
            position: 'relative',
          }}
        >
          {node.children.map((child) => (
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
              <DeviceTreeNode
                node={child}
                selectedDevice={selectedDevice}
                setSelectedDevice={setSelectedDevice}
                expandedNodes={expandedNodes}
                setExpandedNodes={setExpandedNodes}
              />
            </div>
          ))}
        </div>
      )}
    </>
  )
}